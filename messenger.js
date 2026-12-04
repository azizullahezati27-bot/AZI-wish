(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const say=message=>{const el=$('dmStatus');if(el)el.textContent=message};
 let db=null,session=null,currentId=null,currentName='',channel=null,loading=false;
 const esc=s=>String(s??'');
 function addMessageRow(message,authorName){
  const wrap=document.createElement('div');
  wrap.style.cssText='padding:9px 11px;margin:8px 0;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid var(--line);overflow-wrap:anywhere';
  const head=document.createElement('div');head.style.cssText='font-size:12px;color:var(--muted);display:flex;justify-content:space-between;gap:8px';
  const who=document.createElement('strong');who.textContent=authorName+(message.sender_id===session.user.id?' (شما)':'');
  const when=document.createElement('span');when.textContent=new Date(message.created_at).toLocaleString('fa-AF');
  head.append(who,when);
  const body=document.createElement('p');body.style.cssText='white-space:pre-wrap;margin:5px 0';body.textContent=message.deleted_for_everyone_at?'این پیام برای همه حذف شد.':message.body;
  wrap.append(head,body);
  if(!message.deleted_for_everyone_at){
   const controls=document.createElement('div');controls.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
   const hide=document.createElement('button');hide.type='button';hide.className='outline';hide.textContent='حذف برای من';hide.onclick=()=>hideMessage(message.id);
   controls.append(hide);
   if(message.sender_id===session.user.id){
    const all=document.createElement('button');all.type='button';all.className='outline';all.textContent='حذف برای همه';all.onclick=()=>deleteForEveryone(message.id);controls.append(all);
   }
   wrap.append(controls);
  }
  $('dmMessages').append(wrap);
 }
 async function loadMessages(){
  if(!db||!session||!currentId)return;
  const box=$('dmMessages');box.replaceChildren();
  const {data,error}=await db.from('direct_messages').select('id,conversation_id,sender_id,body,created_at,deleted_for_everyone_at').eq('conversation_id',currentId).order('created_at',{ascending:true}).limit(150);
  if(error){say('دریافت پیام‌ها ناموفق بود: '+error.message);return}
  const ids=[...new Set((data||[]).map(x=>x.sender_id))];
  let names={};
  if(ids.length){const p=await db.from('profiles').select('id,username,display_name').in('id',ids);(p.data||[]).forEach(x=>names[x.id]=x.display_name||x.username||'عضو AZi')}
  if(!data?.length){const empty=document.createElement('p');empty.className='muted';empty.textContent='هنوز پیامی در این گفتگو نیست. اولین پیام را بفرستید.';box.append(empty)}
  (data||[]).forEach(m=>addMessageRow(m,names[m.sender_id]||'عضو AZi'));
  box.scrollTop=box.scrollHeight;
 }
 async function refreshInbox(){
  if(!db||!session)return;
  const box=$('dmInbox');box.replaceChildren();
  const {data,error}=await db.from('direct_conversations').select('id,user_a,user_b,created_at').or('user_a.eq.'+session.user.id+',user_b.eq.'+session.user.id).order('created_at',{ascending:false}).limit(40);
  if(error){say('گرفتن فهرست گفتگوها ممکن نشد: '+error.message);return}
  if(!data?.length){box.textContent='هنوز گفتگوی خصوصی ندارید.';return}
  const otherIds=data.map(c=>c.user_a===session.user.id?c.user_b:c.user_a);
  const p=await db.from('profiles').select('id,username,display_name').in('id',otherIds);
  const people={};(p.data||[]).forEach(x=>people[x.id]=x);
  data.forEach(c=>{
   const other=people[c.user_a===session.user.id?c.user_b:c.user_a]||{};
   const b=document.createElement('button');b.type='button';b.className='outline';b.style.cssText='display:block;width:100%;margin:7px 0;text-align:right';
   b.textContent=(other.display_name||other.username||'عضو')+' @'+(other.username||'');
   b.onclick=()=>selectConversation(c.id,other.display_name||other.username||'گفتگوی خصوصی');
   box.append(b);
  });
 }
 async function selectConversation(id,name){
  currentId=id;currentName=name;
  $('dmTitle').textContent='گفتگو با '+name;
  $('dmComposer').disabled=false;$('dmSend').disabled=false;
  if(channel){await db.removeChannel(channel);channel=null}
  channel=db.channel('azi-dm-'+id).on('postgres_changes',{event:'*',schema:'public',table:'direct_messages',filter:'conversation_id=eq.'+id},()=>loadMessages()).subscribe();
  await loadMessages();
 }
 async function startConversation(){
  if(!db||!session){say('برای پیام‌دادن ابتدا وارد حساب شوید.');return}
  const username=$('dmUsername').value.trim().toLowerCase();
  if(!/^[a-z0-9_]{3,30}$/.test(username)){say('نام کاربری معتبر را وارد کنید.');return}
  $('dmStart').disabled=true;
  const found=await db.from('profiles').select('id,username,display_name').eq('username',username).maybeSingle();
  if(found.error||!found.data){say(found.error?'جستجوی کاربر ناموفق بود: '+found.error.message:'این نام کاربری پیدا نشد.');$('dmStart').disabled=false;return}
  if(found.data.id===session.user.id){say('نمی‌توانید با حساب خودتان گفتگو باز کنید.');$('dmStart').disabled=false;return}
  const opened=await db.rpc('open_direct_conversation',{target_user:found.data.id});
  $('dmStart').disabled=false;
  if(opened.error){say('ساخت گفتگو ناموفق بود. ابتدا فایل schema.sql را در Supabase اجرا کنید. '+opened.error.message);return}
  $('dmUsername').value='';
  say('گفتگوی خصوصی آماده است.');
  await refreshInbox();
  await selectConversation(opened.data,found.data.display_name||found.data.username);
 }
 async function sendMessage(){
  if(!db||!session||!currentId)return;
  const field=$('dmComposer'),body=field.value.trim();if(!body)return;
  $('dmSend').disabled=true;
  const {error}=await db.from('direct_messages').insert({conversation_id:currentId,sender_id:session.user.id,body});
  $('dmSend').disabled=false;
  if(error){say('ارسال پیام ناموفق بود: '+error.message);return}
  field.value='';say('پیام ارسال شد.');await loadMessages();await refreshInbox();
 }
 async function hideMessage(id){
  const {error}=await db.rpc('hide_direct_message',{target_message:id});
  if(error){say('حذف پیام برای شما انجام نشد: '+error.message);return}
  await loadMessages();
 }
 async function deleteForEveryone(id){
  if(!confirm('این پیام برای هر دو طرف حذف شود؟'))return;
  const {error}=await db.rpc('delete_direct_message_for_everyone',{target_message:id});
  if(error){say('حذف برای همه ناموفق بود: '+error.message);return}
  say('پیام برای هر دو طرف حذف شد.');await loadMessages();
 }
 async function boot(){
  const ctx=window.AZI_GET_MESSENGER_CONTEXT?.();
  if(!ctx?.db)return;
  db=ctx.db;session=ctx.session;
  if(!session){
   say('برای استفاده از پیام‌رسان، ابتدا وارد حساب AZi Wish شوید.');
   $('dmComposer').disabled=true;$('dmSend').disabled=true;$('dmInbox').textContent='پس از ورود، گفتگوهای شما نمایش داده می‌شود.';
   if(channel){await db.removeChannel(channel);channel=null}
   currentId=null;$('dmTitle').textContent='گفتگو را انتخاب کنید';$('dmMessages').replaceChildren();return;
  }
  await refreshInbox();
  say('پیام‌رسان خصوصی آماده است. نام کاربری مخاطب را وارد کنید.');
 }
 $('dmStart')?.addEventListener('click',startConversation);
 $('dmSend')?.addEventListener('click',sendMessage);
 $('dmComposer')?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage()}});
 window.addEventListener('azi-auth-ready',boot);
 document.addEventListener('DOMContentLoaded',boot);
 boot();
})();