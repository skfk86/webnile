/* ويب نايل: مكتبة المشاريع الاحترافية (برو)
   - القوالب الأصلية ملفات داخل التطبيق في library/<id>/files: للقراءة فقط، لا يغيّرها المستخدم.
   - فتح مشروع ينسخ القالب إلى مشروع مستقل في نظام الملفات المحلي (VFS)، وكل التعديلات على النسخة.
   - إعادة التعيين تحفظ النسخة الحالية نسخةً احتياطية ثم تنشئ نسخة جديدة من الأصل.
   - التقييم: اختبارات ثابتة على الملفات، واختبارات تشغيل حقيقية للصفحات في إطار معزول.
   - السجل في VFS.meta('lib:<id>'): نسخة العمل، ونتيجة كل مرحلة، وتاريخ المحاولات. */
(function(){
'use strict';
var LIB=window.LIB={list:[],byId:{},add:function(p){if(this.byId[p.id])return;p.tasksN=p.stages.reduce(function(n,s){return n+s.tasks.length},0);p.testsN=p.stages.reduce(function(n,s){return n+s.tests.length},0);this.list.push(p);this.byId[p.id]=p}};
var V=function(){return window.VFS};
var LEVEL={1:'مبتدئ متقدم',2:'متوسط',3:'متقدم'};
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function md(s){return esc(s).replace(/`([^`]+)`/g,'<code dir="ltr">$1</code>')}
function T(m,c){if(typeof toast==='function')toast(m,c||'')}
function pro(){return !!(window.Premium&&Premium.active())}
function paywall(){if(window.Premium)Premium.paywall('projects')}
var I=function(n){return typeof ic==='function'?ic(n):''};

/* ---------- السجل ---------- */
var cache={};
function rec(id){return V().meta('lib:'+id).then(function(r){cache[id]=r||null;return cache[id]})}
function save(id,r){r.updated=Date.now();cache[id]=r;return V().meta('lib:'+id,r)}
function allRecs(){return Promise.all(LIB.list.map(function(p){return rec(p.id)}))}
function stats(p,r){
  var res=(r&&r.res)||{},pass=0,sum=0;
  p.stages.forEach(function(s){var x=res[s.id];if(x){sum+=x.score;if(x.pass)pass++}});
  return {pass:pass,total:p.stages.length,pct:Math.round(pass/p.stages.length*100),score:Math.round(sum/p.stages.length),started:!!(r&&r.pid),done:pass===p.stages.length};
}
function current(p,r){var res=(r&&r.res)||{};for(var i=0;i<p.stages.length;i++)if(!(res[p.stages[i].id]||{}).pass)return i;return p.stages.length-1}

/* ---------- القالب الأصلي ← نسخة العمل ---------- */
function base(p){return 'library/'+p.id+'/files/'}
function fetchTemplate(p){
  var files={};
  return Promise.all(p.files.map(function(f){
    return fetch(base(p)+f.split('/').map(encodeURIComponent).join('/')).then(function(r){
      if(!r.ok)throw new Error('ملف ناقص في القالب: '+f);
      return V().isText(f)?r.text():r.blob();
    }).then(function(c){files[f]=c});
  })).then(function(){return files});
}
function exists(pid){return pid?V().project(pid).then(function(x){return !!x}):Promise.resolve(false)}
function start(id){
  var p=LIB.byId[id];if(!p)return Promise.resolve();
  return rec(id).then(function(r){
    return exists(r&&r.pid).then(function(ok){
      if(ok)return openCopy(id,r.pid,false);
      if(!pro())return paywall();
      T('جارٍ تجهيز المشروع…');
      return fetchTemplate(p).then(function(files){return V().createProject(p.title,files,'lib:'+p.id)}).then(function(pid){
        var n=r||{res:{},hist:[],ticks:{}};n.pid=pid;n.v=p.v;n.started=n.started||Date.now();
        return save(id,n).then(function(){return openCopy(id,pid,true)});
      });
    });
  }).catch(function(e){T(e.message||String(e),'bad')});
}
function openCopy(id,pid,first){
  if(!pro())return paywall();
  try{var o=JSON.parse(localStorage.getItem('wn_ws')||'{}')||{};o.pid=pid;o.tabs=o.tabs||{};
    var p=LIB.byId[id];if(first&&p.open)o.tabs[pid]={open:p.open,active:p.open[0],expanded:[]};
    localStorage.setItem('wn_ws',JSON.stringify(o))}catch(e){}
  LIB.guideOnOpen=true;
  if(typeof go==='function')go('play');
}
function reset(id){
  var p=LIB.byId[id];
  if(!pro())return paywall();
  return rec(id).then(function(r){
    if(!r||!r.pid)return;
    return confirmSheet('إعادة المشروع إلى نسخته الأصلية؟','نحفظ نسختك الحالية في مشاريعك باسم "'+p.title+' (نسخة احتياطية)" ثم نبدأ من القالب الأصلي. نتائج المراحل تُصفَّر، وسجل المحاولات يبقى.','إعادة التعيين').then(function(y){
      if(!y)return;
      if(window.WS&&WS.state.pid===r.pid)WS.flush();
      return fetchTemplate(p).then(function(files){
        var old=r.backup;
        return (old?V().deleteProject(old).catch(function(){}):Promise.resolve()).then(function(){
          return exists(r.pid).then(function(ok){
            if(!ok)return null;
            var d=new Date().toLocaleDateString('ar');
            return V().renameProject(r.pid,p.title+' (نسخة احتياطية '+d+')').then(function(){return r.pid});
          });
        }).then(function(bk){
          return V().createProject(p.title,files,'lib:'+p.id).then(function(pid){
            r.backup=bk;r.pid=pid;r.v=p.v;r.res={};r.ticks={};r.done=null;
            r.hist=(r.hist||[]).concat([{at:Date.now(),reset:1}]).slice(-100);
            return save(id,r).then(function(){
              try{var o=JSON.parse(localStorage.getItem('wn_ws')||'{}')||{};if(o.tabs&&bk)delete o.tabs[bk];localStorage.setItem('wn_ws',JSON.stringify(o))}catch(e){}
              T('بدأت نسخة جديدة. نسختك السابقة محفوظة في مشاريعك','good');
              return openCopy(id,pid,true);
            });
          });
        });
      });
    });
  }).catch(function(e){T(e.message||String(e),'bad')});
}
function confirmSheet(title,msg,ok){
  return new Promise(function(res){
    var o=document.createElement('div');o.className='overlay show lib-ov';
    o.innerHTML='<div class="sheet"><h3>'+esc(title)+'</h3><p>'+esc(msg)+'</p><div class="sheet-btns"><button data-a="no" style="background:var(--line);color:var(--ink)">إلغاء</button><button data-a="ok" style="background:var(--nile);color:#fff">'+esc(ok)+'</button></div></div>';
    document.body.appendChild(o);
    o.onclick=function(e){var b=e.target.closest('[data-a]');if(e.target!==o&&!b)return;o.remove();res(!!b&&b.dataset.a==='ok')};
  });
}

/* ---------- شاشة المكتبة ---------- */
function cover(p){return '<img class="lib-cover" src="library/'+p.id+'/cover.svg" alt="" loading="lazy">'}
function chips(p){return '<span>'+I('signal')+esc(LEVEL[p.level]||'')+'</span><span>'+I('clock')+esc(p.hours)+'</span><span>'+p.stages.length+' مراحل</span><span>'+p.tasksN+' مهمة</span>'}
function view(){
  return '<div class="bar2"><h1>'+I('rocket')+' مشاريع احترافية</h1></div><div class="page lib">'+
    '<p class="lib-intro">مشاريع حقيقية متعددة الصفحات والملفات تبنيها بنفسك داخل المحرر، مرحلة بعد مرحلة. كل مرحلة تُقيَّم باختبارات تشغّل موقعك فعلاً.</p>'+
    (pro()?'':'<button class="lib-pro" data-lib-pro>'+I('crown')+' المشاريع حصرية لمشتركي برو. اشترك لتبدأ</button>')+
    '<div class="lib-grid" id="libg">'+LIB.list.map(function(p){return card(p,null)}).join('')+'</div></div>';
}
function card(p,r){
  var s=stats(p,r),lock=!pro()&&!s.started;
  return '<button class="lib-card'+(lock?' locked':'')+'" data-libp="'+p.id+'">'+cover(p)+(lock?'<span class="lib-lock">'+I('lock')+' PRO</span>':'')+
    '<div class="lib-body"><b>'+esc(p.title)+'</b><small>'+esc(p.tagline)+'</small><div class="lib-chips">'+chips(p)+'</div>'+
    '<div class="lib-prog"><i style="width:'+s.pct+'%"></i></div><small class="lib-st">'+(s.done?I('check')+' مكتمل · الدرجة '+s.score+'%':s.started?'قيد العمل · '+s.pass+' من '+s.total+' مراحل':'لم يبدأ')+'</small></div></button>';
}
function bindView(){
  allRecs().then(function(rs){var g=document.querySelector('#libg');if(g)g.innerHTML=LIB.list.map(function(p,i){return card(p,rs[i])}).join('')});
}
function detail(id){
  var p=LIB.byId[id];if(!p)return '<div class="page"><p>المشروع غير موجود</p></div>';
  return '<div class="bar2"><button class="ib" data-v-go="lib" aria-label="رجوع">'+I('back')+'</button><h1>'+esc(p.title)+'</h1></div><div class="page lib" id="libd">'+detailBody(p,null)+'</div>';
}
function detailBody(p,r){
  var s=stats(p,r),res=(r&&r.res)||{};
  var primary=s.started?(pro()?'<button class="btn s" data-lib-start="'+p.id+'">'+I('code')+' تابع العمل</button>':'<button class="btn s" data-lib-pro>'+I('crown')+' جدّد برو لمتابعة المراحل والاختبارات</button>'):
    (pro()?'<button class="btn s" data-lib-start="'+p.id+'">'+I('rocket')+' ابدأ المشروع</button>':'<button class="btn s" data-lib-pro>'+I('lock')+' اشترك في برو لفتح المشروع</button>');
  var hist=((r&&r.hist)||[]).slice(-8).reverse();
  return cover(p)+'<p class="lib-desc">'+esc(p.desc)+'</p>'+
    '<div class="lib-chips big">'+chips(p)+'<span>'+p.testsN+' اختبار</span></div>'+
    (s.started?'<div class="card lib-sum"><div class="lib-prog"><i style="width:'+s.pct+'%"></i></div><p>'+s.pass+' من '+s.total+' مراحل ناجحة · الدرجة '+s.score+'%'+(s.done?' · '+I('check')+' المشروع مكتمل':'')+'</p></div>':'')+
    primary+
    '<h3>المهارات</h3><div class="lib-tags">'+p.skills.map(function(x){return '<span>'+esc(x)+'</span>'}).join('')+'</div>'+
    '<h3>التقنيات</h3><div class="lib-tags">'+p.tech.map(function(x){return '<span dir="ltr">'+esc(x)+'</span>'}).join('')+'</div>'+
    '<h3>المتطلبات السابقة</h3><ul class="lib-ul">'+p.prereq.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'+
    '<h3>المراحل</h3><ol class="lib-stages">'+p.stages.map(function(st){var x=res[st.id];return '<li class="'+(x&&x.pass?'ok':'')+'"><b>'+esc(st.t)+'</b><small>'+st.tasks.length+' مهام · '+st.tests.length+' اختبارات'+(x?' · آخر نتيجة '+x.score+'%':'')+'</small></li>'}).join('')+'</ol>'+
    (hist.length?'<h3>آخر المحاولات</h3><ul class="lib-ul lib-hist">'+hist.map(function(h){var st=p.stages.find(function(x){return x.id===h.stage});return '<li>'+new Date(h.at).toLocaleString('ar')+' · '+(h.reset?'إعادة تعيين المشروع':esc(st?st.t:h.stage)+': '+h.score+'%')+'</li>'}).join('')+'</ul>':'')+
    (s.started&&pro()?'<button class="btn lib-reset" data-lib-reset="'+p.id+'">'+I('reset')+' إعادة المشروع إلى النسخة الأصلية</button>':'');
}
function bindDetail(id){rec(id).then(function(r){var b=document.querySelector('#libd');if(b)b.innerHTML=detailBody(LIB.byId[id],r)})}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-libp],[data-lib-start],[data-lib-reset],[data-lib-pro],[data-v-go]');if(!b)return;
  if(b.dataset.libp!=null)return go('libp',b.dataset.libp);
  if(b.dataset.libStart!=null)return start(b.dataset.libStart);
  if(b.dataset.libReset!=null)return reset(b.dataset.libReset);
  if(b.dataset.libPro!=null)return paywall();
  if(b.dataset.vGo)return go(b.dataset.vGo);
});

/* ---------- لوحة المهام داخل المحرر ---------- */
var G={id:null,stage:null,box:null,running:false,last:{}};
function guide(box,kind){
  G.box=box;
  var id=String(kind||'').replace(/^lib:/,''),p=LIB.byId[id];
  if(!p){box.innerHTML='<p class="wtip">هذا المشروع غير موجود في المكتبة.</p>';return}
  if(G.id!==id){G.id=id;G.stage=null;G.last={}}
  return rec(id).then(function(r){paintGuide(p,r||{res:{},hist:[],ticks:{}})});
}
function paintGuide(p,r){
  var box=G.box;if(!box)return;
  var s=stats(p,r);if(G.stage==null)G.stage=current(p,r);
  var st=p.stages[G.stage],x=(r.res||{})[st.id],ticks=(r.ticks||{})[st.id]||[],last=G.last[st.id]||(x&&x.tests)||null;
  var mark=function(i){if(!last)return '<i class="lg-t"></i>';var v=last[i];return v===true?'<i class="lg-t ok">✓</i>':'<i class="lg-t no">✕</i>'};
  box.innerHTML='<div class="xph"><span>'+esc(p.title)+'</span>'+(pro()?'':'<em class="xpro">PRO</em>')+'</div>'+
    '<div class="lg"><div class="lg-prog"><i style="width:'+s.pct+'%"></i></div><small>'+s.pass+' من '+s.total+' مراحل · الدرجة '+s.score+'%</small>'+
    '<div class="lg-steps">'+p.stages.map(function(q,i){var y=(r.res||{})[q.id];return '<button data-lg-st="'+i+'" class="'+(i===G.stage?'on ':'')+(y&&y.pass?'ok':'')+'">'+(y&&y.pass?'✓':i+1)+'</button>'}).join('')+'</div>'+
    '<h4>المرحلة '+(G.stage+1)+': '+esc(st.t)+'</h4><p>'+md(st.goal)+'</p>'+
    '<h5>الملفات</h5><div class="lg-files">'+st.files.map(function(f){return '<button data-lg-open="'+esc(f)+'" dir="ltr">'+esc(f)+'</button>'}).join('')+'</div>'+
    '<h5>المهام</h5><ul class="lg-tasks">'+st.tasks.map(function(t,i){return '<li><button data-lg-tick="'+i+'" class="'+(ticks.indexOf(i)>-1?'on':'')+'" aria-label="علّم المهمة"></button><span>'+md(t)+'</span></li>'}).join('')+'</ul>'+
    '<h5>معايير القبول</h5><ul class="lg-acc">'+st.accept.map(function(a){return '<li>'+md(a)+'</li>'}).join('')+'</ul>'+
    '<h5>الاختبارات</h5><ul class="lg-tests">'+st.tests.map(function(t,i){var m=last&&last[i]!==true&&last[i]!=null?'<small>'+md(String(last[i]))+'</small>':'';return '<li>'+mark(i)+'<span>'+md(t.t)+m+'</span></li>'}).join('')+'</ul>'+
    (x?'<p class="lg-res '+(x.pass?'ok':'')+'">'+(x.pass?'نجحت المرحلة':'آخر محاولة')+': '+x.score+'% · '+new Date(x.at).toLocaleString('ar')+'</p>':'')+
    '<button class="lg-run" data-lg-run'+(G.running?' disabled':'')+'>'+(G.running?'جارٍ الاختبار…':'تحقق من المرحلة')+'</button>'+
    '<div class="lg-nav"><button data-lg-st="'+Math.max(0,G.stage-1)+'"'+(G.stage?'':' disabled')+'>السابقة</button><button data-lg-open="README.md">README</button><button data-lg-st="'+Math.min(p.stages.length-1,G.stage+1)+'"'+(G.stage<p.stages.length-1?'':' disabled')+'>التالية</button></div>'+
    (s.done?'<p class="lg-res ok">'+I('trophy')+' أكملت المشروع كله. يُحتسب في شهادة برو.</p>':'')+
    '<p class="wtip">الاختبارات تشغّل صفحاتك فعلاً وتتحقق من النتيجة، فأي حل صحيح ينجح. علامات المهام لك أنت لتتبع عملك.</p></div>';
}
function onGuideClick(e){
  var b=e.target.closest('button');if(!b||!G.box||!G.box.contains(b))return;
  var p=LIB.byId[G.id];if(!p)return;
  if(b.dataset.lgSt!=null){G.stage=+b.dataset.lgSt;return rec(p.id).then(function(r){paintGuide(p,r||{})})}
  if(b.dataset.lgOpen!=null){var f=b.dataset.lgOpen;if(window.WS)WS.openFile(f).then(function(){var d=document.querySelector('#xdrawer');if(d)d.classList.remove('open')});return}
  if(b.dataset.lgTick!=null){var i=+b.dataset.lgTick,sid=p.stages[G.stage].id;return rec(p.id).then(function(r){r=r||{};r.ticks=r.ticks||{};var a=r.ticks[sid]||[];var k=a.indexOf(i);if(k>-1)a.splice(k,1);else a.push(i);r.ticks[sid]=a;return save(p.id,r).then(function(){paintGuide(p,r)})})}
  if(b.dataset.lgRun!=null){if(!pro())return paywall();return runStage(p,G.stage)}
}
document.addEventListener('click',onGuideClick);

/* ---------- التقييم ---------- */
// ملفات المشروع الحالية (مع ما لم يُحفظ بعد في المحرر)
function snapshot(){
  var W=WS.state,map=W.map,txt={},jobs=[];
  Object.keys(map).forEach(function(k){var f=map[k];if(f.type==='file'&&V().isText(k))jobs.push(WS.source().read(k).then(function(t){txt[k]=typeof t==='string'?t:''}))});
  return Promise.all(jobs).then(function(){return {map:map,txt:txt}});
}
function staticAPI(S){
  var docs={},P={
    files:Object.keys(S.map).filter(function(k){return S.map[k].type==='file'}),
    has:function(p){p=Preview.norm(p);return !!(S.map[p]&&S.map[p].type==='file')},
    text:function(p){return S.txt[Preview.norm(p)]},
    json:function(p){try{return JSON.parse(S.txt[Preview.norm(p)])}catch(e){return null}},
    doc:function(p){p=Preview.norm(p);if(S.txt[p]==null)return null;return docs[p]||(docs[p]=new DOMParser().parseFromString(S.txt[p],'text/html'))},
    // كل رابط محلي يشير إلى ملف موجود
    links:function(page){var d=P.doc(page);if(!d)return 'لم أجد '+page;var a=d.querySelectorAll('a[href]');
      for(var i=0;i<a.length;i++){var h=a[i].getAttribute('href');if(!Preview.LOCAL(h)||h.charAt(0)==='#')continue;var t=Preview.resolve(page,h);if(!t||/\/$/.test(h))t=(t?t+'/':'')+'index.html';if(!P.has(t))return page+': الرابط "'+h+'" يشير إلى ملف غير موجود ('+t+')'}},
    asset:function(page,src){if(!src)return 'مسار فارغ';if(!Preview.LOCAL(src))return;var t=Preview.resolve(page,src);if(!P.has(t))return page+': الملف "'+src+'" غير موجود ('+t+')'}
  };
  return P;
}
var HARNESS=String(function(){
  var D=document,W=window;
  var t={
    $:function(s){return D.querySelector(s)},
    $$:function(s){return [].slice.call(D.querySelectorAll(s))},
    el:function(x){return typeof x==='string'?D.querySelector(x):x},
    ok:function(c,m){if(!c)throw new Error(m||'لم يتحقق الشرط')},
    click:function(x){var e=t.el(x);t.ok(e,'لم أجد العنصر '+x);e.click()},
    input:function(x,v){var e=t.el(x);t.ok(e,'لم أجد الحقل '+x);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},
    key:function(x,k){var e=t.el(x)||D.activeElement||D.body;['keydown','keypress','keyup'].forEach(function(n){e.dispatchEvent(new KeyboardEvent(n,{key:k,code:k,bubbles:true,cancelable:true}))})},
    // حدث submit مباشر: يتخطى تحقق المتصفح (مثل type="email") ليختبر كود المتعلم نفسه، ويرجع true إن استدعى preventDefault
    submit:function(x){var f=t.el(x);t.ok(f,'لم أجد النموذج '+x);if(f.tagName!=='FORM')f=f.closest('form');t.ok(f,'لم أجد النموذج');var ev=new Event('submit',{bubbles:true,cancelable:true});f.dispatchEvent(ev);t.prevented=ev.defaultPrevented;return ev.defaultPrevented},
    wait:function(ms){return new Promise(function(r){setTimeout(r,ms)})},
    until:function(fn,ms,msg){var end=Date.now()+(ms||2000);return new Promise(function(ok,no){(function loop(){var v;try{v=fn()}catch(e){}if(v)return ok(v);if(Date.now()>end)return no(new Error(msg||'انتهى الوقت دون أن يتحقق الشرط'));setTimeout(loop,60)})()})},
    vis:function(x){var e=t.el(x);if(!e||!e.getClientRects().length)return false;var r=e.getBoundingClientRect();if(r.width<1||r.height<1)return false;
      if(r.right<=0||r.left>=innerWidth)return false;
      for(var a=e;a&&a.nodeType===1;a=a.parentElement){var cs=getComputedStyle(a);if(cs.visibility==='hidden'||cs.opacity==='0')return false;
        if(a!==e&&cs.overflow!=='visible'){var q=a.getBoundingClientRect();if(r.bottom<=q.top+1||r.top>=q.bottom-1||r.right<=q.left+1||r.left>=q.right-1)return false}}
      return true},
    css:function(x,p){var e=t.el(x);t.ok(e,'لم أجد '+x);return getComputedStyle(e).getPropertyValue(p)},
    txt:function(x){var e=t.el(x);return e?String(e.textContent||'').replace(/\s+/g,' ').trim():''},
    num:function(x){var s=t.txt(x).replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[,٬]/g,'');var m=/-?\d+(?:[.٫]\d+)?/.exec(s);return m?parseFloat(m[0].replace('٫','.')):NaN},
    data:function(p){var f=W.__wnFiles||{};t.ok(f[p]!=null,'لم أجد ملف البيانات '+p);return JSON.parse(f[p])},
    ls:W.localStorage,
    overflow:function(){return D.documentElement.scrollWidth>innerWidth+2},
    errors:function(){return (W.__wnErrs||[]).slice()}
  };
  W.__wnRunTest=function(d){
    var fn;try{fn=new Function('return ('+d.fn+')')();if(d.pre)new Function('return ('+d.pre+')')()(t)}catch(e){return done(false,'خطأ في الاختبار نفسه')}
    var to=setTimeout(function(){done(false,'انتهى وقت الاختبار (8 ثوانٍ)')},8000);
    Promise.resolve().then(function(){return fn(t)}).then(function(v){clearTimeout(to);done(typeof v==='string'?false:true,typeof v==='string'?v:null)},function(e){clearTimeout(to);done(false,e&&e.message||String(e))});
  };
  function ar(m){m=String(m||'');return /Cannot read|of null|of undefined|is not a function|is not defined|is null|is undefined/i.test(m)?'عنصر أو دالة مطلوبة غير موجودة بعد. أكمل مهام هذه المرحلة والمراحل السابقة ثم أعد التحقق':m}
  function done(ok,msg){msg=msg&&ar(msg);try{parent.postMessage({wnres:1,ok:ok,msg:msg,errs:(W.__wnErrs||[]).slice(0,3)},'*')}catch(e){}}
  W.addEventListener('load',function(){setTimeout(function(){parent.postMessage({wnready:1},'*')},450)});
});
HARNESS='(function(){'+HARNESS.slice(HARNESS.indexOf('{')+1,HARNESS.lastIndexOf('}'))+'})();';

function runOne(S,src,test,pre){
  if(test.st){var r;try{r=test.st(staticAPI(S))}catch(e){r='ملف أو عنصر مطلوب غير موجود بعد. أكمل مهام المرحلة ثم أعد التحقق'}return Promise.resolve(r?String(r):true)}
  return Preview.build(src,test.page||'index.html',{query:test.q||'',ls:test.ls?JSON.parse(JSON.stringify(test.ls)):{},harness:HARNESS}).then(function(b){
    return new Promise(function(ok){
      var f=document.createElement('iframe');
      f.setAttribute('sandbox','allow-scripts allow-forms');
      f.setAttribute('aria-hidden','true');f.tabIndex=-1;
      f.style.cssText='position:fixed;left:-12000px;top:0;border:0;width:'+(test.w||390)+'px;height:'+(test.h||760)+'px;visibility:hidden;pointer-events:none';
      var fin=false,errs=[];
      var end=function(v){if(fin)return;fin=true;clearTimeout(tm);removeEventListener('message',on);f.remove();ok(v)};
      var on=function(e){
        if(e.source!==f.contentWindow)return;var d=e.data||{};
        if(d.wn&&d.errs)errs=d.errs;
        if(d.wnready)f.contentWindow.postMessage({wntest:1,fn:String(test.run),pre:pre?String(pre):''},'*');
        if(d.wnres){var m=d.msg;var er=(d.errs&&d.errs.length?d.errs:errs);if(!d.ok&&er.length)m+=' · خطأ في الصفحة: '+er[0];end(d.ok?true:(m||'فشل'))}
      };
      addEventListener('message',on);
      var tm=setTimeout(function(){end('لم تكتمل الصفحة: ربما أُعيد تحميلها (نموذج أُرسل دون preventDefault) أو علقت في حلقة'+(errs.length?' · '+errs[0]:''))},12000);
      document.body.appendChild(f);
      f.srcdoc=b.doc;
    });
  });
}
function runStage(p,i){
  if(G.running||!window.WS||!WS.state.E)return;
  if(WS.state.kind!=='lib:'+p.id)return T('افتح نسخة هذا المشروع أولاً','bad');
  var st=p.stages[i];G.running=true;G.stage=i;
  WS.flush();
  return rec(p.id).then(function(r){paintGuide(p,r||{});return snapshot()}).then(function(S){
    var src=WS.source(),out=[];
    return st.tests.reduce(function(pr,t){return pr.then(function(){return runOne(S,src,t,p.helpers).then(function(v){out.push(v)})})},Promise.resolve()).then(function(){return out});
  }).then(function(out){
    var passed=out.filter(function(v){return v===true}).length,score=Math.round(passed/out.length*100),pass=passed===out.length;
    G.last[st.id]=out;
    return rec(p.id).then(function(r){
      r=r||{res:{},hist:[],ticks:{}};r.res=r.res||{};
      var prev=r.res[st.id];
      r.res[st.id]={score:score,pass:pass,at:Date.now(),tests:out,best:Math.max(score,prev&&prev.best||0)};
      r.hist=(r.hist||[]).concat([{at:Date.now(),stage:st.id,score:score}]).slice(-100);
      if(stats(p,r).done&&!r.done)r.done=Date.now();
      return save(p.id,r).then(function(){
        G.running=false;paintGuide(p,r);
        T(pass?'نجحت المرحلة: '+st.t:'نجح '+passed+' من '+out.length+'. راجع الملاحظات',pass?'good':'bad');
        if(window.Mascot&&pass)Mascot.event('pass',{});
      });
    });
  }).catch(function(e){G.running=false;T('تعذّر تشغيل الاختبارات: '+(e.message||e),'bad');rec(p.id).then(function(r){paintGuide(p,r||{})})});
}

/* ---------- للشهادة ---------- */
function completed(){return allRecs().then(function(rs){var out=[];LIB.list.forEach(function(p,i){var s=stats(p,rs[i]);if(s.done)out.push({id:p.id,title:p.title,score:s.score})});return out})}

LIB.view=view;LIB.bindView=bindView;LIB.detail=detail;LIB.bindDetail=bindDetail;LIB.start=start;LIB.reset=reset;
LIB.guide=guide;LIB.runStage=function(id,i){return runStage(LIB.byId[id],i)};LIB.rec=rec;LIB.stats=stats;LIB.completed=completed;LIB._runOne=runOne;LIB._staticAPI=staticAPI;
})();
