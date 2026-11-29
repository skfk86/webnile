/* ويب نايل — أدوات المحرر المتقدمة: تنسيق Prettier، لوحة الأوامر والفتح السريع، أوامر الأسطر، ومنتقي الألوان */
(function(){
'use strict';
const say=(m,c)=>{if(window.toast)window.toast(m,c||'')};
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ── التنسيق: يُحمَّل Prettier عند أول استعمال فقط، ويعمل دون إنترنت ── */
let loading=null;
function loadPrettier(){
  if(loading)return loading;
  loading=['standalone','html','postcss','babel','estree'].reduce((p,n)=>p.then(()=>new Promise((ok,no)=>{
    const s=document.createElement('script');s.src='vendor/prettier/'+n+'.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('load'))};document.head.appendChild(s);
  })),Promise.resolve()).catch(e=>{loading=null;throw e});
  return loading;
}
const PARSER={html:'html',css:'css',js:'babel',json:'json'};
let busy=false;
async function format(cm){
  const parser=PARSER[cm.lang];
  if(!parser)return say('لا يوجد منسّق لهذا النوع من الملفات','bad');
  if(busy)return;busy=true;
  const file=cm.current,src=cm.value,cursor=cm.view.state.selection.main.head;
  try{
    await loadPrettier();
    const r=await window.prettier.formatWithCursor(src,{parser,plugins:Object.values(window.prettierPlugins),cursorOffset:cursor,tabWidth:2,printWidth:80});
    // لا نكتب فوق ملف آخر ولا فوق ما كتبه المستخدم أثناء التنسيق
    if(cm.current!==file||cm.value!==src)return;
    const out=r.formatted;
    if(out===src)return say('الكود منسّق مسبقاً ✓','good');
    // نبدّل الجزء المتغيّر فقط، في خطوة تراجع واحدة
    let a=0;while(a<src.length&&a<out.length&&src[a]===out[a])a++;
    let b=0;while(b<src.length-a&&b<out.length-a&&src[src.length-1-b]===out[out.length-1-b])b++;
    cm.view.dispatch({changes:{from:a,to:src.length-b,insert:out.slice(a,out.length-b)},selection:{anchor:Math.max(0,Math.min(out.length,r.cursorOffset))},userEvent:'input.format',scrollIntoView:true});
    say('نُسّق الكود ✓','good');
  }catch(e){
    if(e.message==='load')return say('تعذّر تحميل المنسّق','bad');
    const l=e.loc&&e.loc.start;
    say(l?`لا يمكن التنسيق: خطأ في الصياغة عند السطر ${l.line}`:'لا يمكن التنسيق: راجع صياغة الكود','bad');
  }finally{busy=false}
}

/* ── أوامر الأسطر: عبر اختصارات CodeMirror نفسها ── */
function key(cm,k,code,keyCode,mods){
  const mac=/Mac|iPhone|iPad/.test(navigator.platform),m=Object.assign({},mods);
  if(m.mod){delete m.mod;m[mac?'metaKey':'ctrlKey']=true}
  cm.view.contentDOM.dispatchEvent(new KeyboardEvent('keydown',Object.assign({key:k,code,keyCode,which:keyCode,bubbles:true,cancelable:true},m)));
}
const LINE={
  comment:cm=>key(cm,'/','Slash',191,{mod:true}),
  dup:cm=>key(cm,'ArrowDown','ArrowDown',40,{altKey:true,shiftKey:true}),
  up:cm=>key(cm,'ArrowUp','ArrowUp',38,{altKey:true}),
  down:cm=>key(cm,'ArrowDown','ArrowDown',40,{altKey:true}),
  del:cm=>key(cm,'K','KeyK',75,{mod:true,shiftKey:true}),
};

/* ── لوحة الأوامر والفتح السريع ── */
function fuzzy(q,s){
  q=q.toLowerCase();s=s.toLowerCase();
  const at=s.indexOf(q);if(at>-1)return 1000-at;
  let i=0,score=0,last=-2;
  for(let j=0;j<s.length&&i<q.length;j++)if(s[j]===q[i]){score+=j===last+1?5:1;last=j;i++}
  return i===q.length?score:-1;
}
function palette(ctx){
  const {host,cm}=ctx;close();
  const tap=s=>{const b=host.querySelector(s);if(b)b.click()};
  const edit=fn=>()=>{ctx.show('c',1);fn(cm);cm.focus()};
  const cmds=[
    ['تنسيق الكود','format prettier',edit(()=>format(cm))],
    ['تعليق / إلغاء تعليق السطر','toggle comment',edit(LINE.comment)],
    ['تكرار السطر','duplicate line',edit(LINE.dup)],
    ['نقل السطر لأعلى','move line up',edit(LINE.up)],
    ['نقل السطر لأسفل','move line down',edit(LINE.down)],
    ['حذف السطر','delete line',edit(LINE.del)],
    ['تحديد التكرار التالي للكلمة','select next occurrence',edit(()=>cm.selectNext())],
    ['بحث واستبدال في الملف','find replace',()=>{ctx.show('c',1);cm.search()}],
    ['انتقل إلى سطر','go to line',()=>{ctx.show('c',1);cm.gotoLine()}],
    ['انتقل إلى التعريف','go to definition',()=>tap('[data-x=def]')],
    ['عرض الأخطاء','problems',()=>{ctx.show('c',1);cm.problems()}],
    ['التفاف الأسطر','word wrap',()=>tap('.etl [data-a=wrap]')],
    ['تكبير الخط','zoom in font',()=>tap('.etl [data-a="fs+"]')],
    ['تصغير الخط','zoom out font',()=>tap('.etl [data-a="fs-"]')],
    ['تشغيل المعاينة','run preview',()=>ctx.show('r')],
    ['فتح الكونسول','console',()=>ctx.show('o')],
  ];
  const paths=window.WS&&window.WS.state.E?(window.WS.state.items||[]).filter(f=>!f.dir&&f.type!=='dir').map(f=>f.path):cm.files;
  const box=document.createElement('div');box.className='wnpal';
  box.innerHTML='<div class="wnpal-card" role="dialog" aria-label="لوحة الأوامر"><input type="search" dir="auto" placeholder="اكتب أمراً أو اسم ملف…" autocapitalize="off" autocorrect="off" spellcheck="false"><div class="wnpal-list"></div></div>';
  document.body.appendChild(box);
  const input=box.querySelector('input'),list=box.querySelector('.wnpal-list');
  let shown=[];
  const paint=()=>{
    const q=input.value.trim();
    const all=[...paths.map(p=>({t:p,s:p,file:true,run:()=>{ctx.show('c',1);ctx.open(p)}})),...cmds.map(c=>({t:c[0],s:c[0]+' '+c[1],sub:c[1],run:c[2]}))];
    shown=q?all.map(x=>({x,n:fuzzy(q,x.s)})).filter(o=>o.n>=0).sort((a,b)=>b.n-a.n).map(o=>o.x):[...all.filter(x=>!x.file),...all.filter(x=>x.file)];
    list.innerHTML=shown.length?shown.map((x,i)=>`<button data-i="${i}" class="${x.file?'f':''}${i?'':' on'}"><span dir="auto">${escH(x.t)}</span><small dir="ltr">${x.file?'ملف':escH(x.sub)}</small></button>`).join(''):'<p>لا نتائج</p>';
  };
  const run=i=>{const x=shown[i];if(!x)return;close();x.run()};
  input.oninput=paint;
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();run(0)}else if(e.key==='Escape')close()};
  box.onclick=e=>{if(e.target===box)return close();const b=e.target.closest('[data-i]');if(b)run(+b.dataset.i)};
  paint();
}
function close(){document.querySelectorAll('.wnpal').forEach(x=>x.remove())}

/* ── منتقي الألوان: يظهر عندما يكون المؤشر على لون ست عشري ── */
function colorAt(text,col){
  const re=/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g;let m;
  while((m=re.exec(text)))if(col>=m.index&&col<=m.index+m[0].length)return {at:m.index,v:m[0]};
  return null;
}
function colorTool(host,cm){
  const wrap=document.createElement('label');wrap.className='wncolor';wrap.hidden=true;
  wrap.innerHTML='<i></i><span dir="ltr"></span><input type="color" aria-label="اختيار لون">';
  host.querySelector('#pc').appendChild(wrap);
  const input=wrap.querySelector('input'),dot=wrap.querySelector('i'),name=wrap.querySelector('span');
  let cur=null;
  function sync(){
    if(document.activeElement===input)return;
    const st=cm.view.state,h=st.selection.main.head,line=st.doc.lineAt(h),c=/^(html|css|js)$/.test(cm.lang)?colorAt(line.text,h-line.from):null;
    // #id في محدد CSS أو رابط ليس لوناً: يُشترط أن يسبقه : أو مسافة داخل قيمة
    if(!c||!/[:=,(]\s*["']?[^;{}]*$/.test(line.text.slice(0,c.at))){wrap.hidden=true;cur=null;return}
    let x=c.v.slice(1);if(x.length<6)x=x.split('').map(d=>d+d).join('');
    cur={file:cm.current,from:line.from+c.at,to:line.from+c.at+c.v.length,alpha:x.slice(6)};
    input.value='#'+x.slice(0,6).toLowerCase();dot.style.background=c.v;name.textContent=c.v;wrap.hidden=false;
  }
  input.addEventListener('input',()=>{
    if(!cur||cur.file!==cm.current)return;
    const v=input.value+cur.alpha;
    cm.view.dispatch({changes:{from:cur.from,to:cur.to,insert:v},selection:{anchor:cur.from+v.length},userEvent:'input.color'});
    cur.to=cur.from+v.length;dot.style.background=v;name.textContent=v;
  });
  input.addEventListener('blur',()=>setTimeout(sync,50));
  ['keyup','pointerup','input'].forEach(e=>cm.view.dom.addEventListener(e,()=>setTimeout(sync,30)));
  host.addEventListener('click',()=>setTimeout(sync,80));
}

/* ── تحريك المؤشر: الضغط المطوّل على سهم يكرّر الحركة، والسحب على صف الأدوات يعمل كلوحة لمس ── */
function cursorPad(host,cm){
  const row=host.querySelector('.xkeys');if(!row)return;
  const DIRS=['left','right','up','down'],SX=11,SY=20,START=10;
  let g=null,eat=false;
  const stop=()=>{if(g){clearTimeout(g.t);clearInterval(g.r)}row.classList.remove('pad')};
  const end=()=>{if(!g)return;const used=g.used;stop();g=null;if(used){eat=true;setTimeout(()=>{eat=false},350)}};
  row.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button>0)return;
    stop();eat=false;
    const b=e.target.closest('button'),dir=b&&DIRS.includes(b.dataset.c)?b.dataset.c:null;
    g={id:e.pointerId,x:e.clientX,y:e.clientY,ax:e.clientX,ay:e.clientY,drag:false,used:false};
    if(dir)g.t=setTimeout(()=>{g.used=true;cm[dir]();g.r=setInterval(()=>cm[dir](),65)},380);
  });
  row.addEventListener('pointermove',e=>{
    if(!g||e.pointerId!==g.id)return;
    if(!g.drag){
      if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<START)return;
      clearTimeout(g.t);clearInterval(g.r);g.drag=g.used=true;g.ax=e.clientX;g.ay=e.clientY;
      row.classList.add('pad');try{row.setPointerCapture(g.id)}catch(_){}
    }
    let nx=Math.trunc((e.clientX-g.ax)/SX),ny=Math.trunc((e.clientY-g.ay)/SY);
    g.ax+=nx*SX;g.ay+=ny*SY;
    for(;nx>0;nx--)cm.right();for(;nx<0;nx++)cm.left();
    for(;ny>0;ny--)cm.down();for(;ny<0;ny++)cm.up();
  });
  ['pointerup','pointercancel'].forEach(n=>row.addEventListener(n,end));
  addEventListener('blur',end);
  // النقرة التي تلي السحب أو التكرار لا تنفّذ زراً
  row.addEventListener('click',e=>{if(eat){eat=false;e.stopPropagation();e.preventDefault()}},true);
  row.addEventListener('contextmenu',e=>e.preventDefault());
  let seen=false;try{seen=localStorage.getItem('wn_pad_tip')==='1'}catch(e){}
  if(!seen)cm.view.dom.addEventListener('focusin',()=>{say('لتحريك المؤشر بدقة: اسحب إصبعك على صف الأسهم');try{localStorage.setItem('wn_pad_tip','1')}catch(e){}},{once:true});
}

function bind(ctx){
  cursorPad(ctx.host,ctx.cm);
  colorTool(ctx.host,ctx.cm);
  ctx.host.addEventListener('click',e=>{if(e.target.closest('[data-x=cmd]')){const d=ctx.host.querySelector('#xdrawer');if(d)d.classList.remove('open');palette(ctx)}});
  ctx.host.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='p'){e.preventDefault();palette(ctx)}
    else if(e.shiftKey&&e.altKey&&e.code==='KeyF'){e.preventDefault();format(ctx.cm)}
  },true);
}
window.WNPro={bind,format,close};
})();
