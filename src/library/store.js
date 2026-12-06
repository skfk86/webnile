/* مكتبة المشاريع: متجر سوق النيل (انظر portfolio.js لشرح نوعي الاختبارات) */
(function () {
var PAGES = ['index.html', 'pages/products.html', 'pages/product.html', 'pages/cart.html', 'pages/about.html'];
LIB.add({
  id: 'store', v: 2,
  title: 'متجر سوق النيل',
  tagline: 'متجر إلكتروني كامل: منتجات، بحث، تفاصيل، وسلة مشتريات',
  level: 2, hours: '10–14 ساعة',
  desc: 'تبني متجراً إلكترونياً حقيقياً من خمس صفحات: رئيسية بالمنتجات المميزة، وقائمة منتجات تُبنى من ملف JSON مع بحث وتصفية، وصفحة تفاصيل لكل منتج عبر رابط ?id=، وسلة مشتريات تُحفظ في localStorage وتحسب الإجمالي، ويتحدث عدّادها في كل الصفحات.',
  skills: ['تنظيم مشروع متعدد الصفحات والمجلدات', 'جلب البيانات وعرضها بـ fetch', 'قراءة معاملات الرابط URLSearchParams', 'البحث والتصفية المركّبة', 'إدارة حالة السلة في localStorage', 'تفويض الأحداث event delegation', 'الشبكات المتجاوبة'],
  tech: ['HTML', 'CSS Grid', 'JavaScript', 'JSON', 'localStorage'],
  prereq: ['مشروع معرض الأعمال أو ما يعادله', 'المصفوفات: map وfilter وfind وreduce', 'JSON.parse وJSON.stringify'],
  files: ['README.md', 'assets/icons/cart.svg', 'assets/icons/search.svg', 'assets/icons/trash.svg', 'assets/images/hero.svg', 'assets/images/logo.svg', 'assets/images/p1.svg', 'assets/images/p10.svg', 'assets/images/p11.svg', 'assets/images/p12.svg', 'assets/images/p2.svg', 'assets/images/p3.svg', 'assets/images/p4.svg', 'assets/images/p5.svg', 'assets/images/p6.svg', 'assets/images/p7.svg', 'assets/images/p8.svg', 'assets/images/p9.svg', 'css/components.css', 'css/main.css', 'css/responsive.css', 'data/products.json', 'index.html', 'js/app.js', 'js/cart.js', 'js/products.js', 'js/storage.js', 'pages/about.html', 'pages/cart.html', 'pages/product.html', 'pages/products.html'],
  open: ['index.html', 'README.md'],
  // دوال مساعدة للاختبارات: تُنفَّذ داخل إطار الاختبار قبل كل اختبار تشغيلي
  helpers: function (t) {
    t.cards = function (sel, n, msg) { return t.until(function () { return t.$$(sel + ' .product-card').length >= n }, 3000, msg) };
    t.priceOf = function (data, id) { return data.filter(function (p) { return p.id === id })[0].price };
  },
  stages: [
    {
      id: 'structure', t: 'إعداد هيكل المشروع',
      goal: 'تبني رأس صفحة موحداً في الصفحات الخمس، بروابط صحيحة وعدّاد للسلة.',
      files: ['index.html', 'pages/products.html', 'pages/product.html', 'pages/cart.html', 'pages/about.html', 'css/components.css'],
      tasks: [
        'في كل صفحة أضف header فيه الشعار ورابط للرئيسية.',
        'أضف nav بروابط: الرئيسية، المنتجات، من نحن، السلة.',
        'داخل رابط السلة ضع `<span id="cart-count">0</span>`.',
        'انتبه للمسارات: الصفحات داخل pages/ تصل للرئيسية بـ `../index.html`.',
        'نسّق الرأس: الشعار والروابط في صف واحد.'
      ],
      accept: ['الرأس نفسه في الصفحات الخمس', 'كل الروابط تفتح صفحات موجودة', 'عدّاد السلة موجود في كل صفحة'],
      tests: [
        {t: 'كل صفحة فيها رأس بقائمة تنقل وعدّاد للسلة', st: function (P) {
          for (var i = 0; i < PAGES.length; i++) {
            var d = P.doc(PAGES[i]); if (!d) return 'لم أجد ' + PAGES[i];
            if (!d.querySelector('header nav')) return PAGES[i] + ': أضف nav داخل header';
            if (!d.querySelector('header #cart-count')) return PAGES[i] + ': أضف span id="cart-count" داخل الرأس';
            if (d.querySelectorAll('header nav a').length < 4) return PAGES[i] + ': القائمة تحتاج 4 روابط';
          }
        }},
        {t: 'القائمة تربط الصفحات الأربع الرئيسية', st: function (P) {
          var need = ['index.html', 'products.html', 'about.html', 'cart.html'];
          for (var i = 0; i < PAGES.length; i++) {
            var d = P.doc(PAGES[i]);
            for (var k = 0; k < need.length; k++) if (!d.querySelector('header nav a[href$="' + need[k] + '"]')) return PAGES[i] + ': لا يوجد رابط إلى ' + need[k];
          }
        }},
        {t: 'كل الروابط والصور تشير إلى ملفات موجودة', st: function (P) {
          for (var i = 0; i < PAGES.length; i++) {
            var e = P.links(PAGES[i]); if (e) return e;
            var im = P.doc(PAGES[i]).querySelectorAll('img[src]');
            for (var k = 0; k < im.length; k++) { var a = P.asset(PAGES[i], im[k].getAttribute('src')); if (a) return a }
          }
        }},
        {t: 'الشعار والروابط في صف واحد على الحاسوب', page: 'index.html', w: 1100, run: function (t) {
          var a = t.$$('header nav a'); t.ok(a.length >= 4, 'لا توجد روابط في الرأس');
          var top = a[0].getBoundingClientRect().top;
          t.ok(a.every(function (x) { return Math.abs(x.getBoundingClientRect().top - top) < 12 }), 'روابط القائمة ليست في صف واحد');
        }}
      ]
    },
    {
      id: 'home', t: 'الصفحة الرئيسية',
      goal: 'واجهة ترحيبية، ومنتجات مميزة تُقرأ من ملف البيانات.',
      files: ['index.html', 'js/products.js', 'js/app.js', 'css/components.css'],
      tasks: [
        'أضف قسم #hero بعنوان h1 ورابط "تسوّق الآن" إلى صفحة المنتجات.',
        'اكتب الدالة `productCard(p)` في products.js لتبني بطاقة منتج.',
        'في الرئيسية حمّل المنتجات بـ `loadProducts()` وارسم في #featured-list ما فيه `featured: true` فقط.'
      ],
      accept: ['تظهر المنتجات المميزة الأربعة فقط', 'الرابط في الواجهة يفتح صفحة المنتجات'],
      tests: [
        {t: 'قسم الواجهة فيه عنوان ورابط للمنتجات', st: function (P) {
          var d = P.doc('index.html'), h = d.querySelector('#hero');
          if (!h) return 'أضف قسماً id="hero"';
          if (!h.querySelector('h1')) return 'أضف h1 داخل #hero';
          if (!h.querySelector('a[href$="products.html"]')) return 'أضف رابطاً إلى pages/products.html داخل #hero';
        }},
        {t: 'المنتجات المميزة فقط تظهر في الرئيسية', page: 'index.html', w: 1100, run: function (t) {
          var data = t.data('data/products.json'), want = data.filter(function (p) { return p.featured }).map(function (p) { return p.name }).sort();
          return t.cards('#featured-list', want.length, 'لم تظهر بطاقات .product-card في #featured-list').then(function () {
            return t.wait(200);
          }).then(function () {
            var got = t.$$('#featured-list .product-card .name').map(t.txt).sort();
            t.ok(JSON.stringify(got) === JSON.stringify(want), 'المعروض: ' + got.join('، ') + '. المتوقع المنتجات المميزة فقط: ' + want.join('، '));
          });
        }}
      ]
    },
    {
      id: 'catalog', t: 'قائمة المنتجات',
      goal: 'صفحة المنتجات تعرض كل المنتجات ببطاقات كاملة: صورة واسم وسعر ورابط للتفاصيل.',
      files: ['pages/products.html', 'js/products.js', 'css/components.css'],
      tasks: [
        'في صفحة المنتجات ارسم كل المنتجات في #product-list بالدالة productCard.',
        'السعر بـ `formatPrice` داخل عنصر class="price".',
        'كل بطاقة فيها رابط إلى `pages/product.html?id=` ورقم المنتج، وزر `data-add`.',
        'نسّق .product-grid كشبكة grid.'
      ],
      accept: ['12 بطاقة بالأسماء والأسعار الصحيحة', 'الصور تظهر', 'رابط كل بطاقة يحمل رقم منتجها'],
      tests: [
        {t: 'كل المنتجات معروضة بأسمائها وأسعارها', page: 'pages/products.html', w: 1100, run: function (t) {
          var data = t.data('data/products.json');
          return t.cards('#product-list', data.length, 'لم تظهر ' + data.length + ' بطاقات في #product-list').then(function () {
            var c = t.$$('#product-list .product-card');
            data.forEach(function (p) {
              var card = c.filter(function (x) { return t.txt(x.querySelector('.name')) === p.name })[0];
              t.ok(card, 'لم أجد بطاقة باسم "' + p.name + '" في عنصر .name');
              t.ok(t.num(card.querySelector('.price')) === p.price, 'سعر "' + p.name + '" يجب أن يكون ' + p.price);
            });
          });
        }},
        {t: 'الصور تُحمَّل والروابط تحمل رقم المنتج', page: 'pages/products.html', w: 1100, run: function (t) {
          var data = t.data('data/products.json');
          return t.cards('#product-list', data.length, 'لا توجد بطاقات').then(function () { return t.wait(400) }).then(function () {
            t.$$('#product-list .product-card').forEach(function (c) {
              var im = c.querySelector('img'); t.ok(im && (im.getAttribute('alt') || '').trim(), 'كل بطاقة تحتاج صورة لها alt');
              t.ok(im.complete && im.naturalWidth > 0, 'صورة لم تُحمَّل: ' + im.getAttribute('src'));
              var a = c.querySelector('a[href*="product.html?id="]'); t.ok(a, 'كل بطاقة تحتاج رابطاً إلى product.html?id=');
              t.ok(c.querySelector('[data-add]'), 'كل بطاقة تحتاج زر data-add');
            });
          });
        }},
        {t: 'رابط كل بطاقة يفتح تفاصيل منتجها هي', page: 'pages/products.html', w: 1100, run: function (t) {
          var data = t.data('data/products.json');
          return t.cards('#product-list', data.length, 'لا توجد بطاقات').then(function () {
            t.$$('#product-list .product-card').forEach(function (c) {
              var name = t.txt(c.querySelector('.name')), p = data.filter(function (x) { return x.name === name })[0];
              t.ok(p, 'بطاقة باسم غير معروف: "' + name + '"');
              var a = c.querySelector('a[href*="product.html"]'); t.ok(a, 'بطاقة "' + name + '" بلا رابط إلى product.html');
              var h = a.getAttribute('href'), m = /[?&]id=(\d+)/.exec(h);
              t.ok(m && +m[1] === p.id, 'رابط "' + name + '" هو ' + h + ' والمتوقع id=' + p.id);
              t.ok(/(^|\/)pages\/product\.html|^product\.html/.test(h.split('?')[0]), 'مسار الرابط ' + h + ' لا يصل إلى pages/product.html من هذه الصفحة');
            });
          });
        }}
      ]
    },
    {
      id: 'details', t: 'صفحة التفاصيل',
      goal: 'صفحة واحدة تعرض أي منتج حسب رقمه في الرابط، وتتعامل مع الرقم غير الموجود.',
      files: ['pages/product.html', 'js/products.js', 'css/components.css'],
      tasks: [
        'اقرأ الرقم: `new URLSearchParams(location.search).get(\'id\')` وحوّله إلى رقم.',
        'ابحث عن المنتج بـ find واعرض صورته، وعنوان class="product-title"، وسعر class="product-price"، والوصف، وزر data-add.',
        'إن لم يوجد المنتج أظهر #not-found (احذف خاصية hidden).'
      ],
      accept: ['?id=3 يعرض المنتج 3', '?id=999 يعرض رسالة "غير موجود"'],
      tests: [
        {t: 'الرابط ?id=3 يعرض المنتج الثالث', page: 'pages/product.html', q: '?id=3', run: function (t) {
          var p = t.data('data/products.json').filter(function (x) { return x.id === 3 })[0];
          return t.until(function () { return t.txt('.product-title') }, 3000, 'لم يظهر عنصر .product-title').then(function () {
            t.ok(t.txt('.product-title') === p.name, 'العنوان "' + t.txt('.product-title') + '" والمتوقع "' + p.name + '"');
            t.ok(t.num('.product-price') === p.price, 'السعر في .product-price يجب أن يكون ' + p.price);
            t.ok(t.$('#product-details [data-add="3"]'), 'أضف زر data-add="3" في صفحة التفاصيل');
          });
        }},
        {t: 'منتج آخر (?id=10) يعمل بالطريقة نفسها', page: 'pages/product.html', q: '?id=10', run: function (t) {
          var p = t.data('data/products.json').filter(function (x) { return x.id === 10 })[0];
          return t.until(function () { return t.txt('.product-title') }, 3000, 'لم يظهر .product-title').then(function () {
            t.ok(t.txt('.product-title') === p.name, 'ظهر "' + t.txt('.product-title') + '" بدل "' + p.name + '"');
          });
        }},
        {t: 'رقم غير موجود يعرض رسالة', page: 'pages/product.html', q: '?id=999', run: function (t) {
          return t.until(function () { return t.vis('#not-found') }, 3000, 'لم تظهر رسالة #not-found لمنتج غير موجود').then(function () {
            t.ok(!t.txt('.product-title'), 'لا تعرض عنوان منتج عندما لا يوجد');
          });
        }}
      ]
    },
    {
      id: 'search', t: 'البحث والتصفية',
      goal: 'بحث بالاسم وتصفية بالتصنيف يعملان معاً فوراً أثناء الكتابة.',
      files: ['pages/products.html', 'js/products.js'],
      tasks: [
        'أضف `input id="search"` و`select id="category"`: الخيار الأول value="all" للكل، ثم خيار لكل تصنيف قيمته اسم التصنيف كما في البيانات تماماً: فخار، نسيج، توابل، قهوة (مثل `<option value="قهوة">قهوة</option>`).',
        'عند حدث input أو change اعرض المنتجات التي يحتوي اسمها نص البحث ومن التصنيف المختار.',
        'أظهر #no-results إن لم يبقَ منتج، وأخفه في غير ذلك.'
      ],
      accept: ['البحث يجد الأسماء التي تحتوي النص', 'التصفية والبحث يعملان معاً', 'رسالة عند عدم وجود نتائج'],
      tests: [
        {t: 'البحث بالاسم', page: 'pages/products.html', w: 1100, run: function (t) {
          var data = t.data('data/products.json');
          return t.cards('#product-list', data.length, 'المنتجات لم تظهر').then(function () {
            t.ok(t.$('#search'), 'أضف input id="search"');
            t.input('#search', 'فخار'); return t.wait(300);
          }).then(function () {
            var want = data.filter(function (p) { return p.name.indexOf('فخار') > -1 }).length;
            var vis = t.$$('#product-list .product-card').filter(t.vis).length;
            t.ok(vis === want, 'البحث عن "فخار" أظهر ' + vis + ' والمتوقع ' + want);
          });
        }},
        {t: 'التصفية بالتصنيف مع البحث معاً', page: 'pages/products.html', w: 1100, run: function (t) {
          var data = t.data('data/products.json');
          return t.cards('#product-list', data.length, 'المنتجات لم تظهر').then(function () {
            t.ok(t.$('#category'), 'أضف select id="category"');
            t.input('#category', 'قهوة'); return t.wait(300);
          }).then(function () {
            var vis = t.$$('#product-list .product-card').filter(t.vis).map(function (c) { return t.txt(c.querySelector('.name')) });
            var want = data.filter(function (p) { return p.category === 'قهوة' }).map(function (p) { return p.name });
            t.ok(vis.length === want.length && want.every(function (n) { return vis.indexOf(n) > -1 }), 'تصنيف قهوة أظهر: ' + vis.join('، '));
            t.input('#search', 'كنكة'); return t.wait(300);
          }).then(function () {
            var vis = t.$$('#product-list .product-card').filter(t.vis);
            t.ok(vis.length === 1, 'قهوة + "كنكة" يجب أن يعرض منتجاً واحداً، ظهر ' + vis.length);
            t.input('#category', 'all'); t.input('#search', ''); return t.wait(300);
          }).then(function () {
            t.ok(t.$$('#product-list .product-card').filter(t.vis).length === data.length, 'الخيار all مع بحث فارغ يجب أن يعرض الكل');
          });
        }},
        {t: 'رسالة عند عدم وجود نتائج', page: 'pages/products.html', w: 1100, run: function (t) {
          return t.cards('#product-list', 1, 'المنتجات لم تظهر').then(function () {
            t.input('#search', 'شيء غير موجود أبداً'); return t.wait(300);
          }).then(function () {
            t.ok(t.$$('#product-list .product-card').filter(t.vis).length === 0, 'يجب ألا تظهر بطاقات');
            t.ok(t.vis('#no-results'), 'أظهر #no-results عند عدم وجود نتائج');
            t.input('#search', ''); return t.wait(300);
          }).then(function () { t.ok(!t.vis('#no-results'), 'أخفِ #no-results عندما توجد نتائج') });
        }}
      ]
    },
    {
      id: 'cart', t: 'سلة المشتريات',
      goal: 'إضافة للسلة من أي صفحة، وعدّاد يتحدث، وصفحة سلة تعدّل الكميات وتحسب الإجمالي.',
      files: ['js/storage.js', 'js/app.js', 'js/products.js', 'js/cart.js', 'pages/cart.html', 'css/components.css'],
      tasks: [
        'أكمل دوال storage.js: getCart وsaveCart وaddToCart وcartCount.',
        'أكمل updateCartCount في app.js.',
        'في products.js: النقر على [data-add] يضيف المنتج ويحدّث العدّاد.',
        'في cart.js: ارسم .cart-item لكل عنصر بأزرار .qty-plus و.qty-minus و.remove، واحسب #cart-total.',
        'كل تعديل يُحفظ في localStorage بالمفتاح cart.'
      ],
      accept: ['السلة تبقى بعد إعادة فتح الصفحة', 'العدّاد = مجموع الكميات', 'الإجمالي = مجموع السعر × الكمية'],
      tests: [
        {t: 'الإضافة للسلة تحفظ وتحدّث العدّاد', page: 'pages/products.html', w: 1100, run: function (t) {
          return t.cards('#product-list', 3, 'المنتجات لم تظهر').then(function () {
            t.click('#product-list [data-add="2"]'); t.click('#product-list [data-add="5"]'); t.click('#product-list [data-add="2"]');
            return t.wait(300);
          }).then(function () {
            var c; try { c = JSON.parse(t.ls.getItem('cart')) } catch (e) {}
            t.ok(Array.isArray(c), 'السلة يجب أن تُحفظ مصفوفة JSON في localStorage بالمفتاح cart');
            var two = c.filter(function (x) { return +x.id === 2 })[0], five = c.filter(function (x) { return +x.id === 5 })[0];
            t.ok(two && two.qty === 2, 'أضفت المنتج 2 مرتين: يجب أن يكون {id: 2, qty: 2}');
            t.ok(five && five.qty === 1, 'المنتج 5 يجب أن يكون qty: 1');
            t.ok(t.num('#cart-count') === 3, 'العدّاد يجب أن يعرض 3 (مجموع الكميات)، يعرض: ' + t.txt('#cart-count'));
          });
        }},
        {t: 'العدّاد يقرأ السلة المحفوظة في أي صفحة', page: 'pages/about.html', ls: {cart: '[{"id":1,"qty":2},{"id":4,"qty":3}]'}, run: function (t) {
          return t.until(function () { return t.num('#cart-count') === 5 }, 2000, 'العدّاد يجب أن يعرض 5 من السلة المحفوظة، يعرض: ' + t.txt('#cart-count'));
        }},
        {t: 'صفحة السلة تعرض العناصر والإجمالي الصحيح', page: 'pages/cart.html', ls: {cart: '[{"id":1,"qty":2},{"id":7,"qty":1}]'}, run: function (t) {
          var data = t.data('data/products.json'), total = t.priceOf(data, 1) * 2 + t.priceOf(data, 7);
          return t.until(function () { return t.$$('.cart-item').length === 2 }, 3000, 'يجب أن يظهر عنصران .cart-item').then(function () {
            return t.until(function () { return t.num('#cart-total') === total }, 1500, 'الإجمالي يجب أن يكون ' + total + '، يعرض: ' + t.txt('#cart-total'));
          });
        }},
        {t: 'زيادة الكمية والحذف يحدّثان الإجمالي والتخزين', page: 'pages/cart.html', ls: {cart: '[{"id":1,"qty":2},{"id":7,"qty":1}]'}, run: function (t) {
          var data = t.data('data/products.json');
          var nameOf = function (id) { return data.filter(function (p) { return p.id === id })[0].name };
          return t.until(function () { return t.$$('.cart-item').length === 2 }, 3000, 'العناصر لم تظهر').then(function () {
            var first = t.$$('.cart-item').filter(function (x) { return x.textContent.indexOf(nameOf(1)) > -1 })[0];
            t.ok(first, 'لم أجد عنصر "' + nameOf(1) + '" في السلة');
            t.ok(first.querySelector('.qty-plus'), 'كل عنصر يحتاج زر .qty-plus');
            t.click(first.querySelector('.qty-plus')); return t.wait(300);
          }).then(function () {
            var total = t.priceOf(data, 1) * 3 + t.priceOf(data, 7);
            t.ok(t.num('#cart-total') === total, 'بعد زيادة الكمية يجب أن يصبح الإجمالي ' + total + '، يعرض: ' + t.txt('#cart-total'));
            var c = JSON.parse(t.ls.getItem('cart') || '[]'); t.ok((c.filter(function (x) { return +x.id === 1 })[0] || {}).qty === 3, 'الكمية الجديدة لم تُحفظ في localStorage');
            var row = t.$$('.cart-item').filter(function (x) { return x.textContent.indexOf(nameOf(7)) > -1 })[0];
            t.ok(row && row.querySelector('.remove'), 'كل عنصر يحتاج زر .remove');
            t.click(row.querySelector('.remove')); return t.wait(300);
          }).then(function () {
            t.ok(t.$$('.cart-item').length === 1, 'بعد الحذف يجب أن يبقى عنصر واحد');
            t.ok(JSON.parse(t.ls.getItem('cart') || '[]').length === 1, 'الحذف لم يُحفظ في localStorage');
            t.ok(t.num('#cart-count') === 3, 'العدّاد يجب أن يصبح 3 بعد الحذف');
          });
        }},
        {t: 'السلة الفارغة تعرض رسالة', page: 'pages/cart.html', run: function (t) {
          return t.until(function () { return t.vis('#cart-empty') }, 3000, 'أظهر #cart-empty عندما تكون السلة فارغة').then(function () {
            t.ok(t.num('#cart-total') === 0, 'الإجمالي للسلة الفارغة 0');
          });
        }}
      ]
    },
    {
      id: 'responsive', t: 'التصميم المتجاوب',
      goal: 'المتجر مريح على الهاتف والحاسوب معاً.',
      files: ['css/responsive.css', 'css/components.css'],
      tasks: [
        'اجعل .product-grid تتكيف: `repeat(auto-fill, minmax(220px, 1fr))` مثلاً.',
        'تأكد أن الرأس لا يخرج عن الشاشة على الهاتف (flex-wrap).',
        'جرّب المعاينة على الهاتف واسحب أفقياً: يجب ألا يتحرك شيء.'
      ],
      accept: ['لا تمرير أفقي على 360px', 'بطاقة واحدة بعرض الشاشة تقريباً على الهاتف', '3 بطاقات أو أكثر في الصف على الحاسوب'],
      tests: [
        {t: 'الهاتف: لا تمرير أفقي، وبطاقة بعرض الشاشة', page: 'pages/products.html', w: 360, run: function (t) {
          return t.cards('#product-list', 2, 'المنتجات لم تظهر').then(function () { return t.wait(200) }).then(function () {
            t.ok(!t.overflow(), 'يوجد عنصر أعرض من الشاشة');
            var r = t.$('#product-list .product-card').getBoundingClientRect();
            t.ok(r.width > innerWidth * .7, 'البطاقة ضيقة جداً على الهاتف (' + Math.round(r.width) + 'px)');
          });
        }},
        {t: 'الحاسوب: ثلاث بطاقات أو أكثر في الصف', page: 'pages/products.html', w: 1100, run: function (t) {
          return t.cards('#product-list', 4, 'المنتجات لم تظهر').then(function () {
            var c = t.$$('#product-list .product-card'), top = c[0].getBoundingClientRect().top;
            var row = c.filter(function (x) { return Math.abs(x.getBoundingClientRect().top - top) < 4 }).length;
            t.ok(row >= 3, 'في الصف الأول ' + row + ' بطاقات فقط');
          });
        }},
        {t: 'الرئيسية بلا تمرير أفقي على الهاتف', page: 'index.html', w: 360, run: function (t) {
          return t.wait(500).then(function () { t.ok(!t.overflow(), 'الرئيسية فيها عنصر أعرض من الشاشة') });
        }},
        {t: 'السلة بلا تمرير أفقي على الهاتف', page: 'pages/cart.html', w: 360, ls: {cart: '[{"id":5,"qty":2},{"id":12,"qty":1}]'}, run: function (t) {
          return t.until(function () { return t.$$('.cart-item').length === 2 }, 3000, 'عناصر السلة لم تظهر').then(function () { return t.wait(200) }).then(function () { t.ok(!t.overflow(), 'صفحة السلة فيها عنصر أعرض من الشاشة') });
        }}
      ]
    },
    {
      id: 'final', t: 'الاختبار والتسليم',
      goal: 'مراجعة نهائية: لا أخطاء في أي صفحة، وكل الصور لها نص بديل، والتنقل كامل.',
      files: ['index.html', 'pages/products.html', 'pages/product.html', 'pages/cart.html', 'pages/about.html'],
      tasks: [
        'افتح كل صفحة في المعاينة وراقب الكونسول: لا أخطاء حمراء.',
        'تأكد أن كل img لها alt.',
        'أضف تذييلاً footer للرئيسية.',
        'جرّب رحلة شراء كاملة: بحث ← تفاصيل ← إضافة ← سلة.'
      ],
      accept: ['لا أخطاء JavaScript في أي صفحة', 'كل الصور لها نص بديل'],
      tests: [
        {t: 'لا أخطاء JavaScript في الرئيسية', page: 'index.html', run: function (t) { return t.wait(600).then(function () { var e = t.errors(); t.ok(!e.length, 'خطأ: ' + e[0]) }) }},
        {t: 'لا أخطاء JavaScript في صفحة المنتجات', page: 'pages/products.html', run: function (t) { return t.wait(600).then(function () { var e = t.errors(); t.ok(!e.length, 'خطأ: ' + e[0]) }) }},
        {t: 'لا أخطاء JavaScript في صفحة التفاصيل', page: 'pages/product.html', q: '?id=1', ls: {cart: '[{"id":1,"qty":1}]'}, run: function (t) { return t.wait(600).then(function () { var e = t.errors(); t.ok(!e.length, 'خطأ: ' + e[0]) }) }},
        {t: 'لا أخطاء JavaScript في السلة', page: 'pages/cart.html', ls: {cart: '[{"id":1,"qty":1}]'}, run: function (t) { return t.wait(600).then(function () { var e = t.errors(); t.ok(!e.length, 'خطأ: ' + e[0]) }) }},
        {t: 'كل الصور الثابتة لها نص بديل، والرئيسية لها تذييل', st: function (P) {
          for (var i = 0; i < PAGES.length; i++) {
            var im = P.doc(PAGES[i]).querySelectorAll('img');
            for (var k = 0; k < im.length; k++) if (!(im[k].getAttribute('alt') || '').trim()) return PAGES[i] + ': صورة بلا alt (' + im[k].getAttribute('src') + ')';
          }
          if (!P.doc('index.html').querySelector('footer')) return 'أضف footer للرئيسية';
        }},
        {t: 'الصور المرسومة من JavaScript لها نص بديل', page: 'pages/products.html', run: function (t) {
          return t.cards('#product-list', 1, 'المنتجات لم تظهر').then(function () {
            t.ok(t.$$('#product-list img').every(function (i) { return (i.getAttribute('alt') || '').trim() }), 'بعض صور المنتجات بلا alt');
          });
        }}
      ]
    }
  ]
});
})();
