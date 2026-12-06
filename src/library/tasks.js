/* مكتبة المشاريع: مدير المهام (انظر portfolio.js لشرح نوعي الاختبارات) */
LIB.add({
  id: 'tasks', v: 2,
  title: 'مدير المهام',
  tagline: 'تطبيق ويب حقيقي بحالة وحفظ دائم وتعديل وتصفية واستيراد',
  level: 2, hours: '8–10 ساعات',
  desc: 'تبني تطبيق مهام كاملاً من صفحة واحدة، لكن بكود منظّم على ثلاث طبقات كما في التطبيقات الحقيقية: البيانات (localStorage)، والعرض (رسم العناصر)، والربط (الأحداث). تضيف المهام وتنجزها وتحذفها وتعدّلها، وتصفّيها، وتعرض إحصاءاتها، وتستورد مهام من ملف JSON، مع حماية من حقن الكود.',
  skills: ['فصل البيانات عن العرض عن الأحداث', 'إدارة الحالة state', 'الحفظ الدائم في localStorage', 'تفويض الأحداث', 'التعديل في المكان inline editing', 'الأمان: textContent بدل innerHTML', 'استيراد JSON بـ fetch'],
  tech: ['HTML', 'CSS', 'JavaScript', 'localStorage', 'JSON'],
  prereq: ['المصفوفات والكائنات', 'الأحداث والنماذج', 'JSON.parse وJSON.stringify'],
  files: ['README.md', 'assets/icons/check.svg', 'assets/icons/edit.svg', 'assets/icons/plus.svg', 'assets/icons/trash.svg', 'assets/images/empty.svg', 'css/app.css', 'css/base.css', 'data/sample-tasks.json', 'index.html', 'js/app.js', 'js/store.js', 'js/ui.js'],
  open: ['index.html', 'README.md'],
  helpers: function (t) {
    t.items = function () { return t.$$('#task-list li.task').filter(t.vis) };
    t.titles = function () { return t.items().map(function (li) { return t.txt(li.querySelector('.task-title')) }) };
    t.add = function (title, pr) {
      t.input('#task-title', title); if (pr) t.input('#task-priority', pr);
      t.submit('#task-form'); return t.wait(200);  // t.prevented: هل استدعى الكود preventDefault
    };
    t.saved = function () { try { return JSON.parse(t.ls.getItem('tasks')) } catch (e) { return null } };
    t.row = function (title) { return t.$$('#task-list li.task').filter(function (li) { return t.txt(li.querySelector('.task-title')) === title })[0] };
  },
  stages: [
    {
      id: 'ui', t: 'واجهة التطبيق',
      goal: 'تبني عناصر الواجهة: نموذج الإضافة، وأزرار التصفية، وقائمة المهام.',
      files: ['index.html', 'css/app.css'],
      tasks: [
        'أضف `form id="task-form"` فيه `input id="task-title"` و`select id="task-priority"` وزر إرسال.',
        'خيارات الأولوية بالقيم low وmedium وhigh، ونصوصها بالعربية.',
        'أضف ثلاثة أزرار data-filter بالقيم all وactive وdone.',
        'نسّق النموذج في صف واحد.'
      ],
      accept: ['كل العناصر موجودة بالمعرّفات المطلوبة', 'للحقل label أو placeholder واضح'],
      tests: [
        {t: 'نموذج الإضافة كامل', st: function (P) {
          var d = P.doc('index.html'), f = d.querySelector('form#task-form');
          if (!f) return 'أضف form id="task-form"';
          var i = f.querySelector('#task-title'); if (!i) return 'أضف input id="task-title" داخل النموذج';
          if (!i.getAttribute('placeholder') && !d.querySelector('label[for="task-title"]')) return 'أضف placeholder أو label للحقل';
          var s = f.querySelector('select#task-priority'); if (!s) return 'أضف select id="task-priority" داخل النموذج';
          var v = [].map.call(s.querySelectorAll('option'), function (o) { return o.getAttribute('value') || o.textContent.trim() });
          var miss = ['low', 'medium', 'high'].filter(function (x) { return v.indexOf(x) < 0 }); if (miss.length) return 'ينقص خيار بالقيمة: ' + miss.join('، ');
          if (!f.querySelector('button:not([type="button"]), input[type="submit"]')) return 'أضف زر إرسال للنموذج';
        }},
        {t: 'أزرار التصفية الثلاثة', st: function (P) {
          var v = [].map.call(P.doc('index.html').querySelectorAll('[data-filter]'), function (b) { return b.getAttribute('data-filter') });
          var miss = ['all', 'active', 'done'].filter(function (x) { return v.indexOf(x) < 0 }); if (miss.length) return 'ينقص زر data-filter بالقيمة: ' + miss.join('، ');
        }},
        {t: 'النموذج في صف واحد على الشاشة الواسعة', page: 'index.html', w: 900, run: function (t) {
          var a = t.$('#task-title'), b = t.$('#task-priority'); t.ok(a && b, 'أكمل النموذج أولاً');
          t.ok(Math.abs(a.getBoundingClientRect().top - b.getBoundingClientRect().top) < 12, 'الحقل والقائمة ليسا في صف واحد. استعمل display: flex على النموذج');
        }}
      ]
    },
    {
      id: 'add', t: 'إضافة المهام',
      goal: 'تحويل ما يكتبه المستخدم إلى مهمة في الحالة، ثم رسمها.',
      files: ['js/app.js', 'js/ui.js', 'css/app.css'],
      tasks: [
        'اكتب `taskElement(task)` في ui.js لتبني li.task بالعنوان في .task-title.',
        'اكتب `renderTasks(tasks)` لترسم القائمة وتُظهر #empty-state إن كانت فارغة.',
        'في app.js عند إرسال النموذج: امنع إعادة التحميل، وتجاهل العنوان الفارغ، وأضف المهمة وأفرغ الحقل.',
        'ضع الأولوية في `data-priority` ولوّن المهمة حسبها في CSS.'
      ],
      accept: ['المهمة تظهر فوراً بعنوانها وأولويتها', 'العنوان الفارغ لا يُضاف', 'الحقل يُفرَّغ بعد الإضافة'],
      tests: [
        {t: 'إضافة مهمة بعنوانها وأولويتها', page: 'index.html', run: function (t) {
          t.ok(t.vis('#empty-state'), 'أظهر #empty-state عندما لا توجد مهام');
          return t.add('شراء الخبز', 'high').then(function () {
            t.ok(t.prevented, 'الصفحة ستُعاد تحميلها: استدعِ event.preventDefault() في حدث submit');
            var li = t.row('شراء الخبز'); t.ok(li, 'لم تظهر مهمة li.task فيها .task-title بالنص "شراء الخبز"');
            t.ok(li.getAttribute('data-priority') === 'high', 'ضع الأولوية في data-priority (المتوقع high)');
            t.ok(t.$('#task-title').value === '', 'أفرغ الحقل بعد الإضافة');
            t.ok(!t.vis('#empty-state'), 'أخفِ #empty-state عند وجود مهام');
          });
        }},
        {t: 'العنوان الفارغ لا يُضاف', page: 'index.html', run: function (t) {
          return t.add('مهمة أولى', 'low').then(function () { return t.add('    ') }).then(function () {
            t.ok(t.items().length === 1, 'أُضيفت مهمة بعنوان فارغ. استعمل trim() وتحقق قبل الإضافة');
          });
        }},
        {t: 'عدة مهام تظهر كلها بترتيب إضافتها', page: 'index.html', run: function (t) {
          return t.add('أ').then(function () { return t.add('ب') }).then(function () { return t.add('ج') }).then(function () {
            t.ok(t.items().length === 3, 'المتوقع 3 مهام، ظهر ' + t.items().length);
            var o = t.titles().join('');
            t.ok(o === 'أبج' || o === 'جبأ', 'الترتيب مختلط: ' + t.titles().join('، ') + '. اعرض المهام بترتيب إضافتها (الأقدم أولاً أو الأحدث أولاً)');
          });
        }}
      ]
    },
    {
      id: 'toggle', t: 'الإنجاز والحذف',
      goal: 'كل مهمة يمكن إنجازها أو حذفها، بمستمع أحداث واحد على القائمة.',
      files: ['js/ui.js', 'js/app.js', 'css/app.css'],
      tasks: [
        'أضف في كل مهمة `.task-toggle` (مربع اختيار) و`.task-delete`.',
        'استمع على #task-list مرة واحدة واعرف المهمة من `closest(\'.task\')` و`data-id`.',
        'الإنجاز يقلب done ويضيف الصنف done، والحذف يزيل المهمة من المصفوفة.',
        'نسّق المهمة المنجزة بخط يشطب العنوان.'
      ],
      accept: ['الإنجاز يظهر فوراً ويمكن التراجع عنه', 'الحذف يزيل المهمة الصحيحة فقط'],
      tests: [
        {t: 'إنجاز مهمة والتراجع عنه', page: 'index.html', run: function (t) {
          return t.add('مهمة 1').then(function () { return t.add('مهمة 2') }).then(function () {
            var li = t.row('مهمة 1'); t.ok(li && li.querySelector('.task-toggle'), 'أضف .task-toggle في كل مهمة');
            t.click(li.querySelector('.task-toggle')); return t.wait(200);
          }).then(function () {
            t.ok(t.row('مهمة 1').classList.contains('done'), 'بعد الإنجاز يجب أن يكون على li الصنف done');
            t.ok(!t.row('مهمة 2').classList.contains('done'), 'أُنجزت مهمة أخرى بالخطأ');
            t.click(t.row('مهمة 1').querySelector('.task-toggle')); return t.wait(200);
          }).then(function () { t.ok(!t.row('مهمة 1').classList.contains('done'), 'الضغط مرة ثانية يجب أن يلغي الإنجاز') });
        }},
        {t: 'حذف المهمة الصحيحة', page: 'index.html', run: function (t) {
          return t.add('تبقى').then(function () { return t.add('تُحذف') }).then(function () {
            var li = t.row('تُحذف'); t.ok(li && li.querySelector('.task-delete'), 'أضف .task-delete في كل مهمة');
            t.click(li.querySelector('.task-delete')); return t.wait(200);
          }).then(function () {
            t.ok(!t.row('تُحذف'), 'المهمة لم تُحذف'); t.ok(t.row('تبقى'), 'حُذفت مهمة أخرى بالخطأ');
          });
        }},
        {t: 'المهمة المنجزة مميزة بصرياً', page: 'index.html', run: function (t) {
          return t.add('للتنسيق').then(function () { t.click(t.row('للتنسيق').querySelector('.task-toggle')); return t.wait(200) }).then(function () {
            var tt = t.row('للتنسيق').querySelector('.task-title');
            t.ok(/line-through/.test(t.css(tt, 'text-decoration-line') + t.css(tt, 'text-decoration')) || t.css(t.row('للتنسيق'), 'opacity') < 1, 'اجعل عنوان المنجزة مشطوباً (text-decoration: line-through) أو باهتاً');
          });
        }}
      ]
    },
    {
      id: 'persist', t: 'الحفظ الدائم',
      goal: 'المهام تبقى بعد إغلاق التطبيق وفتحه، لأنها تُحفظ في localStorage.',
      files: ['js/store.js', 'js/app.js'],
      tasks: [
        'أكمل `loadTasks` و`saveTasks` في store.js بالمفتاح tasks.',
        'استعمل try/catch: بيانات تالفة يجب ألا توقف التطبيق.',
        'تأكد أن كل تغيير يمر بـ refresh() التي تحفظ.'
      ],
      accept: ['المهام المحفوظة تظهر عند الفتح', 'الإضافة والإنجاز يُحفظان', 'بيانات تالفة لا تسبب خطأ'],
      tests: [
        {t: 'المهام المحفوظة تظهر عند فتح التطبيق', page: 'index.html', ls: {tasks: '[{"id":1,"title":"محفوظة 1","priority":"low","done":false},{"id":2,"title":"محفوظة 2","priority":"high","done":true}]'}, run: function (t) {
          return t.until(function () { return t.items().length === 2 }, 2000, 'لم تظهر المهمتان المحفوظتان في localStorage').then(function () {
            t.ok(t.row('محفوظة 2').classList.contains('done'), 'المهمة المحفوظة منجزة يجب أن تظهر بالصنف done');
          });
        }},
        {t: 'الإضافة والإنجاز يُحفظان', page: 'index.html', ls: {tasks: '[{"id":1,"title":"قديمة","priority":"low","done":false}]'}, run: function (t) {
          return t.add('جديدة', 'medium').then(function () {
            var s = t.saved(); t.ok(Array.isArray(s) && s.length === 2, 'بعد الإضافة يجب أن تحفظ مصفوفة من مهمتين في localStorage بالمفتاح tasks');
            var n = s.filter(function (x) { return x.title === 'جديدة' })[0]; t.ok(n && n.priority === 'medium' && n.done === false, 'المهمة المحفوظة تحتاج title وpriority وdone');
            t.click(t.row('قديمة').querySelector('.task-toggle')); return t.wait(200);
          }).then(function () {
            t.ok(t.saved().filter(function (x) { return x.title === 'قديمة' })[0].done === true, 'الإنجاز لم يُحفظ');
          });
        }},
        {t: 'بيانات تالفة لا توقف التطبيق', page: 'index.html', ls: {tasks: '{خطأ'}, run: function (t) {
          return t.wait(300).then(function () {
            t.ok(!t.errors().length, 'التطبيق توقف بخطأ: ' + t.errors()[0] + '. استعمل try/catch في loadTasks');
            return t.add('بعد التلف');
          }).then(function () { t.ok(t.row('بعد التلف'), 'لا يمكن إضافة مهام بعد بيانات تالفة') });
        }}
      ]
    },
    {
      id: 'filter', t: 'التصفية والإحصاءات',
      goal: 'عرض الحالية أو المنجزة أو الكل، مع عدّاد يتحدث مع كل تغيير.',
      files: ['js/app.js', 'js/ui.js', 'index.html'],
      tasks: [
        'أضف عنصر #stats واكتب `renderStats` لتعرض: عدد المنجزة من الكل.',
        'أكمل `visibleTasks()` حسب filter.',
        'أزرار data-filter تغيّر filter وتضيف الصنف active للزر المختار.'
      ],
      accept: ['التصفية صحيحة', 'الإحصاءات صحيحة وتتحدث فوراً'],
      tests: [
        {t: 'التصفية تعرض المهام الصحيحة', page: 'index.html', ls: {tasks: '[{"id":1,"title":"أ","priority":"low","done":false},{"id":2,"title":"ب","priority":"low","done":true},{"id":3,"title":"ج","priority":"high","done":false}]'}, run: function (t) {
          return t.until(function () { return t.items().length === 3 }, 2000, 'المهام المحفوظة لم تظهر').then(function () {
            t.click('[data-filter="active"]'); return t.wait(200);
          }).then(function () {
            t.ok(JSON.stringify(t.titles().sort()) === JSON.stringify(['أ', 'ج']), 'الحالية يجب أن تعرض أ وج فقط، عرضت: ' + t.titles().join('، '));
            t.ok(t.$('[data-filter="active"]').classList.contains('active'), 'أضف الصنف active للزر المختار');
            t.click('[data-filter="done"]'); return t.wait(200);
          }).then(function () {
            t.ok(JSON.stringify(t.titles()) === JSON.stringify(['ب']), 'المنجزة يجب أن تعرض ب فقط');
            t.click('[data-filter="all"]'); return t.wait(200);
          }).then(function () { t.ok(t.items().length === 3, 'الكل يجب أن يعرض 3') });
        }},
        {t: 'الإحصاءات صحيحة وتتحدث', page: 'index.html', ls: {tasks: '[{"id":1,"title":"أ","priority":"low","done":false},{"id":2,"title":"ب","priority":"low","done":true},{"id":3,"title":"ج","priority":"high","done":false}]'}, run: function (t) {
          var nums = function () { return (t.txt('#stats').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d) }).match(/\d+/g) || []).map(Number) };
          return t.until(function () { return t.$('#stats') && t.txt('#stats') }, 2000, 'أضف #stats واكتب فيه الإحصاءات').then(function () {
            var n = nums(); t.ok(n.indexOf(1) > -1 && n.indexOf(3) > -1, '#stats يجب أن يعرض 1 منجزة من 3، يعرض: ' + t.txt('#stats'));
            t.before = t.txt('#stats');
            t.click(t.row('أ').querySelector('.task-toggle')); return t.wait(200);
          }).then(function () {
            var n = nums(); t.ok(t.txt('#stats') !== t.before && n.indexOf(2) > -1 && n.indexOf(3) > -1, 'بعد إنجاز مهمة يجب أن يتحدث إلى 2 من 3، يعرض: ' + t.txt('#stats'));
          });
        }}
      ]
    },
    {
      id: 'edit', t: 'التعديل والأمان',
      goal: 'تعديل عنوان المهمة في مكانها، وحماية التطبيق من نص يحوي HTML.',
      files: ['js/app.js', 'js/ui.js'],
      tasks: [
        'زر .task-edit يستبدل العنوان بـ `input class="task-edit-input"` فيه العنوان الحالي.',
        'Enter يحفظ العنوان الجديد (إن لم يكن فارغاً)، وEscape يلغي التعديل.',
        'تأكد أنك تضع العنوان بـ textContent: مهمة عنوانها `<b>x</b>` تظهر نصاً كما هو.'
      ],
      accept: ['التعديل يُحفظ', 'الإلغاء لا يغيّر شيئاً', 'النص لا يُفسَّر كـ HTML'],
      tests: [
        {t: 'التعديل بـ Enter يحفظ العنوان', page: 'index.html', ls: {tasks: '[{"id":1,"title":"قبل","priority":"low","done":false}]'}, run: function (t) {
          return t.until(function () { return t.row('قبل') }, 2000, 'المهمة لم تظهر').then(function () {
            t.ok(t.row('قبل').querySelector('.task-edit'), 'أضف زر .task-edit');
            t.click(t.row('قبل').querySelector('.task-edit')); return t.wait(150);
          }).then(function () {
            var i = t.$('#task-list .task-edit-input'); t.ok(i, 'لم يظهر input class="task-edit-input"');
            t.ok(i.value === 'قبل', 'حقل التعديل يجب أن يبدأ بالعنوان الحالي');
            i.value = 'بعد'; t.key(i, 'Enter'); return t.wait(200);
          }).then(function () {
            t.ok(t.row('بعد'), 'العنوان لم يتغير بعد Enter');
            t.ok(t.saved().filter(function (x) { return x.id === 1 })[0].title === 'بعد', 'العنوان الجديد لم يُحفظ');
          });
        }},
        {t: 'Escape يلغي التعديل', page: 'index.html', ls: {tasks: '[{"id":1,"title":"ثابت","priority":"low","done":false}]'}, run: function (t) {
          return t.until(function () { return t.row('ثابت') }, 2000, 'المهمة لم تظهر').then(function () {
            t.click(t.row('ثابت').querySelector('.task-edit')); return t.wait(150);
          }).then(function () {
            var i = t.$('#task-list .task-edit-input'); t.ok(i, 'لم يظهر حقل التعديل');
            i.value = 'تغيير'; t.key(i, 'Escape'); return t.wait(200);
          }).then(function () {
            t.ok(t.row('ثابت') && !t.$('#task-list .task-edit-input'), 'Escape يجب أن يعيد العنوان الأصلي ويغلق الحقل');
          });
        }},
        {t: 'العنوان يُعرض نصاً لا HTML', page: 'index.html', run: function (t) {
          return t.add('<img src=x onerror="window.__x=1"><b>x</b>').then(function () {
            var tt = t.$$('#task-list .task-title').pop(); t.ok(tt, 'المهمة لم تُضف');
            t.ok(!tt.querySelector('b,img') && !window.__x, 'العنوان فُسِّر كـ HTML! استعمل textContent بدل innerHTML');
          });
        }}
      ]
    },
    {
      id: 'import', t: 'الاستيراد والهاتف',
      goal: 'استيراد مهام من ملف JSON بـ fetch، وواجهة مريحة على الهاتف.',
      files: ['index.html', 'js/app.js', 'data/sample-tasks.json', 'css/app.css'],
      tasks: [
        'أضف زر `id="load-sample"`.',
        'اجلب data/sample-tasks.json، وأعطِ كل مهمة id جديداً، وأضفها إلى مهامك الحالية.',
        'على الشاشات الصغيرة اجعل النموذج عموداً، وتأكد ألا شيء يخرج عن الشاشة.'
      ],
      accept: ['الاستيراد يضيف ولا يحذف', 'المعرّفات فريدة', 'لا تمرير أفقي على 360px'],
      tests: [
        {t: 'الاستيراد يضيف مهام الملف إلى الحالية', page: 'index.html', ls: {tasks: '[{"id":1,"title":"موجودة","priority":"low","done":false}]'}, run: function (t) {
          var sample = t.data('data/sample-tasks.json');
          return t.until(function () { return t.row('موجودة') }, 2000, 'المهمة المحفوظة لم تظهر').then(function () {
            t.ok(t.$('#load-sample'), 'أضف زر id="load-sample"'); t.click('#load-sample');
            return t.until(function () { return t.$$('#task-list li.task').length >= sample.length + 1 }, 3000, 'لم تُضف مهام الملف');
          }).then(function () {
            t.ok(t.row('موجودة'), 'الاستيراد حذف المهام الحالية');
            sample.forEach(function (s) { t.ok(t.row(s.title), 'لم أجد "' + s.title + '"') });
            var ids = t.saved().map(function (x) { return x.id }); t.ok(ids.every(function (x, i) { return x != null && ids.indexOf(x) === i }), 'كل مهمة تحتاج id فريداً');
          });
        }},
        {t: 'الهاتف: لا تمرير أفقي والحقل بعرض مريح', page: 'index.html', w: 360, ls: {tasks: '[{"id":1,"title":"مهمة بعنوان طويل نسبياً لنرى كيف يلتف النص على شاشة الهاتف الصغيرة","priority":"high","done":false}]'}, run: function (t) {
          return t.wait(300).then(function () {
            t.ok(!t.overflow(), 'يوجد عنصر أعرض من الشاشة');
            t.ok(t.$('#task-title'), 'أكمل النموذج أولاً');
            t.ok(t.$('#task-title').getBoundingClientRect().width > innerWidth * .55, 'حقل العنوان ضيق على الهاتف');
          });
        }}
      ]
    }
  ]
});
