/* مكتبة المشاريع: معرض أعمال شخصي
   القالب الأصلي في library/portfolio/files (للقراءة فقط داخل التطبيق).
   الاختبارات نوعان:
   - st(P): تحليل ثابت لملفات المشروع (P.has، P.text، P.doc يعيد DOM من DOMParser دون تشغيل).
   - run(t): تشغيل حقيقي للصفحة في إطار معزول ثم فحص النتيجة (انظر واجهة t في library.js). */
LIB.add({
  id: 'portfolio', v: 2,
  title: 'معرض أعمال شخصي',
  tagline: 'موقعك الأول من ثلاث صفحات: تعريف، أعمال، وتواصل',
  level: 1, hours: '5–7 ساعات',
  desc: 'تبني موقعاً شخصياً حقيقياً من ثلاث صفحات مرتبطة: صفحة رئيسية تعرّف بك وبمهاراتك، ومعرض أعمال يُبنى تلقائياً من ملف بيانات JSON مع تصفية حسب النوع، ونموذج تواصل يتحقق من المدخلات. وفي النهاية يعمل الموقع على الهاتف بقائمة منسدلة.',
  skills: ['هيكلة صفحات متعددة', 'تخطيط Flexbox وGrid', 'جلب بيانات JSON بـ fetch', 'رسم العناصر من JavaScript', 'التحقق من النماذج', 'التصميم المتجاوب'],
  tech: ['HTML', 'CSS', 'JavaScript', 'JSON'],
  prereq: ['أساسيات HTML وCSS', 'المتغيرات والدوال والمصفوفات في JavaScript', 'الأحداث addEventListener'],
  files: ['README.md', 'assets/icons/code.svg', 'assets/icons/mail.svg', 'assets/icons/menu.svg', 'assets/images/avatar.svg', 'assets/images/project-1.svg', 'assets/images/project-2.svg', 'assets/images/project-3.svg', 'assets/images/project-4.svg', 'assets/images/project-5.svg', 'assets/images/project-6.svg', 'css/base.css', 'css/components.css', 'css/layout.css', 'css/responsive.css', 'data/projects.json', 'index.html', 'js/contact.js', 'js/menu.js', 'js/projects.js', 'pages/contact.html', 'pages/projects.html'],
  open: ['index.html', 'README.md'],
  stages: [
    {
      id: 'structure', t: 'هيكل الصفحات',
      goal: 'تبني هيكل HTML الدلالي للصفحة الرئيسية، وتربط الصفحات الثلاث بقائمة تنقل واحدة.',
      files: ['index.html', 'pages/projects.html', 'pages/contact.html'],
      tasks: [
        'في index.html أضف header فيه nav بثلاثة روابط: الرئيسية، أعمالي، تواصل.',
        'أضف قسم #hero فيه h1 باسمك، وصورة avatar.svg مع نص بديل، وزر لصفحة الأعمال.',
        'أضف قسم #about بعنوان h2 وفقرة، وقسم #skills بقائمة ست مهارات على الأقل.',
        'أضف footer.',
        'انسخ رأس الصفحة إلى pages/projects.html وpages/contact.html وعدّل الروابط بإضافة ../ للعودة للمجلد الأعلى.'
      ],
      accept: ['الصفحات الثلاث مرتبطة ببعضها بروابط تعمل', 'كل صورة لها نص بديل alt', 'العناصر الدلالية header وnav وmain وfooter مستعملة'],
      tests: [
        {t: 'رأس الصفحة الرئيسية فيه روابط للأعمال والتواصل', st: function (P) {
          var d = P.doc('index.html'); if (!d) return 'لم أجد index.html';
          if (!d.querySelector('header nav')) return 'أضف nav داخل header';
          if (!d.querySelector('header nav a[href$="projects.html"]')) return 'لا يوجد رابط إلى pages/projects.html';
          if (!d.querySelector('header nav a[href$="contact.html"]')) return 'لا يوجد رابط إلى pages/contact.html';
          return P.links('index.html');
        }},
        {t: 'قسم #hero فيه عنوان h1 وصورة لها نص بديل', st: function (P) {
          var d = P.doc('index.html'), h = d && d.querySelector('#hero');
          if (!h) return 'لم أجد عنصراً id="hero"';
          var h1 = h.querySelector('h1'); if (!h1 || !h1.textContent.trim()) return 'أضف h1 فيه اسمك داخل #hero';
          var img = h.querySelector('img'); if (!img) return 'أضف صورة avatar.svg داخل #hero';
          if (!(img.getAttribute('alt') || '').trim()) return 'الصورة تحتاج نصاً بديلاً alt يصفها';
          return P.asset('index.html', img.getAttribute('src'));
        }},
        {t: 'قسما النبذة والمهارات مكتملان', st: function (P) {
          var d = P.doc('index.html'); if (!d) return 'لم أجد index.html';
          var a = d.querySelector('#about'); if (!a || !a.querySelector('h2') || !a.querySelector('p')) return 'قسم #about يحتاج h2 وفقرة p';
          var s = d.querySelector('#skills'); if (!s) return 'لم أجد قسم #skills';
          var n = s.querySelectorAll('ul li, ol li').length; if (n < 6) return 'قائمة المهارات فيها ' + n + ' عناصر، والمطلوب 6 على الأقل';
          if (!d.querySelector('main') || !d.querySelector('footer')) return 'تأكد من وجود main وfooter';
        }},
        {t: 'صفحتا الأعمال والتواصل ترجعان للرئيسية بروابط صحيحة', st: function (P) {
          var r = ['pages/projects.html', 'pages/contact.html'];
          for (var i = 0; i < r.length; i++) {
            var d = P.doc(r[i]); if (!d) return 'لم أجد ' + r[i];
            if (!d.querySelector('header nav a[href$="index.html"]')) return r[i] + ': أضف رابطاً للرئيسية (../index.html) في nav';
            var bad = P.links(r[i]); if (bad) return bad;
          }
        }}
      ]
    },
    {
      id: 'style', t: 'الهوية البصرية والتخطيط',
      goal: 'تنسّق رأس الصفحة وقسم التعريف باستعمال متغيرات الألوان الجاهزة في base.css.',
      files: ['css/layout.css', 'css/base.css'],
      tasks: [
        'اجعل روابط nav في صف واحد بمسافات بينها (display: flex و gap).',
        'أعطِ header خلفية var(--surface) وظلاً خفيفاً.',
        'اجعل نص #hero وصورته جنباً إلى جنب على الشاشات الواسعة.',
        'استعمل المتغيرات var(--primary) وغيرها بدل كتابة الألوان مباشرة.'
      ],
      accept: ['الروابط أفقية', 'الصورة بجانب النص على شاشة الحاسوب', 'رأس الصفحة مميز عن الخلفية'],
      tests: [
        {t: 'روابط القائمة في صف واحد', page: 'index.html', w: 1024, run: function (t) {
          var a = t.$$('header nav a'); t.ok(a.length >= 3, 'لم أجد 3 روابط في header nav');
          var top = a[0].getBoundingClientRect().top;
          t.ok(a.every(function (x) { return Math.abs(x.getBoundingClientRect().top - top) < 12 }), 'الروابط ليست في صف واحد: جرّب display: flex على nav أو القائمة داخلها');
        }},
        {t: 'رأس الصفحة له خلفية', page: 'index.html', w: 1024, run: function (t) {
          t.ok(t.$('header'), 'أضف header أولاً (المرحلة الأولى)');
          var bg = t.css(t.$('header'), 'background-color'), img = t.css(t.$('header'), 'background-image');
          t.ok(!/rgba\(0, 0, 0, 0\)|transparent/.test(bg) || img !== 'none', 'أعطِ header لون خلفية، مثل var(--surface)');
        }},
        {t: 'النص والصورة جنباً إلى جنب على الشاشة الواسعة', page: 'index.html', w: 1024, run: function (t) {
          var h = t.$('#hero h1'), i = t.$('#hero img'); t.ok(h && i, 'أكمل المرحلة الأولى أولاً');
          var a = h.getBoundingClientRect(), b = i.getBoundingClientRect();
          t.ok(b.width > 40, 'الصورة صغيرة جداً أو مخفية');
          var side = b.left >= a.right - 4 || b.right <= a.left + 4, overlapY = b.top < a.bottom + 200 && b.bottom > a.top - 200;
          t.ok(side && overlapY, 'الصورة ليست بجانب العنوان. استعمل display: flex أو grid على #hero');
        }}
      ]
    },
    {
      id: 'gallery', t: 'معرض الأعمال من ملف البيانات',
      goal: 'تقرأ data/projects.json بـ fetch وترسم بطاقة لكل عمل في صفحة الأعمال.',
      files: ['js/projects.js', 'pages/projects.html', 'data/projects.json', 'css/components.css'],
      tasks: [
        'في js/projects.js اجلب ../data/projects.json وحوّله بـ .json().',
        'لكل مشروع أنشئ عنصراً class="project-card" فيه صورة وعنوان h3 ووصف.',
        'أضف البطاقات إلى #projects-grid.',
        'نسّق البطاقة والشبكة في components.css (grid بعدة أعمدة).'
      ],
      accept: ['تظهر 6 بطاقات بعناوين البيانات نفسها', 'الصور تظهر فعلاً', 'البطاقات في أكثر من عمود على الشاشة الواسعة'],
      tests: [
        {t: 'تظهر بطاقة لكل مشروع في البيانات', page: 'pages/projects.html', w: 1024, run: function (t) {
          var data = t.data('data/projects.json');
          return t.until(function () { return t.$$('#projects-grid .project-card').length >= data.length }, 2500, 'لم تظهر ' + data.length + ' بطاقات .project-card داخل #projects-grid').then(function () {
            var titles = t.$$('#projects-grid .project-card h3').map(t.txt);
            data.forEach(function (p) { t.ok(titles.indexOf(p.title) > -1, 'لم أجد عنوان "' + p.title + '" في h3 داخل البطاقات') });
          });
        }},
        {t: 'صور البطاقات تُحمَّل ولها نص بديل', page: 'pages/projects.html', w: 1024, run: function (t) {
          return t.until(function () { return t.$$('#projects-grid .project-card img').length }, 2500, 'البطاقات بلا صور').then(function () { return t.wait(300) }).then(function () {
            t.$$('#projects-grid .project-card img').forEach(function (im) {
              t.ok((im.getAttribute('alt') || '').trim(), 'صورة بلا نص بديل alt');
              t.ok(im.complete && im.naturalWidth > 0, 'صورة لم تُحمَّل: ' + im.getAttribute('src') + '. تذكّر إضافة ../ قبل المسار');
            });
          });
        }},
        {t: 'البطاقات في عدة أعمدة', page: 'pages/projects.html', w: 1024, run: function (t) {
          return t.until(function () { return t.$$('#projects-grid .project-card').length >= 2 }, 2500, 'لا توجد بطاقات').then(function () {
            var c = t.$$('#projects-grid .project-card');
            t.ok(Math.abs(c[0].getBoundingClientRect().top - c[1].getBoundingClientRect().top) < 5, 'البطاقات فوق بعضها. اجعل #projects-grid شبكة grid بعدة أعمدة');
          });
        }}
      ]
    },
    {
      id: 'filter', t: 'تصفية الأعمال',
      goal: 'تضيف أزرار تصفية تعرض الأعمال حسب النوع دون إعادة تحميل الصفحة.',
      files: ['pages/projects.html', 'js/projects.js', 'css/components.css'],
      tasks: [
        'أضف أربعة أزرار data-filter بالقيم all وweb وdesign وapp.',
        'عند الضغط اعرض فقط البطاقات التي نوعها category يساوي قيمة الزر.',
        'all تعرض كل البطاقات.',
        'أضف الصنف active للزر المضغوط وأزله من البقية.'
      ],
      accept: ['التصفية صحيحة لكل نوع', 'الزر النشط مميز'],
      tests: [
        {t: 'أزرار التصفية الأربعة موجودة', st: function (P) {
          var d = P.doc('pages/projects.html'); if (!d) return 'لم أجد pages/projects.html'; var v = [].map.call(d.querySelectorAll('[data-filter]'), function (b) { return b.getAttribute('data-filter') });
          var need = ['all', 'web', 'design', 'app'].filter(function (x) { return v.indexOf(x) < 0 });
          if (need.length) return 'ينقص زر data-filter بالقيمة: ' + need.join('، ');
        }},
        {t: 'التصفية تعرض النوع المختار فقط', page: 'pages/projects.html', w: 1024, run: function (t) {
          var data = t.data('data/projects.json');
          var shown = function () { return t.$$('#projects-grid .project-card').filter(t.vis).map(function (c) { var h = c.querySelector('h3'); return h ? t.txt(h) : '' }) };
          return t.until(function () { return t.$$('#projects-grid .project-card').length >= data.length }, 2500, 'البطاقات لم تظهر (أكمل المرحلة السابقة)').then(function () {
            var checks = ['design', 'app', 'web'];
            return checks.reduce(function (p, cat) {
              return p.then(function () {
                t.click('[data-filter="' + cat + '"]');
                return t.wait(250).then(function () {
                  var want = data.filter(function (x) { return x.category === cat }).map(function (x) { return x.title }).sort();
                  var got = shown().sort();
                  t.ok(JSON.stringify(got) === JSON.stringify(want), 'عند اختيار ' + cat + ' ظهر: ' + (got.join('، ') || 'لا شيء') + '. المتوقع: ' + want.join('، '));
                  t.ok(t.$('[data-filter="' + cat + '"]').classList.contains('active'), 'الزر المضغوط يحتاج الصنف active');
                });
              });
            }, Promise.resolve()).then(function () {
              t.click('[data-filter="all"]');
              return t.wait(250).then(function () { t.ok(shown().length === data.length, 'زر all يجب أن يعرض كل البطاقات') });
            });
          });
        }}
      ]
    },
    {
      id: 'contact', t: 'نموذج التواصل',
      goal: 'تبني نموذج تواصل يتحقق من المدخلات قبل قبولها، ويعرض رسائل خطأ واضحة.',
      files: ['pages/contact.html', 'js/contact.js', 'css/components.css'],
      tasks: [
        'أضف النموذج #contact-form بحقول الاسم والبريد والرسالة، ولكل حقل label.',
        'امنع الإرسال الافتراضي بـ preventDefault.',
        'شروط الصحة: الاسم حرفان على الأقل، والبريد فيه @ ثم نقطة بعدها، والرسالة 10 أحرف على الأقل.',
        'اعرض رسالة .error قرب كل حقل خاطئ.',
        'عند صحة كل الحقول امسح رسائل الخطأ، واكتب رسالة شكر في #form-status، وأفرغ النموذج. اجعل #form-status لرسالة النجاح فقط.'
      ],
      accept: ['البريد الخاطئ والرسالة القصيرة يُرفضان برسالة', 'المدخلات الصحيحة تُقبل وتُفرَّغ الحقول', 'الصفحة لا تُعاد تحميلها'],
      tests: [
        {t: 'الحقول الثلاثة موجودة ولكل منها label', st: function (P) {
          var d = P.doc('pages/contact.html'), f = d && d.querySelector('#contact-form');
          if (!f) return 'لم أجد form id="contact-form"';
          var need = ['name', 'email', 'message'];
          for (var i = 0; i < need.length; i++) if (!f.querySelector('[name="' + need[i] + '"]')) return 'ينقص حقل name="' + need[i] + '"';
          if (f.querySelectorAll('label').length < 3) return 'أضف label لكل حقل';
          if (!d.querySelector('#form-status')) return 'أضف عنصراً id="form-status" لرسالة النجاح';
        }},
        {t: 'البريد الخاطئ يُرفض برسالة خطأ', page: 'pages/contact.html', run: function (t) {
          var f = t.$('#contact-form'); t.ok(f, 'لم أجد النموذج');
          t.input('[name="name"]', 'سارة'); t.input('[name="email"]', 'sara-at-mail'); t.input('[name="message"]', 'أريد التعاون معك في مشروع جديد');
          t.ok(t.submit(f), 'الصفحة ستُعاد تحميلها: استدعِ event.preventDefault() في حدث submit');
          return t.wait(300).then(function () {
            t.ok(t.$$('.error').some(function (e) { return t.vis(e) && t.txt(e) }), 'لم تظهر رسالة .error للبريد الخاطئ');
            var s = t.$('#form-status'); t.ok(!s || !t.txt(s), 'ظهرت رسالة النجاح رغم أن البريد خاطئ');
          });
        }},
        {t: 'الرسالة القصيرة تُرفض', page: 'pages/contact.html', run: function (t) {
          t.ok(t.$('#contact-form'), 'لم أجد النموذج');
          t.input('[name="name"]', 'سارة'); t.input('[name="email"]', 'sara@example.com'); t.input('[name="message"]', 'مرحباً');
          t.submit('#contact-form');
          return t.wait(300).then(function () {
            t.ok(t.$$('.error').some(function (e) { return t.vis(e) && t.txt(e) }), 'الرسالة أقصر من 10 أحرف ولم تظهر رسالة .error');
            var s = t.$('#form-status'); t.ok(!s || !t.txt(s), 'ظهرت رسالة النجاح رغم أن الرسالة قصيرة');
          });
        }},
        {t: 'المدخلات الصحيحة تُقبل وتُفرَّغ الحقول', page: 'pages/contact.html', run: function (t) {
          t.input('[name="name"]', 'سارة'); t.input('[name="email"]', 'sara@example.com'); t.input('[name="message"]', 'أريد التعاون معك في مشروع جديد');
          t.submit('#contact-form');
          return t.wait(300).then(function () {
            t.ok(t.txt(t.$('#form-status')), 'لم تظهر رسالة في #form-status');
            t.ok(!t.$$('.error').some(function (e) { return t.vis(e) && t.txt(e) }), 'ما زالت رسالة خطأ ظاهرة رغم صحة المدخلات');
            t.ok(t.$('[name="email"]').value === '', 'أفرغ الحقول بعد النجاح (form.reset)');
          });
        }}
      ]
    },
    {
      id: 'mobile', t: 'الهاتف والتجاوب',
      goal: 'تجعل الموقع يعمل على شاشة الهاتف: قائمة منسدلة، وعمود واحد، ولا تمرير أفقي.',
      files: ['css/responsive.css', 'js/menu.js', 'css/layout.css'],
      tasks: [
        'أضف زر #menu-toggle مخفياً على الشاشات الواسعة.',
        'تحت 700px أخفِ روابط nav وأظهر الزر، وعند الضغط عليه أضف الصنف open لتظهر الروابط.',
        'اجعل #hero عموداً واحداً، وشبكة الأعمال عموداً واحداً على الهاتف.',
        'تأكد أن لا شيء يخرج عن عرض الشاشة.'
      ],
      accept: ['القائمة تُفتح وتُغلق على الهاتف', 'لا يوجد تمرير أفقي', 'زر القائمة مخفي على الحاسوب'],
      tests: [
        {t: 'زر القائمة يفتح الروابط ويغلقها على الهاتف', page: 'index.html', w: 360, run: function (t) {
          var b = t.$('#menu-toggle'); t.ok(b && t.vis(b), 'زر #menu-toggle غير ظاهر على شاشة 360px');
          var a = t.$('header nav a'); t.ok(a, 'لا توجد روابط في nav');
          t.ok(!t.vis(a), 'الروابط ظاهرة قبل فتح القائمة. أخفها تحت 700px');
          t.click(b);
          return t.wait(350).then(function () {
            t.ok(t.vis(a), 'الروابط لم تظهر بعد الضغط على الزر');
            t.click(b); return t.wait(350);
          }).then(function () { t.ok(!t.vis(a), 'الضغط مرة ثانية يجب أن يغلق القائمة') });
        }},
        {t: 'زر القائمة مخفي على الشاشة الواسعة', page: 'index.html', w: 1024, run: function (t) {
          var b = t.$('#menu-toggle'); t.ok(b, 'أضف زر #menu-toggle'); t.ok(!t.vis(b), 'أخفِ #menu-toggle على الشاشات الواسعة');
          t.ok(t.vis(t.$('header nav a')), 'الروابط يجب أن تظهر على الحاسوب');
        }},
        {t: 'الصفحة الرئيسية عمود واحد بلا تمرير أفقي', page: 'index.html', w: 360, run: function (t) {
          t.ok(!t.overflow(), 'يوجد عنصر أعرض من الشاشة ويسبب تمريراً أفقياً');
          t.ok(t.$('#hero h1') && t.$('#hero img'), 'أكمل قسم #hero أولاً');
          var a = t.$('#hero h1').getBoundingClientRect(), b = t.$('#hero img').getBoundingClientRect();
          t.ok(b.top >= a.bottom - 4 || a.top >= b.bottom - 4, 'على الهاتف اجعل صورة #hero فوق النص أو تحته');
        }},
        {t: 'صفحة الأعمال عمود واحد على الهاتف', page: 'pages/projects.html', w: 360, run: function (t) {
          return t.until(function () { return t.$$('#projects-grid .project-card').length }, 2500, 'لا توجد بطاقات').then(function () {
            t.ok(!t.overflow(), 'يوجد تمرير أفقي في صفحة الأعمال');
            var c = t.$('#projects-grid .project-card').getBoundingClientRect();
            t.ok(c.width > innerWidth * .7, 'البطاقة ضيقة على الهاتف. اجعل الشبكة عموداً واحداً');
          });
        }}
      ]
    }
  ]
});
