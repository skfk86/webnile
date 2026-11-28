/* ───── نيلو: الشخصية المشجعة في ويب نايل ─────
   وحدة مستقلة. التطبيق يكلّمها فقط عبر:
     Mascot.event(name, data)   // view | pass | fail | error
     Mascot.say(text, {mood, anim, ms})
   المزاج: happy | cheer | sad | think | wink | sleep
   الحركة: jump | shake | wave | nod
*/
(function(){
'use strict';
const KEY='webnile_mascot';
let P={quiet:false,hidden:false,seen:{}};
try{Object.assign(P,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
if(P.sfx===undefined)P.sfx=P.voice!==false;delete P.voice;
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const appState=()=>{try{return JSON.parse(localStorage.getItem('webnile2')||'{}')}catch(e){return{}}};
const RM=matchMedia('(prefers-reduced-motion: reduce)');

/* ── العبارات ── */
const L={
  morning:['صباح الخير! جاهز نتعلم شيئاً جديداً؟ ☀️','صباح النشاط! درس واحد اليوم يصنع الفرق.'],
  evening:['مساء الإبداع! لنكتب بعض الكود معاً 🌙','مساء الخير! خمس دقائق تعلّم أفضل من لا شيء.'],
  first:['أهلاً! أنا نيلو 💧 رفيقك في رحلة تعلّم الويب. لنبدأ أول درس معاً!'],
  streak:n=>[`🔥 سلسلتك ${n} أيام! لا تقطعها اليوم.`,`${n} أيام متتالية 🔥 أنت تبني عادة المبرمجين!`],
  missed:['اشتقت لك! 👋 لنكمل من حيث توقفنا.','عودة موفقة! السلسلة تبدأ من جديد اليوم 💪'],
  lesson:['اقرأ الشرح بهدوء ثم جرّب بنفسك، أنا معك!','جرّب تعديل الأمثلة، هكذا تفهم أعمق 🔍','اكتب الكود بيدك بدل النسخ، يثبت في ذهنك أسرع ✍️'],
  project:['مشروع! هنا تظهر مهارتك الحقيقية 🚀 أنجزه بنداً بنداً.','وقت التطبيق العملي! لا تستعجل، تحقّق بعد كل خطوة.'],
  pass:['رائع! كودك يعمل تماماً 👏','أحسنت! أنت مبرمج حقيقي ✨','ممتاز! خطوة جديدة نحو الاحتراف 🚀','يا سلام! حللتها بنفسك 💪','هذا هو! استمر بهذا المستوى 🌟'],
  again:['حلّ متقن مرة أخرى! 👌','المراجعة تثبّت المعلومة، أحسنت!'],
  unit:t=>[`🎉 أنهيت وحدة «${t}» كاملة! أنا فخور بك.`],
  grad:['🎓 مبروك التخرج! لقد صرت مطوّر ويب. اكتب اسمك على شهادتك!'],
  streakUp:n=>[`🔥 ${n} أيام متتالية! استمر وستندهش من تقدمك.`],
  fail:['قريب جداً! راجع البنود الحمراء 👀','لا بأس، الأخطاء جزء من التعلم.','كل مبرمج يخطئ، المهم أن تحاول مرة أخرى 💪','ركّز على أول بند أحمر فقط، ثم تحقّق.'],
  failMany:['لا تستسلم! اقرأ «الخطأ الشائع» في الخلاصة، غالباً هو السبب 💡','خذ نفساً عميقاً 😌 ثم قارن كودك بالمثال في الشرح سطراً بسطر.','جرّب إعادة الكود للبداية وابدأ بخطوة واحدة صغيرة.'],
  error:['في الكود خطأ صغير. رسالة الخطأ تدلّك على مكانه 🔍','انتبه للأقواس وعلامات الاقتباس، غالباً المشكلة هناك.'],
  idle:['هل علقت؟ ابدأ بأول بند في قائمة التحقق 🙂','لا تخف من التجربة، يمكنك إعادة الكود للبداية دائماً.','جرّب سطراً واحداً فقط ثم اضغط تحقّق.'],
  play:['هنا ملعبك! جرّب أي فكرة تخطر لك 🎨','لا توجد أخطاء هنا، فقط تجارب! 🧪'],
  me:['كل نقطة تجمعها تقرّبك من شهادتك 🎓','تقدّمك رائع، لنكمل!'],
  tap:['أنا نيلو 💧 قطرة من النيل تحب البرمجة!','التكرار يصنع المبرمج. درس كل يوم!','هل تعلم؟ أول صفحة ويب نُشرت عام 1991 🌍','استمتع بالرحلة، كل خبير كان مبتدئاً يوماً ما.',
    'HTML هي هيكل الصفحة، وCSS مظهرها، وJavaScript حركتها 🧩',
    'سمِّ ملفاتك بأسماء واضحة، ستشكر نفسك لاحقاً 📁',
    'حين تعلق، اقرأ كودك بصوت عالٍ… كثيراً ما تكتشف الخطأ بنفسك 🗣️',
    'استراحة قصيرة قد تحل مشكلة استعصت عليك ساعة ☕','اضغط عليّ مطوّلاً إن أردتني أن أختفي 🫥'],
  jokes:['لماذا ترك المبرمج وظيفته؟ لأنه لم يحصل على مصفوفة رواتب! 😄',
    'قلت لوسم div: أغلق وراءك. قال: نسيت… ومن يومها والصفحة كلها داخله! 😂',
    'أنا قطرة ماء، وأخاف من شيء واحد: تسرّب الذاكرة! 💧',
    'سألوا CSS: لماذا لا تتوسطين؟ قالت: جرّبوا flexbox قبل أن تلوموني 😅',
    'المبرمج لا يقول «لا أعرف»، يقول «يعمل على جهازي» 💻',
    'علامة اقتباس واحدة ناقصة… وساعة كاملة من البحث. تعارفتما من قبل؟ 👀',
    'لماذا يحب المبرمج الوضع الداكن؟ لأن النور يجذب الحشرات البرمجية! 🐛',
    'كتبت console.log مئة مرة لأفهم الخطأ. الخطأ فهمني قبل أن أفهمه 😆',
    'صديقي JavaScript يقول إن "2" + 2 تساوي 22. لا تجادله، هو مقتنع! 🤷',
    'نيل وكود في مكان واحد؟ طبيعي أن تكون أفكارك جارية! 🌊'],
  bye:['إلى اللقاء! 👋'],
  tickle:['ههه! توقف، أنت تدغدغني! 😂','هيهي! رشّة ماء قادمة إليك 💦','ههههه، حسناً حسناً، استسلمت! 🤣'],
  woke:['هاه؟! كنت أغفو قليلاً… أنا معك! 👀','صحيت! كنت أحلم بكود بلا أخطاء 😴'],
  back:['رجعت إليك! اشتقت للكود 🎉'],
  menu:['بماذا أساعدك؟ 🙂','أنا هنا! اختر ما تريد 👇'],
  soundOn:['رجعت المؤثرات! 🎵'],
  soundOff:['حسناً، بهدوء تام 🤫']
};

/* ── الرسم (SVG متجه بالكامل) ── */
const EYE=(x,s)=>`<g class="n-eye n-eye-${s}">
<ellipse cx="${x}" cy="85" rx="13" ry="15" fill="#05535C" fill-opacity=".22"/><ellipse cx="${x}" cy="84" rx="11.5" ry="13.5" fill="url(#nsclera)"/>
<ellipse cx="${x}" cy="84" rx="11.5" ry="13.5" fill="none" stroke="#0A5F68" stroke-opacity=".35" stroke-width="1.2"/>
<g clip-path="url(#nclip-${s})">
<g class="n-look"><circle cx="${x+1}" cy="86" r="7.6" fill="url(#niris)"/><circle cx="${x+1}" cy="86" r="6" fill="none" stroke="#9FF0E4" stroke-opacity=".5" stroke-width="1.1" stroke-dasharray="1.2 1.5"/><circle class="n-pupil" cx="${x+1}" cy="86" r="4.2" fill="#06161D"/><circle cx="${x+3.6}" cy="82.6" r="2.4" fill="#fff"/><circle cx="${x-1.6}" cy="89.2" r="1.1" fill="#fff" fill-opacity=".85"/></g>
<rect class="n-lid" x="${x-13}" y="70" width="26" height="28" fill="url(#nlid)"/>
</g></g>
<path class="n-lash" d="M${x-11.5} 79q11.5-13 23 0" fill="none" stroke="#073F47" stroke-width="2.4" stroke-linecap="round"/>
<path class="n-closed" d="M${x-10} 86q10 8 20 0" fill="none" stroke="#06343C" stroke-width="3.2" stroke-linecap="round"/>
<path class="n-hap n-hap-${s}" d="M${x-10} 88q10-12 20 0" fill="none" stroke="#06161D" stroke-width="3.6" stroke-linecap="round"/>`;
const SVG=`<svg viewBox="0 0 120 150" aria-hidden="true"><defs>
<radialGradient id="nbody" cx=".38" cy=".42" r=".75"><stop offset="0" stop-color="#5BE6D4"/><stop offset=".45" stop-color="#17BFAE"/><stop offset=".85" stop-color="#0C8C93"/><stop offset="1" stop-color="#0A6F78"/></radialGradient>
<linearGradient id="nlid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22C9B6"/><stop offset="1" stop-color="#16B3A5"/></linearGradient>
<radialGradient id="niris" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#3B8FA0"/><stop offset="1" stop-color="#0B3D4A"/></radialGradient>
<linearGradient id="nlimb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14A79E"/><stop offset="1" stop-color="#0B7E86"/></linearGradient>
<radialGradient id="ndeep" cx=".48" cy=".58" r=".6"><stop offset=".72" stop-color="#033F4A" stop-opacity="0"/><stop offset="1" stop-color="#033F4A" stop-opacity=".5"/></radialGradient>
<radialGradient id="nglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#D6FFF6" stop-opacity=".75"/><stop offset="1" stop-color="#D6FFF6" stop-opacity="0"/></radialGradient>
<linearGradient id="nrim" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset=".55" stop-color="#C9FFF5" stop-opacity=".1"/><stop offset="1" stop-color="#C9FFF5" stop-opacity=".85"/></linearGradient>
<linearGradient id="ngloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient>
<linearGradient id="nsclera" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B7D9D8"/><stop offset=".38" stop-color="#fff"/></linearGradient>
<radialGradient id="ncheek" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF7FA6" stop-opacity=".85"/><stop offset="1" stop-color="#FF7FA6" stop-opacity="0"/></radialGradient>
<radialGradient id="nfloor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#0B1F2A" stop-opacity=".42"/><stop offset="1" stop-color="#0B1F2A" stop-opacity="0"/></radialGradient>
<clipPath id="nclip-body"><path d="M60 5C55 18 16 56 16 91a44 44 0 0 0 88 0C104 56 65 18 60 5Z"/></clipPath>
<clipPath id="nclip-l"><ellipse cx="44" cy="84" rx="11.5" ry="13.5"/></clipPath>
<clipPath id="nclip-r"><ellipse cx="76" cy="84" rx="11.5" ry="13.5"/></clipPath>
</defs>
<ellipse class="n-shadow" cx="60" cy="145.5" rx="40" ry="6.5" fill="url(#nfloor)"/>
<g class="n-rig">
<ellipse cx="46" cy="139" rx="10.5" ry="5" fill="#0A6A73"/><ellipse cx="74" cy="139" rx="10.5" ry="5" fill="#0A6A73"/>
<g class="n-body">
<path d="M60 5C55 18 16 56 16 91a44 44 0 0 0 88 0C104 56 65 18 60 5Z" fill="url(#nbody)"/>
<path d="M60 5C55 18 16 56 16 91a44 44 0 0 0 88 0C104 56 65 18 60 5Z" fill="none" stroke="#08606A" stroke-opacity=".35" stroke-width="1.6"/>
<g clip-path="url(#nclip-body)">
<ellipse class="n-caustic" cx="68" cy="124" rx="30" ry="13" fill="url(#nglow)"/>
<g class="n-bubbles" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".55" stroke-width=".7"><circle cx="35" cy="122" r="2.8"/><circle cx="87" cy="116" r="2"/><circle cx="74" cy="130" r="1.4"/></g>
</g>
<path d="M60 5C55 18 16 56 16 91a44 44 0 0 0 88 0C104 56 65 18 60 5Z" fill="url(#ndeep)"/>
<path d="M99 99a39 39 0 0 1-48 31" fill="none" stroke="url(#nrim)" stroke-width="3.2" stroke-linecap="round"/>
<path d="M54 24C45 38 29 56 25 76c-1 6 4 7 6 2 4-18 17-35 24-50 2-5 1-8-1-4Z" fill="url(#ngloss)" opacity=".8"/>
<ellipse cx="27" cy="88" rx="2.4" ry="3.6" fill="#fff" fill-opacity=".65" transform="rotate(12 27 88)"/>
<path d="M85 62q7 11 8 22" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.4" stroke-linecap="round"/>
<g class="n-face"><g class="n-par">
<path class="n-brow n-brow-l" d="M35 64q9-5 18-1" fill="none" stroke="#06161D" stroke-width="3.4" stroke-linecap="round"/>
<path class="n-brow n-brow-r" d="M67 63q9-4 18 1" fill="none" stroke="#06161D" stroke-width="3.4" stroke-linecap="round"/>
${EYE(44,'l')}${EYE(76,'r')}
<ellipse class="n-cheek" cx="31" cy="104" rx="10" ry="6.4" fill="url(#ncheek)"/><ellipse class="n-cheek" cx="89" cy="104" rx="10" ry="6.4" fill="url(#ncheek)"/>
<g class="n-mouth">
<path data-m="smile" d="M49 106q11 13 22 0q-11 5-22 0Z" fill="#06161D" stroke="#06161D" stroke-width="2" stroke-linejoin="round"/>
<g data-m="a"><path d="M48 105q12-2 24 0q-1 17-12 17t-12-17Z" fill="#3A0D16"/><path d="M51 105.6q9-1.2 18 0l-.8 3.2q-8.2 1-16.4 0Z" fill="#fff"/><ellipse cx="60" cy="118" rx="6.5" ry="3.6" fill="#FF6F86"/></g>
<g data-m="e"><path d="M50 106q10-2 20 0q-2 9-10 9t-10-9Z" fill="#3A0D16"/><ellipse cx="60" cy="112.6" rx="5" ry="2.4" fill="#FF6F86"/></g>
<g data-m="o"><ellipse cx="60" cy="111" rx="6" ry="7.4" fill="#3A0D16"/><ellipse cx="60" cy="115" rx="3.8" ry="2.4" fill="#FF6F86"/></g>
<ellipse data-m="s" cx="60" cy="109" rx="6.5" ry="3.6" fill="#3A0D16"/>
<g data-m="cheer"><path d="M45 103h30q-1 21-15 21t-15-21Z" fill="#3A0D16"/><path d="M48 103.5h24l-1 4.2q-11 1.4-22 0Z" fill="#fff"/><ellipse cx="60" cy="119" rx="8" ry="4.4" fill="#FF6F86"/></g>
<path data-m="sad" d="M50 115q10-9 20 0" fill="none" stroke="#06161D" stroke-width="3.4" stroke-linecap="round"/>
<path data-m="think" d="M52 112q7 2 15-3" fill="none" stroke="#06161D" stroke-width="3.4" stroke-linecap="round"/>
</g>
</g></g>
</g>
<g class="n-arm-l"><path d="M22 100q-9 6-12 18" fill="none" stroke="url(#nlimb)" stroke-width="7" stroke-linecap="round"/><circle cx="10" cy="119" r="6.6" fill="#13A99F"/><circle cx="8.4" cy="117" r="2.2" fill="#fff" fill-opacity=".35"/></g>
<g class="n-arm-r"><path d="M98 100q9 6 12 18" fill="none" stroke="url(#nlimb)" stroke-width="7" stroke-linecap="round"/><circle cx="110" cy="119" r="6.6" fill="#13A99F"/><circle cx="108.4" cy="117" r="2.2" fill="#fff" fill-opacity=".35"/></g>
</g>
<g class="n-fx">
<g class="fx-star" fill="#F5B83D"><path d="M8 40l2.6 6 6 2.6-6 2.6-2.6 6-2.6-6-6-2.6 6-2.6z"/><path d="M108 26l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z"/><path d="M100 56l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z"/><path d="M20 16l1.6 3.6 3.6 1.6-3.6 1.6-1.6 3.6-1.6-3.6-3.6-1.6 3.6-1.6z"/></g>
<g class="fx-tear"><path d="M33 98q-3.5 5-3.5 7.5a3.5 3.5 0 0 0 7 0q0-2.5-3.5-7.5Z" fill="#9EE8FF" stroke="#4FB6D6" stroke-width=".8"/></g>
<g class="fx-sweat"><path d="M95 58q-3 4.5-3 6.6a3 3 0 0 0 6 0q0-2.1-3-6.6Z" fill="#BDEFFF" stroke="#4FB6D6" stroke-width=".8"/></g>
<g class="fx-zzz" fill="#3E8E98" font-family="system-ui" font-weight="900"><text x="92" y="52" font-size="12">z</text><text x="102" y="38" font-size="15">z</text><text x="108" y="20" font-size="18">Z</text></g>
<g class="fx-dots" fill="#5E7480"><circle cx="96" cy="40" r="3"/><circle cx="105" cy="30" r="3.8"/><circle cx="114" cy="18" r="4.6"/></g>
</g>
</svg>`;

const REST={happy:'smile',cheer:'cheer',sad:'sad',think:'think',wink:'smile',sleep:'s'};
const EYES={cheer:'h',wink:'w'};

const root=document.createElement('div');
root.className='nilo peek';
root.innerHTML=`<button class="nilo-btn" aria-label="نيلو، رفيقك في التعلم">${SVG}</button><div class="nilo-bub"><button class="nilo-x" aria-label="إغلاق">×</button><b class="nilo-name">نيلو</b><span class="nilo-t" aria-hidden="true"></span><span class="nilo-sr" role="status" aria-live="polite"></span><div class="nilo-acts"></div><span class="nilo-more" aria-hidden="true">المس النص لأكمل ‹</span></div>`;
const btn=root.querySelector('.nilo-btn'),txt=root.querySelector('.nilo-t'),sr=root.querySelector('.nilo-sr');
const looks=()=>root.querySelectorAll('.n-look');

let mood='happy',hideT,animT,typeT,lastSay=0,fails=0,view={n:'home'},idleT,idleCount=0,typing=false;

function setMood(m){mood=m||'happy';root.dataset.mood=mood;root.dataset.mouth=REST[mood]||'smile';root.dataset.eyes=EYES[mood]||'n'}
function play(a){
  root.classList.remove('a-jump','a-shake','a-wave','a-nod');
  if(!a)return;void root.offsetWidth;root.classList.add('a-'+a);
  clearTimeout(animT);animT=setTimeout(()=>root.classList.remove('a-'+a),1800);
}

/* ── العيون: رمش طبيعي ونظرات ── */
function blink(){root.classList.add('blink');setTimeout(()=>root.classList.remove('blink'),130)}
(function loopBlink(){setTimeout(()=>{if(mood!=='sleep'){blink();if(Math.random()<.25)setTimeout(blink,260)}loopBlink()},2200+Math.random()*3200)})();
function look(dx,dy){looks().forEach(g=>g.style.transform=`translate(${dx}px,${dy}px)`);const f=root.querySelector('.n-par');if(f)f.style.transform=`translate(${dx*.75}px,${dy*.6}px)`}
function lookAt(x,y){
  const r=btn.getBoundingClientRect();if(!r.width)return;
  const cx=r.left+r.width/2,cy=r.top+r.height*.56,vx=x-cx,vy=y-cy,d=Math.hypot(vx,vy)||1,k=Math.min(1,d/160);
  look(vx/d*3.6*k,vy/d*3.2*k);
}
let lookT;
document.addEventListener('pointerdown',e=>{lookAt(e.clientX,e.clientY);clearTimeout(lookT);lookT=setTimeout(()=>look(0,0),1600)},{passive:true});
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){lookAt(e.clientX,e.clientY)}},{passive:true});
(function glance(){setTimeout(()=>{if(!root.classList.contains('typing')&&mood!=='think'&&mood!=='sleep'){look((Math.random()-.5)*6,(Math.random()-.5)*4);setTimeout(()=>look(0,0),900)}glance()},4000+Math.random()*4000)})();

/* ── الكلام: كتابة متتابعة مع حركة فم متزامنة ── */
const VOWEL={'ا':'a','آ':'a','أ':'a','إ':'e','ى':'a','و':'o','ؤ':'o','ي':'e','ئ':'e','ه':'a','ع':'a','ح':'e'};
function mouthFor(ch){
  if(/[\s.,!؟?،:«»()\-]/.test(ch))return REST[mood]==='cheer'?'s':'smile';
  return VOWEL[ch]||pick(['s','e','s','a','o']);
}
function type(text,done){
  clearTimeout(typeT);
  const chars=Array.from(text);
  if(RM.matches){txt.textContent=text;return done()}
  let i=0;txt.textContent='';root.classList.add('typing','talking');
  (function step(){
    if(i>=chars.length){root.classList.remove('typing','talking');root.dataset.mouth=REST[mood];return done()}
    const ch=chars[i++];txt.textContent+=ch;root.dataset.mouth=mouthFor(ch);
    typeT=setTimeout(step,/[.!؟?،]/.test(ch)?160:/\s/.test(ch)?55:42);
  })();
}
function finishTyping(){if(!root.classList.contains('typing'))return false;clearTimeout(typeT);txt.textContent=sr.textContent;root.classList.remove('typing','talking');root.dataset.mouth=REST[mood];schedRest(sr.textContent);return true}
function schedRest(text){clearTimeout(hideT);hideT=setTimeout(rest,(root.classList.contains('has-acts')?9000:2600)+text.length*(root.classList.contains('has-acts')?80:40))}

/* ── المؤثرات الصوتية: نغمات قصيرة تُولَّد في الجهاز (WebAudio)، بلا ملفات ولا إنترنت ── */
let ac=null;
function audio(){
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
  if(!ac)try{ac=new A()}catch(e){return null}
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  return ac;
}
// المتصفح لا يسمح بالصوت قبل أول لمسة
document.addEventListener('pointerdown',()=>{if(P.sfx&&!P.hidden)audio()},{passive:true,capture:true});
// نغمة: [البداية بالثانية، التردد، المدة، الشدة، التردد في النهاية، شكل الموجة]
const SFX={
  pop:[[0,420,.09,.16,760]],
  tap:[[0,620,.07,.14,880]],
  next:[[0,740,.06,.11,990]],
  success:[[0,659,.12,.16],[.09,880,.12,.16],[.18,1319,.28,.15],[.18,659,.28,.06,0,'triangle']],
  fanfare:[[0,523,.13,.15],[.11,659,.13,.15],[.22,784,.13,.15],[.34,1047,.42,.17],[.34,784,.42,.08,0,'triangle'],[.52,1568,.3,.07]],
  fail:[[0,330,.16,.14,300,'triangle'],[.15,247,.26,.13,220,'triangle']],
  joke:[[0,520,.08,.13,700],[.1,520,.08,.13,700],[.22,780,.18,.14,1180]],
  giggle:[[0,900,.06,.12,1250],[.08,820,.06,.12,1150],[.16,960,.06,.12,1320],[.24,860,.1,.11,1200]],
  wake:[[0,300,.25,.13,720]],
  yawn:[[0,430,.7,.07,210]],
  bye:[[0,700,.1,.13,520],[.12,470,.2,.12,260]]
};
function sound(name){
  if(!P.sfx||(P.hidden&&name!=='bye'))return;
  const c=audio(),notes=SFX[name];if(!c||!notes)return;
  try{
    const t0=c.currentTime+.01;
    notes.forEach(n=>{
      const o=c.createOscillator(),g=c.createGain(),t=t0+n[0],d=n[2];
      o.type=n[5]||'sine';o.frequency.setValueAtTime(n[1],t);if(n[4])o.frequency.exponentialRampToValueAtTime(n[4],t+d);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(n[3],t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.03);
    });
  }catch(e){}
}

let kind='chat';
function say(text,o){
  o=o||{};
  if(P.hidden&&!o.bye)return;
  if(typing&&!o.force)return;
  if(P.quiet&&!o.important)return;
  setActs(o.acts);
  root.classList.remove('yawn');armDoze();
  sound(o.sfx||'pop');
  kind=o.kind||'chat';
  clearTimeout(hideT);
  setMood(o.mood);sr.textContent=text;
  root.classList.remove('peek','gone');root.classList.add('talk');
  play(o.anim);lastSay=Date.now();look(1.5,-.5);
  // في الاحتفال تبقى العينان مبتسمتين، وفي غيره تتحرك الشفاه مع النص
  type(text,()=>schedRest(text));
}
function setActs(list){
  const box=root.querySelector('.nilo-acts');box.textContent='';root.classList.toggle('has-acts',!!(list&&list.length));
  (list||[]).forEach(a=>{const b=document.createElement('button');b.type='button';b.dataset.act=a[0];b.textContent=a[1];box.appendChild(b)});
}
function rest(){clearTimeout(hideT);clearTimeout(typeT);root.classList.remove('talk','typing','talking');setMood('happy');root.classList.add('peek')}

function confetti(){
  if(RM.matches||P.hidden)return;
  const c=document.createElement('div');c.className='nilo-conf';
  const cols=['#12B5A6','#F5B83D','#0E7C86','#FF8FA3','#7BD389'];
  for(let i=0;i<40;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'%';p.style.background=cols[i%cols.length];p.style.animationDuration=(1.6+Math.random()*1.4)+'s';p.style.animationDelay=Math.random()*.4+'s';c.appendChild(p)}
  document.body.appendChild(c);setTimeout(()=>c.remove(),3600);
}

/* ── الخمول داخل الدرس ── */
function armIdle(){
  clearTimeout(idleT);
  if(view.n!=='lesson'||idleCount>=2)return;
  idleT=setTimeout(()=>{idleCount++;say(pick(L.idle),{mood:'think',anim:'wave'});armIdle()},idleCount?120000:50000);
}
['pointerdown','keydown','input'].forEach(e=>document.addEventListener(e,armIdle,{passive:true}));

/* إخفاء كامل أثناء الكتابة في المحرر (لوحة المفاتيح على الهاتف) */
document.addEventListener('focusin',e=>{if(e.target.matches('textarea,input,[contenteditable]')){typing=true;rest();root.classList.add('gone')}});
document.addEventListener('focusout',()=>{typing=false;root.classList.remove('gone')});

/* ── المساعدة في الحل: تعتمد على بنود التحقق وتلميح الدرس، ولا تعطي الحل جاهزاً ── */
let helpStep=0,helpId=null;
function lessonNow(){try{return view.n==='lesson'&&typeof LESSONS!=='undefined'?LESSONS.find(x=>x.id===view.id):null}catch(e){return null}}
function help(){
  const l=lessonNow();if(!l)return say('افتح درساً وسأساعدك في حله خطوة بخطوة 📘',{mood:'wink',important:true});
  if(helpId!==l.id){helpId=l.id;helpStep=0}
  const items=[...document.querySelectorAll('#chk li')],bad=items.find(li=>li.classList.contains('no')),checked=items.some(li=>li.classList.contains('no')||li.classList.contains('ok'));
  if(checked&&!bad)return say('كل البنود خضراء! أحسنت، انتقل للدرس التالي 🎉',{mood:'cheer',anim:'jump',important:true,sfx:'success'});
  const target=bad||items[0],what=target?target.textContent.trim():'';
  const clean=t=>String(t||'').replace(/`/g,'');
  const steps=[(checked?'ركّز الآن على هذا البند فقط: ':'ابدأ بأول مطلوب: ')+what+(checked?'':' ثم اضغط «تحقّق».')];
  if(l.hint)steps.push('تلميح: '+clean(l.hint));
  if(l.e)steps.push('انتبه لهذا الخطأ الشائع: '+clean(l.e));
  steps.push('قارن كودك بالمثال في الشرح: أسماء الوسوم، والأقواس، وعلامات الاقتباس.'+(document.querySelector('#sol-btn')?' وإن بقيت عالقاً فزر «الحل النموذجي» موجود.':''));
  const t=steps[Math.min(helpStep,steps.length-1)],more=helpStep<steps.length-1;helpStep=more?helpStep+1:0;
  say(t,{mood:'think',anim:'nod',important:true,kind:more?'help':'chat',acts:more?[['help','مساعدة أكثر 💡']]:null});
}
let lastJoke=-1;
function joke(){let i;do{i=Math.floor(Math.random()*L.jokes.length)}while(i===lastJoke);lastJoke=i;say(L.jokes[i],{mood:'cheer',anim:'jump',important:true,kind:'joke',sfx:'joke',acts:[['joke','واحدة أخرى 😂']]})}
function menu(){
  const a=[];if(lessonNow())a.push(['help','ساعدني في الحل 💡']);
  a.push(['joke','قل نكتة 😄'],['sound',P.sfx?'أوقف المؤثرات 🔇':'شغّل المؤثرات 🔊'],['hide','اختفِ 🫥']);
  say(pick(L.menu),{mood:'happy',anim:'wave',important:true,acts:a,sfx:'tap'});
}

/* ── النعاس: يتثاءب ثم ينام عند طول السكون، ويستيقظ باللمس ── */
const DOZE_MS=90000;
let dozeT,yawnT;
function armDoze(){
  clearTimeout(dozeT);clearTimeout(yawnT);
  dozeT=setTimeout(()=>{
    if(P.hidden||typing||root.classList.contains('talk')||document.hidden)return armDoze();
    setMood('think');root.dataset.mouth='o';root.classList.add('yawn');sound('yawn');
    yawnT=setTimeout(()=>{root.classList.remove('yawn');setMood('sleep');look(0,2)},1800);
  },DOZE_MS);
}
function wake(){
  const asleep=mood==='sleep';armDoze();
  if(!asleep)return false;
  setMood('happy');say(pick(L.woke),{mood:'wink',anim:'shake',important:true,sfx:'wake'});return true;
}
// أي نشاط يؤجل النوم؛ والنائم لا يستيقظ إلا حين تلمسه أو يحدث شيء
['pointerdown','keydown','input'].forEach(e=>document.addEventListener(e,()=>{if(mood!=='sleep')armDoze()},{passive:true}));
armDoze();

/* ── الإخفاء والإظهار (يعاد من صفحة «تقدمي») ── */
let hideAllT;
function setHidden(v){
  clearTimeout(hideAllT);
  if(v){
    if(P.hidden)return;
    say(pick(L.bye),{mood:'wink',anim:'wave',important:true,force:true,bye:true,sfx:'bye'});
    P.hidden=true;persist();
    hideAllT=setTimeout(()=>{rest();root.classList.add('off')},900);
    if(window.toast)window.toast('اختفى نيلو. تعيده متى شئت من صفحة «تقدمي»');
  }else{
    P.hidden=false;P.quiet=false;persist();root.classList.remove('off');
    say(pick(L.back),{mood:'cheer',anim:'jump',important:true,sfx:'success'});
  }
}
function setSfx(v){P.sfx=!!v;persist();if(!P.hidden)say(pick(P.sfx?L.soundOn:L.soundOff),{mood:'wink',important:true,sfx:'success'})}

/* ── اللمس والضغط المطوّل ── */
let pressT,longPressed=false,downAt=null;
btn.addEventListener('pointerdown',()=>{root.classList.remove('squish');void root.offsetWidth;root.classList.add('squish');setTimeout(()=>root.classList.remove('squish'),600)});
let taps=[];
function tickled(){const now=Date.now();taps=taps.filter(t=>now-t<2500);taps.push(now);return taps.length>=4}
btn.addEventListener('pointerdown',e=>{longPressed=false;downAt=[e.clientX,e.clientY];clearTimeout(pressT);pressT=setTimeout(()=>{longPressed=true;setHidden(true)},650)});
btn.addEventListener('pointermove',e=>{if(downAt&&Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>12)clearTimeout(pressT)});
['pointerup','pointerleave','pointercancel'].forEach(e=>btn.addEventListener(e,()=>clearTimeout(pressT)));
btn.addEventListener('click',()=>{
  if(longPressed||P.hidden)return;
  if(wake())return;
  if(tickled()){taps=[];return say(pick(L.tickle),{mood:'cheer',anim:'jump',important:true,sfx:'giggle'})}
  if(finishTyping())return;
  if(root.classList.contains('talk'))return rest()
  menu();
});
btn.addEventListener('contextmenu',e=>e.preventDefault());
// لمس النص: يُظهر الجملة كاملة إن كان يكتب، وإلا يتابع حديثه (خطوة مساعدة، أو نكتة، أو معلومة)
let talkAt=Math.floor(Math.random()*L.tap.length);
function carryOn(){
  if(kind==='help')return help();
  if(kind==='joke')return joke();
  talkAt=(talkAt+1)%L.tap.length;
  say(L.tap[talkAt],{mood:pick(['happy','wink','cheer']),anim:pick(['wave','nod']),important:true,sfx:'next'});
}
root.querySelector('.nilo-bub').addEventListener('click',e=>{
  if(e.target.closest('.nilo-x'))return rest()
  const a=e.target.closest('[data-act]');
  if(!a){if(!finishTyping())carryOn();return}
  const k=a.dataset.act;
  if(k==='help')help();else if(k==='joke')joke();else if(k==='sound')setSfx(!P.sfx);else if(k==='hide')setHidden(true);
});

/* ── أحداث التطبيق ── */
function event(name,d){
  d=d||{};
  if(name==='view'){
    view=d;fails=0;idleCount=0;armIdle();
    if(Date.now()-lastSay<1500)return;
    if(d.n==='lesson'){
      const s=appState();if(s.done&&s.done[d.id])return rest();
      const k='l_'+d.id;if(P.seen[k])return rest();P.seen[k]=1;persist();
      const proj=/^p[A-Z]|^cP$|^j11$/.test(d.id||'');
      if(proj||Math.random()<.5)setTimeout(()=>say(pick(proj?L.project:L.lesson),{mood:proj?'cheer':'happy',anim:'wave'}),700);
      else rest();
    }else if(d.n==='play'&&!P.seen.play){P.seen.play=1;persist();say(pick(L.play),{mood:'wink',anim:'wave'})}
    else if(d.n==='me'&&Math.random()<.4)say(pick(L.me),{mood:'happy',anim:'nod'});
    else rest();
  }
  else if(name==='pass'){
    fails=0;
    if(d.all&&d.first){confetti();return say(pick(L.grad),{mood:'cheer',anim:'jump',important:true,sfx:'fanfare'})}
    if(d.unit&&d.first){confetti();return say(pick(L.unit(d.unitTitle||'')),{mood:'cheer',anim:'jump',important:true,sfx:'fanfare'})}
    if(d.first&&d.streakUp&&d.streak>1)return say(pick(L.streakUp(d.streak)),{mood:'cheer',anim:'jump',important:true,sfx:'success'});
    say(pick(d.first?L.pass:L.again),{mood:'cheer',anim:'jump',important:d.first,sfx:'success'});
  }
  else if(name==='fail'){
    fails++;
    say(pick(fails>=3?L.failMany:L.fail),{mood:fails>=3?'think':'sad',anim:fails===1?'shake':null,sfx:'fail',acts:view.n==='lesson'?[['help','ساعدني 💡']]:null});
  }
  else if(name==='error'){fails++;say(pick(L.error),{mood:'think',anim:'shake',sfx:'fail'})}
}

/* ── التحية عند فتح التطبيق ── */
function greet(){
  const s=appState(),today=new Date().toDateString(),yest=new Date(Date.now()-864e5).toDateString();
  const n=Object.keys(s.done||{}).length;
  let t,m='happy',a='wave';
  if(!n&&!P.seen.first){P.seen.first=1;persist();t=pick(L.first);a='jump';m='cheer'}
  else if(s.streak>1&&(s.last===today||s.last===yest)){t=pick(L.streak(s.streak));m='cheer';a='jump'}
  else if(n&&s.last&&s.last!==today&&s.last!==yest)t=pick(L.missed);
  else t=pick(new Date().getHours()<15?L.morning:L.evening);
  say(t,{mood:m,anim:a,important:!n});
}

function mount(){
  setMood('happy');
  if(P.hidden)root.classList.add('off');
  document.body.appendChild(root);
  root.classList.add('enter');setTimeout(()=>root.classList.remove('enter'),900);
  setTimeout(greet,1400);
}
if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);

window.Mascot={event,say,rest,confetti,help,joke,setHidden,setSfx,sound,get hidden(){return P.hidden},get sfx(){return P.sfx},get quiet(){return P.quiet},set quiet(v){P.quiet=!!v;persist()}};
})();
