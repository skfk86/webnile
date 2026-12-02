/* ويب نايل: محرك معاينة المشاريع متعددة الملفات
   يبني من ملفات المشروع (في IndexedDB) صفحة واحدة مستقلة تُعرض في إطار معزول (sandbox بلا allow-same-origin):
   - ملفات CSS المرتبطة تُضمَّن مكانها، ومسارات url() فيها تتحول إلى data: من ملفات المشروع.
   - السكربتات المحلية تُضمَّن مكانها وبترتيبها كما في المتصفح.
   - fetch لملف محلي (JSON وغيره) يُجاب من ملفات المشروع بمسار نسبي للصفحة الحالية.
   - الصور التي يضيفها JavaScript لاحقاً (innerHTML أو src) تُحوَّل إلى ملفات المشروع.
   - الروابط بين صفحات المشروع تعمل: الإطار يطلب من التطبيق فتح الصفحة الأخرى (مع ?query).
   - localStorage معزول لكل مشروع، ويُحفظ إن طُلب ذلك.
   - أخطاء التشغيل وconsole تُرسل للتطبيق ليعرضها.
   لا يصل الكود إلى بيانات التطبيق: الإطار بلا أصل (origin) ولا يملك إلا ما نمرّره له. */
(function(){
'use strict';
var TEXT_FETCH=/\.(json|txt|csv|md|xml|svg|html?|css|js)$/i;
var IMG=/\.(png|jpe?g|gif|webp|svg|ico|avif|bmp)$/i;
var LOCAL=function(u){return !!u&&!/^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\{|\$)/i.test(String(u).trim())};
function norm(p){var out=[];String(p||'').replace(/\\/g,'/').split('/').forEach(function(s){if(!s||s==='.')return;if(s==='..')out.pop();else out.push(s)});return out.join('/')}
function dirname(p){var i=p.lastIndexOf('/');return i<0?'':p.slice(0,i)}
function resolve(base,u){u=String(u).trim();var clean=u.split(/[?#]/)[0];try{clean=decodeURI(clean)}catch(e){}return norm(clean.charAt(0)==='/'?clean:dirname(base)+'/'+clean)}
function query(u){var m=/\?([^#]*)/.exec(u||'');return m?'?'+m[1]:''}
function escJS(s){return JSON.stringify(s).replace(/<\/(script)/gi,'<\\/$1').replace(/<!--/g,'<\\!--').split(String.fromCharCode(8232)).join('\\u2028').split(String.fromCharCode(8233)).join('\\u2029')}
function guard(c){return String(c||'').replace(/<\/script/gi,'<\\/script').replace(/\b(while|for)\s*\(([^)]*)\)\s*\{/g,'$&__wng();')}

/* سكربت يُحقن أول الصفحة قبل أي كود للمتعلم */
function prelude(cfg){
  return '<script>(function(){var C='+escJS(cfg)+';\n'+PRELUDE+'\n})();<\/script>';
}
var PRELUDE=String(function(){
  var W=window,P=W.parent,L=[],E=[],sent=0,tm=null,cnt=0;
  W.__wng=function(){if(++cnt>300000){cnt=0;throw new Error('حلقة لا نهائية؟ توقف التنفيذ بعد عدد كبير من التكرارات')}};
  function str(v){try{if(typeof v==='string')return v;if(v instanceof Error)return v.name+': '+v.message;if(v===undefined||v===null||typeof v!=='object')return String(v);if(v.nodeType)return '<'+(v.tagName||'node').toLowerCase()+'>';return JSON.stringify(v)}catch(e){return String(v)}}
  function post(){tm=null;try{P.postMessage({wn:1,wnp:1,page:C.page,logs:L.slice(-200),err:E.length?E[E.length-1]:null,errs:E.slice(-20),t:[],html:document.body?document.body.innerHTML.slice(0,200000):''},'*')}catch(e){}}
  function later(){if(!tm)tm=setTimeout(post,sent?120:350)}
  W.__wnFlush=function(){sent=1;post()};
  W.__wnErrs=E;W.__wnFiles=C.files;
  var c=W.console;
  if(!C.sa){c.log=c.info=c.debug=function(){L.push([].map.call(arguments,str).join(' '));later()};
  c.warn=function(){L.push('⚠ '+[].map.call(arguments,str).join(' '));later()};
  c.error=function(){L.push('!'+[].map.call(arguments,str).join(' '));later()};
  W.addEventListener('error',function(e){if(e.target&&e.target!==W)return;var m=e.message||'خطأ';if(e.lineno)m+=' (سطر '+e.lineno+')';E.push(m);later()},true);
  W.addEventListener('unhandledrejection',function(e){var r=e.reason;E.push('Promise: '+(r&&r.message||str(r)));later()});
  W.addEventListener('load',function(){sent=1;later()});}
  /* localStorage معزول لكل مشروع */
  var m=C.ls||{},lt=null;
  function keep(){if(!C.persist)return;clearTimeout(lt);lt=setTimeout(function(){try{P.postMessage({wnls:1,data:m},'*')}catch(e){}},150)}
  var S={getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},setItem:function(k,v){m[String(k)]=String(v);keep()},removeItem:function(k){delete m[String(k)];keep()},clear:function(){m={};keep()},key:function(i){return Object.keys(m)[i]||null},get length(){return Object.keys(m).length}};
  if(!C.sa)try{Object.defineProperty(W,'localStorage',{value:S,configurable:true})}catch(e){}
  if(!C.sa)try{Object.defineProperty(W,'sessionStorage',{value:{getItem:function(){return null},setItem:function(){},removeItem:function(){},clear:function(){},key:function(){return null},length:0},configurable:true})}catch(e){}
  /* المسارات */
  function norm(p){var o=[];String(p||'').split('/').forEach(function(s){if(!s||s==='.')return;if(s==='..')o.pop();else o.push(s)});return o.join('/')}
  function local(u){return !!u&&!/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(String(u).trim())}
  function abs(u){u=String(u).trim().split(/[?#]/)[0];try{u=decodeURI(u)}catch(e){}var d=C.page.lastIndexOf('/')<0?'':C.page.slice(0,C.page.lastIndexOf('/'));return norm(u.charAt(0)==='/'?u:d+'/'+u)}
  W.__wnPath=abs;
  /* fetch لملفات المشروع */
  var of=W.fetch&&W.fetch.bind(W);
  W.fetch=function(u,o){
    var s=typeof u==='string'?u:u&&u.url;
    if(local(s)&&!(o&&o.method&&!/^get$/i.test(o.method))){
      var p=abs(s);
      if(Object.prototype.hasOwnProperty.call(C.files,p))return Promise.resolve(new Response(C.files[p],{status:200,headers:{'Content-Type':C.types[p]||'text/plain'}}));
      if(C.assets[p])return of(C.assets[p]);
      return Promise.resolve(new Response('Not found: '+p,{status:404,statusText:'Not Found'}));
    }
    return of?of(u,o):Promise.reject(new TypeError('fetch غير متاح'));
  };
  /* الصور التي يضيفها JavaScript */
  function fix(el){
    if(!el||el.nodeType!==1)return;
    ['src','poster'].forEach(function(a){var v=el.getAttribute&&el.getAttribute(a);if(v&&local(v)){var d=C.assets[abs(v)];if(d)setA.call(el,a,d)}});
    var st=el.getAttribute&&el.getAttribute('style');
    if(st&&/url\(/.test(st))setA.call(el,'style',st.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g,function(x,q,u){var d=local(u)&&C.assets[abs(u)];return d?'url("'+d+'")':x}));
  }
  var setA=Element.prototype.setAttribute;
  Element.prototype.setAttribute=function(n,v){if((n==='src'||n==='poster')&&local(v)){var d=C.assets[abs(v)];if(d)v=d}return setA.call(this,n,v)};
  ['HTMLImageElement','HTMLSourceElement','HTMLVideoElement','HTMLAudioElement'].forEach(function(k){
    var pr=W[k]&&W[k].prototype,ds=pr&&Object.getOwnPropertyDescriptor(pr,'src');if(!ds||!ds.set)return;
    Object.defineProperty(pr,'src',{configurable:true,enumerable:ds.enumerable,get:ds.get,set:function(v){if(local(v)){var d=C.assets[abs(v)];if(d)v=d}ds.set.call(this,v)}});
  });
  new MutationObserver(function(ms){ms.forEach(function(r){
    if(r.type==='attributes')return fix(r.target);
    [].forEach.call(r.addedNodes,function(n){if(n.nodeType!==1)return;fix(n);if(n.querySelectorAll)[].forEach.call(n.querySelectorAll('[src],[poster],[style*="url("]'),fix)});
  })}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','poster','style']});
  /* ?query للصفحة: URLSearchParams(location.search) يعطي قيمة الرابط الذي فُتحت به الصفحة */
  var Q=C.query||'',US=W.URLSearchParams;
  if(Q){var F=function(i){if(i===undefined||i===''||i===W.location.search)i=Q;return new US(i)};F.prototype=US.prototype;W.URLSearchParams=F}
  W.__wnQuery=Q;
  /* التنقل بين صفحات المشروع */
  if(!C.sa)document.addEventListener('click',function(e){
    if(e.defaultPrevented)return;
    var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
    var h=a.getAttribute('href');if(!local(h)||h.charAt(0)==='#')return;
    var p=abs(h);
    if(/\.html?$/i.test(p)||p===''||/\/$/.test(h)){e.preventDefault();if(!/\.html?$/i.test(p))p=(p?p+'/':'')+'index.html';var q=/\?([^#]*)/.exec(h);try{P.postMessage({wnnav:1,page:p,query:q?'?'+q[1]:'',hash:(h.split('#')[1]||'')},'*')}catch(x){}}
  });
  /* الاختبارات: تستمع لرسالة التشغيل من التطبيق */
  W.addEventListener('message',function(e){var d=e.data;if(!d||!d.wntest||e.source!==P)return;if(W.__wnRunTest)W.__wnRunTest(d)});
});
PRELUDE=PRELUDE.slice(PRELUDE.indexOf('{')+1,PRELUDE.lastIndexOf('}'));

/* بناء الصفحة
   src: {map:{path:{type,size,mtime}}, read(path)->Promise<string|Blob|null>, dataURL(path)->Promise<string|null>}
   opts: {query, ls, persist, standalone(ملف واحد يُصدَّر خارج التطبيق), harness(نص سكربت إضافي في آخر الصفحة)} */
function build(src,entry,opts){
  opts=opts||{};
  entry=norm(entry);
  var map=src.map||{};
  if(!map[entry])return Promise.resolve({entry:entry,doc:'<!doctype html><meta charset="utf-8"><body dir="rtl" style="font-family:sans-serif;padding:16px;color:#888">لا توجد صفحة '+entry.replace(/</g,'&lt;')+' في المشروع.</body>'});
  var text=function(p){return src.read(p).then(function(t){return t==null?null:typeof t==='string'?t:(t.text?t.text():String(t))})};
  // ملفات نصية صغيرة متاحة لـ fetch، وكل الصور كـ data:
  var files={},types={},assets={},jobs=[],total=0;
  Object.keys(map).forEach(function(p){
    var f=map[p];if(!f||f.type!=='file')return;
    if(IMG.test(p)&&(f.size||0)<2e6&&total<12e6){total+=f.size||0;jobs.push(src.dataURL(p).then(function(d){if(d)assets[p]=d}))}
    if(TEXT_FETCH.test(p)&&!/\.(html?|css|js)$/i.test(p)&&(f.size||0)<1e6)jobs.push(text(p).then(function(t){if(t!=null){files[p]=t;types[p]=/\.json$/i.test(p)?'application/json':/\.svg$/i.test(p)?'image/svg+xml':'text/plain'}}));
  });
  var inl=function(t,base){return t.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g,function(m,q,u){var d=LOCAL(u)&&assets[resolve(base,u)];return d?'url("'+d+'")':m})};
  return Promise.all(jobs).then(function(){return text(entry)}).then(function(html){
    html=html||'';
    var parts=[];
    // CSS المرتبط
    html=html.replace(/<link\b[^>]*>/gi,function(tag){
      if(!/\brel\s*=\s*["']?stylesheet/i.test(tag))return tag.replace(/\bhref\s*=\s*(["'])([^"']+)\1/i,function(m,q,u){var d=LOCAL(u)&&assets[resolve(entry,u)];return d?'href='+q+d+q:m});
      var h=/\bhref\s*=\s*["']([^"']+)["']/i.exec(tag);if(!h||!LOCAL(h[1]))return tag;
      var p=resolve(entry,h[1]),id='\u0000wn'+parts.length+'\u0000';
      parts.push(map[p]?text(p).then(function(c){return [id,'<style data-file="'+p+'">\n'+inl(c||'',p).replace(/<\/style/gi,'<\\/style')+'\n</style>']}):Promise.resolve([id,'<script>console.error('+escJS('لم يوجد ملف CSS: '+p)+')<\/script>']));
      return id;
    });
    // السكربتات المحلية مكانها
    html=html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,function(m,attrs,body){
      if(/\btype\s*=\s*["']?(?!text\/javascript|application\/javascript|module)[^"'\s>]+/i.test(attrs))return m;
      var s=/\bsrc\s*=\s*["']([^"']+)["']/i.exec(attrs),id='\u0000wn'+parts.length+'\u0000';
      var a2=attrs.replace(/\s(src|defer|async)\b(\s*=\s*["'][^"']*["'])?/gi,'');
      if(s){
        if(!LOCAL(s[1]))return m;
        var p=resolve(entry,s[1]);
        parts.push(map[p]?text(p).then(function(c){return [id,'<script'+a2+' data-file="'+p+'">'+guard(c)+'\n<\/script>']}):Promise.resolve([id,'<script>console.error('+escJS('لم يوجد ملف JavaScript: '+p)+')<\/script>']));
      }else parts.push(Promise.resolve([id,'<script'+a2+'>'+guard(body)+'\n<\/script>']));
      return id;
    });
    return Promise.all(parts).then(function(ps){
      ps.forEach(function(x){html=html.split(x[0]).join(x[1])});
      // الصور والأيقونات في HTML
      html=html.replace(/\b(src|poster)(\s*=\s*)(["'])([^"']+)\3/gi,function(m,a,eq,q,u){var d=LOCAL(u)&&assets[resolve(entry,u)];return d?a+eq+q+d+q:m});
      html=html.replace(/(<[^>]+\sstyle\s*=\s*")([^"]*url\([^"]*)"/gi,function(m,a,s){return a+inl(s,entry)+'"'});
      var pre=prelude({sa:!!opts.standalone,page:entry,query:opts.query||'',ls:opts.ls||{},persist:!!opts.persist,files:files,types:types,assets:assets});
      // المقدمة أول الصفحة (بعد <head> أو doctype)، والسكربت الإضافي في آخرها
      if(/<head\b[^>]*>/i.test(html))html=html.replace(/<head\b[^>]*>/i,function(h){return h+'\n<meta charset="utf-8">'+pre});
      else if(/^\s*<!doctype[^>]*>/i.test(html))html=html.replace(/^\s*<!doctype[^>]*>/i,function(d){return d+'\n<meta charset="utf-8">'+pre});
      else html='<!DOCTYPE html>\n<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+pre+'\n'+html;
      if(opts.harness){var hs='<script>'+opts.harness+'\n<\/script>';html=/<\/body>/i.test(html)?html.replace(/<\/body>(?![\s\S]*<\/body>)/i,function(){return hs+'</body>'}):html+hs}
      return {entry:entry,doc:html,assets:assets,files:files};
    });
  });
}

window.Preview={build:build,resolve:resolve,norm:norm,query:query,LOCAL:LOCAL};
})();
