/* ويب نايل — «الاستوديو»: هوية المحرر الاحترافي
   - عرض مقسوم: المعاينة الحية فوق الكود، مع مقبض لتغيير الحجم
   - شريط المسار: المشروع ← المجلد ← الملف
   - ثلاثة ثيمات للمحرر: النيل، منتصف الليل، البردي (فاتح) */
(function(){
'use strict';
const THEMES=[
  {id:'nile',name:'النيل',desc:'داكن، فيروزي وذهبي',c:['#0F1620','#2EE6D0','#F2C14E','#FF7B8A']},
  {id:'midnight',name:'منتصف الليل',desc:'أسود بتباين عالٍ',c:['#000000','#7DD3FC','#F472B6','#A3E635']},
  {id:'papyrus',name:'البردي',desc:'فاتح للقراءة نهاراً',c:['#FBF7EE','#0F766E','#C2410C','#7C3AED']},
];
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem(k,String(v))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function bind(o){
  const host=o.host,cm=o.cm,q=s=>host.querySelector(s);
  if(!host.classList.contains('xide'))return;

  /* ── الثيم ── */
  const applyTheme=id=>{
    if(!THEMES.some(t=>t.id===id))id='nile';
    host.dataset.theme=id;set('wn_ide_theme',id);
    host.querySelectorAll('[data-theme-pick]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themePick===id)));
  };
  const tbox=q('#xthemes');
  if(tbox){
    tbox.innerHTML=THEMES.map(t=>`<button class="xth" data-theme-pick="${t.id}" aria-pressed="false"><span class="xth-sw" style="background:${t.c[0]}">${t.c.slice(1).map(c=>`<i style="background:${c}"></i>`).join('')}</span><span class="xth-t"><b>${t.name}</b><small>${t.desc}</small></span><i class="xth-ck" aria-hidden="true"></i></button>`).join('');
    tbox.addEventListener('click',e=>{const b=e.target.closest('[data-theme-pick]');if(b)applyTheme(b.dataset.themePick)});
  }
  applyTheme(get('wn_ide_theme','nile'));

  /* ── شريط المسار ── */
  const crumbs=document.createElement('div');
  crumbs.className='xcrumb';crumbs.setAttribute('dir','ltr');
  const tabs=q('#pc .etabs');if(tabs)tabs.after(crumbs);
  const paint=()=>{
    const ws=window.WS&&WS.state&&WS.state.E?WS.state:null;
    const path=String(cm.current||'').split('/').filter(Boolean);
    const proj=ws?ws.name:'مشروعي';
    crumbs.innerHTML=`<span class="xc-p">${esc(proj)}</span>`+path.map((p,i)=>`<i>›</i><span class="${i===path.length-1?'xc-f':''}">${esc(p)}</span>`).join('');
  };
  paint();
  const ft=q('#ftabs');
  if(ft)new MutationObserver(()=>setTimeout(paint)).observe(ft,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});

  /* ── العرض المقسوم ── */
  const pc=q('#pc'),pr=q('#pr');
  if(!pc||!pr)return;
  const handle=document.createElement('div');
  handle.className='xsplit-h';handle.setAttribute('role','separator');handle.setAttribute('aria-label','اسحب لتغيير حجم المعاينة');
  handle.innerHTML='<i></i>';
  pr.after(handle);
  const btn=q('[data-x=split]');
  let ratio=Math.max(.2,Math.min(.75,+get('wn_ide_split_r',.4)||.4));
  const setRatio=r=>{ratio=Math.max(.2,Math.min(.75,r));host.style.setProperty('--split',ratio)};
  setRatio(ratio);
  const split=on=>{
    host.classList.toggle('xsplit',on);set('wn_ide_split',on?1:0);
    if(btn){btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',String(on))}
    if(on){if(host.dataset.v!=='c')o.show('c',1);o.run()}
    setTimeout(()=>cm.measure&&cm.measure(),60);
  };
  if(btn)btn.addEventListener('click',()=>split(!host.classList.contains('xsplit')));
  // سحب المقبض: يحسب النسبة من أعلى المعاينة إلى موضع الإصبع
  let drag=null;
  handle.addEventListener('pointerdown',e=>{e.preventDefault();const r=pr.getBoundingClientRect(),c=pc.getBoundingClientRect();drag={top:r.top,h:c.bottom-r.top};handle.setPointerCapture(e.pointerId);host.classList.add('xdrag')});
  handle.addEventListener('pointermove',e=>{if(drag)setRatio((e.clientY-drag.top)/drag.h)});
  const end=()=>{if(!drag)return;drag=null;host.classList.remove('xdrag');set('wn_ide_split_r',ratio.toFixed(3));cm.measure&&cm.measure()};
  handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
  if(get('wn_ide_split','0')==='1')split(true);
}
window.Studio={bind,THEMES};
})();
