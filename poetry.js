/* AZi Wish — گزیده‌ای از شعر کلاسیک فارسی؛ آثار در مالکیت عمومی */
(() => {
  'use strict';
  const poems = [
    { poet:'مولانا', title:'نی‌نامه', text:'بشنو از نی چون حکایت می‌کند\nوز جدایی‌ها شکایت می‌کند\nکز نیستان تا مرا ببریده‌اند\nاز نفیرم مرد و زن نالیده‌اند' },
    { poet:'مولانا', title:'بازگشت به اصل', text:'هر کسی کو دور ماند از اصل خویش\nباز جوید روزگار وصل خویش' },
    { poet:'مولانا', title:'دگرگونی عشق', text:'از محبت تلخ‌ها شیرین شود\nاز محبت مس‌ها زرین شود\nاز محبت دردها صافی شود\nاز محبت دردها شافی شود' },
    { poet:'مولانا', title:'آینهٔ کردار', text:'این جهان کوه است و فعل ما ندا\nسوی ما آید نداها را صدا' },
    { poet:'مولانا', title:'تشنگی', text:'آب کم جو، تشنگی آور به دست\nتا بجوشد آبت از بالا و پست' },
    { poet:'مولانا', title:'زنده شدن', text:'مرده بدم، زنده شدم؛ گریه بدم، خنده شدم\nدولت عشق آمد و من دولت پاینده شدم' },
    { poet:'مولانا', title:'چراغ جست‌وجو', text:'دی شیخ با چراغ همی‌گشت گرد شهر\nکز دیو و دد ملولم و انسانم آرزوست' },
    { poet:'مولانا', title:'صلح و آشتی', text:'تو مگو ما را بدان شه بار نیست\nبا کریمان کارها دشوار نیست' },
    { poet:'مولانا', title:'خاموشی و معنا', text:'هر چه گویم عشق را شرح و بیان\nچون به عشق آیم خجل باشم از آن' },
    { poet:'مولانا', title:'همدلی', text:'همدلی از همزبانی بهتر است\nدرک حال یکدیگر زیباتر است' },
    { poet:'حافظ', title:'الا یا ایها الساقی', text:'الا یا ایها الساقی ادر کأساً و ناولها\nکه عشق آسان نمود اول ولی افتاد مشکل‌ها' },
    { poet:'حافظ', title:'ترک شیرازی', text:'اگر آن ترک شیرازی به دست آرد دل ما را\nبه خال هندویش بخشم سمرقند و بخارا را' },
    { poet:'حافظ', title:'صلاح کار', text:'صلاح کار کجا و من خراب کجا\nببین تفاوت ره کز کجاست تا به کجا' },
    { poet:'حافظ', title:'میخانهٔ ملکوت', text:'دوش دیدم که ملائک در میخانه زدند\nگل آدم بسرشتند و به پیمانه زدند' },
    { poet:'حافظ', title:'پرتو حسن', text:'در ازل پرتو حسنت ز تجلی دم زد\nعشق پیدا شد و آتش به همه عالم زد' },
    { poet:'حافظ', title:'درد دل', text:'سینه مالامال درد است ای دریغا مرهمی\nدل ز تنهایی به جان آمد خدا را همدمی' },
    { poet:'حافظ', title:'بازگشت یار', text:'یوسف گمگشته بازآید به کنعان غم مخور\nکلبهٔ احزان شود روزی گلستان غم مخور' },
    { poet:'حافظ', title:'فرزانه و تقدیر', text:'دلا دیدی که آن فرزانه فرزند\nچه دید اندر خم این طاق رنگین' },
    { poet:'حافظ', title:'نسیم صبح', text:'صبح است ساقیا قدحی پرشراب کن\nدور فلک درنگ ندارد شتاب کن' },
    { poet:'حافظ', title:'راه عشق', text:'در بیابان گر به شوق کعبه خواهی زد قدم\nسرزنش‌ها گر کند خار مغیلان غم مخور' }
  ];

  const root = document.getElementById('poetryCollection');
  if (!root) return;
  const search = document.getElementById('poetrySearch');
  const filter = document.getElementById('poetFilter');
  const count = document.getElementById('poetryCount');

  function render() {
    const q = (search.value || '').trim().toLocaleLowerCase('fa');
    const poet = filter.value;
    const matches = poems.filter(p =>
      (poet === 'همه' || p.poet === poet) &&
      (!q || (p.title + ' ' + p.text + ' ' + p.poet).toLocaleLowerCase('fa').includes(q))
    );
    root.replaceChildren();
    matches.forEach(p => {
      const article = document.createElement('article');
      article.className = 'panel poetry-card';
      const heading = document.createElement('h3');
      heading.textContent = p.title;
      const author = document.createElement('small');
      author.className = 'poetry-author';
      author.textContent = p.poet;
      const verse = document.createElement('p');
      verse.className = 'poetry-verse';
      verse.textContent = p.text;
      article.append(heading, author, verse);
      root.append(article);
    });
    count.textContent = matches.length + ' شعر از ' + poems.length + ' گزیده';
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = 'برای این جست‌وجو شعری پیدا نشد.';
      root.append(empty);
    }
  }
  search.addEventListener('input', render);
  filter.addEventListener('change', render);
  render();
})();
