(function(){
'use strict';
var current=location.pathname+location.search+location.hash;
var target='./auth.html?next='+encodeURIComponent(current);
function deny(){location.replace(target)}
function allow(){document.documentElement.style.visibility='visible';document.documentElement.removeAttribute('data-auth-check');window.dispatchEvent(new Event('azi:auth-ready'))}
document.documentElement.style.visibility='hidden';
document.documentElement.setAttribute('data-auth-check','pending');
var cfg=window.AZI_SUPABASE_CONFIG;
if(!window.supabase||!cfg||!cfg.url||!cfg.anonKey){deny();return}
try{
 var client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 client.auth.getSession().then(function(result){
  var user=result.data&&result.data.session&&result.data.session.user;
  if(result.error||!user||!user.id){deny();return}
  allow();
 }).catch(deny);
}catch(e){deny()}
})();