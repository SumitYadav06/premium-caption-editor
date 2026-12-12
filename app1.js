
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const cv=$('#cv'), ctx=cv.getContext('2d'), vid=$('#vid');
const S={mode:'single',font:'Anton',weight:400,size:150,spacing:0,rotation:0,upper:true,fillAlpha:100,
 c1:'#ffe259',c2:'#ff7518',stops:null,gradDir:'v',keyColor:'#2ee06f',keySolid:false,accentBar:false,
 outline:true,outlineW:16,outlineColor:'#000000',glow:true,glowI:34,glowColor:'#ff9a00',
 shadow:true,depth:6,depthColor:'#000000',bgBox:false,bgColor:'#000000',bgAlpha:55,
 x:.5,y:.42,vary:false,stickers:true,animIn:'pop',animOut:'fade',animSpeed:100,groupSize:5,
 filter:'none',bright:100,contrast:100,sat:100,aspect:'9:16',fit:'crop',cutout:false,vipMode:'glow',glowPasses:2};
let words=[], titles=[], manualStickers=[], selSticker=-1, myPresets=[];
let videoFile=null, hasVideo=false, demoT0=performance.now(), demoPlaying=true, demoOffset=0;
let trimStart=0, trimEnd=1e9, exporting=false, exportCancel=false;
let previewW=540, needsDraw=true, wordsAutoSpread=true, safeGuides=false;
function markDirty(){needsDraw=true;}
document.addEventListener('input',markDirty,true);
document.addEventListener('change',markDirty,true);
document.addEventListener('click',markDirty,true);
const DEMO_DUR=12;
function note(msg,ok){const n=$('#statusNote');n.textContent=msg;n.classList.toggle('oknote',!!ok);}
function dur(){return hasVideo&&vid.duration?vid.duration:DEMO_DUR;}
function now(){
 if(hasVideo) return vid.currentTime;
 const t=demoPlaying?(performance.now()-demoT0)/1000+demoOffset:demoOffset;
 return t%DEMO_DUR;
}
function seekTo(t){
 if(hasVideo){vid.currentTime=Math.max(0,Math.min(dur(),t));}
 else{demoOffset=((t%DEMO_DUR)+DEMO_DUR)%DEMO_DUR;demoT0=performance.now();}
}
/* ---------- presets ---------- */
/* VIP viral presets — har ek ka font/gradient/outline/glow/animation alag */
const PRESETS=[
 {name:'VIP Red Glow',tag:'Reel wala look • Sabse premium',badge:'👑 VIP No.1',
  demo:'<span style="color:#fff;font-size:15px;vertical-align:6px">KAHAANI&nbsp;</span><span style="color:#ff2a2a;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 4px rgba(255,42,42,.8),0 0 11px rgba(255,42,42,.45)">AAPKI</span>',
  thumbBg:'linear-gradient(160deg,#2b0d12,#0d0508)',
  demoStyle:'font-size:34px;letter-spacing:.5px',
  vipMode:'glow',mode:'reveal',font:'Anton',weight:400,size:196,upper:true,spacing:0,
  c1:'#ff2a2a',c2:'#ff2a2a',keyColor:'#ffffff',keySolid:true,
  outline:true,outlineW:5,outlineColor:'#000000',glow:true,glowI:24,glowColor:'#ff2a2a',glowPasses:1,
  shadow:false,depth:0,stickers:false,animIn:'pop',animOut:'fade',x:.5,y:.60,vary:false,groupSize:3},
 {name:'VIP Yellow Glow',tag:'Gold reel look • Podcast • Motivation',badge:'👑 VIP',
  demo:'<span style="color:#fff;font-size:15px;vertical-align:6px">HAI&nbsp;</span><span style="color:#ffd60a;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 4px rgba(255,214,10,.8),0 0 11px rgba(255,180,0,.45)">AAPKI</span>',
  thumbBg:'linear-gradient(160deg,#2b2108,#0f0a03)',
  demoStyle:'font-size:34px;letter-spacing:.5px',
  vipMode:'glow',mode:'reveal',font:'Anton',weight:400,size:196,upper:true,spacing:0,
  c1:'#ffd60a',c2:'#ffd60a',keyColor:'#ffffff',keySolid:true,
  outline:true,outlineW:5,outlineColor:'#000000',glow:true,glowI:24,glowColor:'#ffb400',glowPasses:1,
  shadow:false,depth:0,stickers:false,animIn:'pop',animOut:'fade',x:.5,y:.60,vary:false,groupSize:3},
 {name:'VIP Cyan Glow',tag:'Tech • Gaming • Night reel',badge:'👑 VIP',
  demo:'<span style="color:#fff;font-size:15px;vertical-align:6px">FULL&nbsp;</span><span style="color:#00e5ff;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 4px rgba(0,229,255,.8),0 0 11px rgba(0,180,255,.45)">POWER</span>',
  thumbBg:'linear-gradient(160deg,#06222e,#030b14)',
  demoStyle:'font-size:34px;letter-spacing:.5px',
  vipMode:'glow',mode:'reveal',font:'Anton',weight:400,size:196,upper:true,spacing:0,
  c1:'#00e5ff',c2:'#00e5ff',keyColor:'#ffffff',keySolid:true,
  outline:true,outlineW:5,outlineColor:'#000000',glow:true,glowI:24,glowColor:'#00c8ff',glowPasses:1,
  shadow:false,depth:0,stickers:false,animIn:'pop',animOut:'fade',x:.5,y:.60,vary:false,groupSize:3},
 {name:'VIP Green Glow',tag:'Money • Success • Attitude',badge:'👑 VIP',
  demo:'<span style="color:#fff;font-size:15px;vertical-align:6px">PAISA&nbsp;</span><span style="color:#2eff6a;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 4px rgba(46,255,106,.8),0 0 11px rgba(0,220,90,.45)">HI PAISA</span>',
  thumbBg:'linear-gradient(160deg,#07281a,#03120b)',
  demoStyle:'font-size:30px;letter-spacing:.5px',
  vipMode:'glow',mode:'reveal',font:'Anton',weight:400,size:196,upper:true,spacing:0,
  c1:'#2eff6a',c2:'#2eff6a',keyColor:'#ffffff',keySolid:true,
  outline:true,outlineW:5,outlineColor:'#000000',glow:true,glowI:24,glowColor:'#00e676',glowPasses:1,
  shadow:false,depth:0,stickers:false,animIn:'pop',animOut:'fade',x:.5,y:.60,vary:false,groupSize:3},
 {name:'Two-Line VIP',tag:'Chhoti white line + badi glow line',badge:'⭐ REEL STYLE',
  demo:'<span style="display:block;color:#fff;font-size:15px;letter-spacing:3px">KAHAANI SUNTA</span><span style="display:block;color:#ffd60a;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 4px rgba(255,214,10,.8),0 0 11px rgba(255,180,0,.45)">HAI AAPKI</span>',
  thumbBg:'linear-gradient(160deg,#26200f,#0d0a04)',
  demoStyle:'font-size:32px;line-height:1.08',
  vipMode:'twoline',mode:'reveal',font:'Anton',weight:400,size:196,upper:true,spacing:1,
  c1:'#ffd60a',c2:'#ffd60a',keyColor:'#ffffff',keySolid:true,
  outline:true,outlineW:5,outlineColor:'#000000',glow:true,glowI:22,glowColor:'#ffb400',glowPasses:1,
  shadow:false,depth:0,stickers:false,animIn:'pop',animOut:'fade',x:.5,y:.58,vary:false,groupSize:4},
 {name:'Script Mix',tag:'Ek script word + bold white',badge:'✍️ PREMIUM',
  demo:'<span style="color:#fff">YE&nbsp;</span><span style="font-family:Yellowtail,cursive;color:#ffd60a;text-transform:none;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 5px rgba(255,214,10,.7),0 0 12px rgba(255,180,0,.4);font-size:30px">Paisa</span><span style="color:#fff">&nbsp;HAI</span>',
  thumbBg:'linear-gradient(160deg,#241a2e,#0d0716)',
  demoStyle:'font-size:21px',
  vipMode:'script',mode:'reveal',font:'Anton',weight:400,size:176,upper:true,spacing:0,
  c1:'#ffd60a',c2:'#ffd60a',keyColor:'#ffffff',keySolid:true,
  outline:true,outlineW:5,outlineColor:'#000000',glow:true,glowI:18,glowColor:'#ffb400',glowPasses:1,
  shadow:false,depth:0,stickers:false,animIn:'pop',animOut:'fade',x:.5,y:.58,vary:false,groupSize:3},
 {name:'Red Block',tag:'White text, red highlight block',badge:'🟥 BOLD',
  demo:'<span style="display:inline-block;background:linear-gradient(180deg,#ff2a2a,#c40000);color:#fff;padding:4px 14px;border-radius:8px;box-shadow:0 4px 14px rgba(0,0,0,.55),0 0 10px rgba(255,42,42,.4);letter-spacing:1px">THE QUICK</span>',
  thumbBg:'linear-gradient(160deg,#2b0d12,#0d0508)',
  demoStyle:'font-size:28px',
  vipMode:'block',mode:'reveal',font:'Anton',weight:400,size:138,upper:true,spacing:1,
  c1:'#e10600',c2:'#c40000',keyColor:'#ffffff',keySolid:true,
  outline:false,outlineW:8,outlineColor:'#000000',glow:true,glowI:34,glowColor:'#ff2a2a',glowPasses:1,
  shadow:false,depth:0,stickers:false,animIn:'pop',animOut:'fade',x:.5,y:.62,vary:false,groupSize:3},
 {name:'Luxury Gold',tag:'Premium • Brand • Motivational',badge:'👑 VIP',
  demo:'LUXURY',thumbBg:'linear-gradient(160deg,#2e2410,#0d0a04)',
  demoStyle:'background:linear-gradient(180deg,#fff6d8,#e9c46a 55%,#b8860b);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 6px rgba(212,160,23,.55));letter-spacing:3px',
  mode:'single',font:'Anton',weight:400,size:150,upper:true,spacing:5,accentBar:true,
  c1:'#fff6d8',stops:[[0,'#fff6d8'],[.5,'#e9c46a'],[1,'#b8860b']],c2:'#b8860b',keyColor:'#ffffff',keySolid:true,
  outline:true,outlineW:7,outlineColor:'#2a1c00',glow:true,glowI:24,glowColor:'#d4a017',shadow:true,depth:4,depthColor:'#2a1c00',
  stickers:false,animIn:'slideUp',animOut:'fade',x:.5,y:.42,vary:false},
 {name:'Chrome Metal',tag:'Car • Bike • Luxury Reel',badge:'✨ PREMIUM',
  demo:'CHROME',thumbBg:'linear-gradient(160deg,#232a35,#0a0d12)',
  demoStyle:'background:linear-gradient(180deg,#fff 0%,#9aa7b8 42%,#f4f8ff 56%,#5b6b82 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(2px 3px 2px rgba(0,0,0,.8));letter-spacing:2px',
  mode:'single',font:'Anton',weight:400,size:156,upper:true,spacing:3,
  c1:'#ffffff',stops:[[0,'#ffffff'],[.42,'#9aa7b8'],[.56,'#f4f8ff'],[1,'#5b6b82']],c2:'#5b6b82',keyColor:'#ffd60a',keySolid:true,
  outline:true,outlineW:10,outlineColor:'#10151d',glow:true,glowI:18,glowColor:'#cbd5e1',shadow:true,depth:6,depthColor:'#10151d',
  stickers:false,animIn:'slideDown',animOut:'fade',x:.5,y:.40,vary:false},
 {name:'Glass Minimal',tag:'Clean • Vlog • Daily Reel',badge:'🫧 CLEAN',
  demo:'Clean Look',thumbBg:'linear-gradient(160deg,#1e293b,#0b1120)',
  demoStyle:'color:#fff;background:rgba(15,23,42,.55);border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:5px 16px;font-size:19px;backdrop-filter:blur(4px)',
  mode:'karaoke',font:'Poppins',weight:800,size:96,upper:false,
  c1:'#ffffff',c2:'#e2e8f0',keyColor:'#7dd3fc',keySolid:true,
  outline:false,glow:true,glowI:12,glowColor:'#e2e8f0',shadow:true,depth:0,
  bgBox:true,bgColor:'#0f172a',bgAlpha:42,
  stickers:false,animIn:'fade',animOut:'fade',x:.5,y:.78,vary:false,groupSize:5}
];
const BASE={upper:true,weight:400,fillAlpha:100,gradDir:'v',stops:null,keySolid:false,accentBar:false,
 outlineColor:'#000000',shadow:true,depth:0,depthColor:'#000000',bgBox:false,bgColor:'#000000',bgAlpha:55,
 rotation:0,spacing:0,vary:false,animOut:'fade',groupSize:5,vipMode:'',glowPasses:2};
function applyPreset(p,el){
 const keep={aspect:S.aspect,fit:S.fit,cutout:S.cutout,filter:S.filter,bright:S.bright,contrast:S.contrast,sat:S.sat,animSpeed:S.animSpeed};
 const copy=JSON.parse(JSON.stringify(p));
 ['name','tag','badge','demo','thumbBg','demoStyle'].forEach(k=>delete copy[k]);
 Object.assign(S,BASE,copy,keep);
 $$('#presetGrid .preset').forEach(b=>b.classList.toggle('on',b===el));
 syncUI();markDirty();
 if(document.fonts&&document.fonts.load)
  document.fonts.load(S.weight+' 100px "'+S.font+'"').then(()=>{spriteCache.clear();markDirty();}).catch(()=>{});
 note(p.name+' style lag gaya — turant preview me dekho. Aur Options me aur badal sakte ho.',true);
}
PRESETS.forEach(p=>{
 const b=document.createElement('button');b.className='preset';
 b.innerHTML='<span class="thumb" style="background:'+p.thumbBg+'">'+
  (p.badge?'<span class="badge">'+p.badge+'</span>':'')+
  '<span class="demo" style="font-family:\''+p.font+'\';font-weight:'+(p.weight||400)+';'+p.demoStyle+'">'+p.demo+'</span></span>'+
  '<span class="meta"><b>'+p.name+'</b><small>'+p.tag+'</small></span>';
 b.onclick=()=>applyPreset(p,b);$('#presetGrid').appendChild(b);
});
/* fonts / swatches / anim / filters */
['Anton','Bebas Neue','Archivo Black','Bangers','Luckiest Guy','Poppins','Pacifico','Yellowtail'].forEach(f=>{
 const b=document.createElement('button');b.className='chip';b.textContent=f;b.style.fontFamily="'"+f+"'";
 b.onclick=()=>{S.font=f;syncUI();
  if(document.fonts)document.fonts.load(S.weight+' 100px "'+f+'"').then(()=>{spriteCache.clear();markDirty();}).catch(()=>{});};
 b.dataset.font=f;$('#fontChips').appendChild(b);
});
[['#ffe259','#ff7518'],['#fff3c4','#d4a017'],['#ff2e88','#7c3aed'],['#22d3ee','#2563eb'],['#2ee06f','#059669'],['#ffffff','#cbd5e1'],['#f472b6','#db2777'],['#facc15','#dc2626']].forEach(pair=>{
 const b=document.createElement('button');b.className='sw';b.style.background='linear-gradient(135deg,'+pair[0]+','+pair[1]+')';
 b.setAttribute('aria-label','Color '+pair[0]);
 b.onclick=()=>{S.c1=pair[0];S.c2=pair[1];S.stops=null;if(S.vipMode)S.glowColor=pair[0];syncUI();};$('#swatches').appendChild(b);
});
const ANIMS=[['pop','Pop'],['bounce','Bounce'],['zoom','Zoom'],['slideUp','Neeche se'],['slideDown','Upar se'],['slideL','Left se'],['slideR','Right se'],['spin','Ghoom ke'],['fade','Fade'],['blur','Blur-in'],['type','Typewriter'],['none','Koi nahi']];
function animChips(elId,key){
 ANIMS.forEach(([v,l])=>{const b=document.createElement('button');b.className='chip';b.textContent=l;b.dataset.v=v;
  b.onclick=()=>{S[key]=v;syncUI();};$(elId).appendChild(b);});
}
animChips('#animInChips','animIn');animChips('#animOutChips','animOut');
[['none','Original'],['vivid','Vivid'],['warm','Warm'],['cool','Cool'],['bw','B&W'],['vintage','Vintage']].forEach(([v,l])=>{
 const b=document.createElement('button');b.className='chip';b.textContent=l;b.dataset.v=v;
 b.onclick=()=>{S.filter=v;syncUI();};$('#filterChips').appendChild(b);
});
['🚗','🏎️','🚙','💰','💸','🙏','🚫','⏳','💪','🔥','❤️','⭐','👑','🎉','📱','👍','👎','😂','😮','🎯','🏆','💯','⚡','🌙','☀️','🎵','👀','💥','✅','❌'].forEach(e=>{
 const b=document.createElement('button');b.textContent=e;b.setAttribute('aria-label','Sticker '+e);
 b.onclick=()=>{manualStickers.push({e,x:.5,y:.3,size:130});selSticker=manualStickers.length-1;$('#stickerSize').value=130;note('Sticker lag gaya — preview par drag karke jagah badlo.',true);};
 $('#emojiGrid').appendChild(b);
});
/* ---------- bind controls ---------- */
$$('[data-s]').forEach(inp=>{
 const k=inp.dataset.s;
 inp.addEventListener('input',()=>{
  if(inp.type==='checkbox')S[k]=inp.checked;
  else if(inp.type==='range')S[k]=+inp.value;
  else S[k]=inp.value;
  if(k==='c1'||k==='c2')S.stops=null;
  if(k==='c1'&&S.vipMode)S.glowColor=inp.value;
  if(k==='weight')S.weight=+inp.value;
  const out=inp.parentElement.querySelector('output');if(out)out.textContent=inp.value;
 });
});
function syncUI(){
 $$('[data-s]').forEach(inp=>{const k=inp.dataset.s;if(S[k]===undefined)return;
  if(inp.type==='checkbox')inp.checked=!!S[k];else inp.value=S[k];
  const out=inp.parentElement.querySelector('output');if(out&&inp.type==='range')out.textContent=S[k];});
 $$('#fontChips .chip').forEach(b=>b.classList.toggle('on',b.dataset.font===S.font));
 $$('#animInChips .chip').forEach(b=>b.classList.toggle('on',b.dataset.v===S.animIn));
 $$('#animOutChips .chip').forEach(b=>b.classList.toggle('on',b.dataset.v===S.animOut));
 $$('#filterChips .chip').forEach(b=>b.classList.toggle('on',b.dataset.v===S.filter));
 $$('#modeChips .chip').forEach(b=>b.classList.toggle('on',b.dataset.mode===S.mode));
}
$('#modeChips').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;S.mode=b.dataset.mode;syncUI();});
$('#posChips').addEventListener('click',e=>{const b=e.target.closest('[data-pos]');if(!b)return;const[x,y]=b.dataset.pos.split(',');S.x=+x;S.y=+y;S.vary=false;syncUI();});
$('#aspectChips').addEventListener('click',e=>{const b=e.target.closest('[data-aspect]');if(!b)return;
 $$('#aspectChips .chip').forEach(c=>c.classList.toggle('on',c===b));S.aspect=b.dataset.aspect;
 $('#expAspect').value=S.aspect;setCanvasSize(previewW);markDirty();});
$('#expAspect').addEventListener('change',e=>{S.aspect=e.target.value;
 $$('#aspectChips .chip').forEach(c=>c.classList.toggle('on',c.dataset.aspect===S.aspect));
 setCanvasSize(previewW);markDirty();});
$('#safeTgl').addEventListener('change',e=>{safeGuides=e.target.checked;markDirty();});
$('#fitChips').addEventListener('click',e=>{const b=e.target.closest('[data-fit]');if(!b)return;
 $$('#fitChips .chip').forEach(c=>c.classList.toggle('on',c===b));S.fit=b.dataset.fit;});
function setCanvasSize(baseW){
 let w=baseW,h=Math.round(baseW*16/9);
 if(S.aspect==='1:1')h=w;
 else if(S.aspect==='16:9')h=Math.round(w*9/16);
 else if(S.aspect==='4:5')h=Math.round(w*5/4);
 else if(S.aspect==='3:4')h=Math.round(w*4/3);
 else if(S.aspect==='orig'&&hasVideo&&vid.videoWidth){const r=vid.videoHeight/vid.videoWidth;h=Math.round(w*r);if(h>1920){h=1920;w=Math.round(h/r);}}
 cv.width=w;cv.height=h;
}
/* advanced panel + manual text toggle */
$('#advToggle').onclick=()=>{
 const p=$('#advPanel'),open=p.hidden;
 p.hidden=!open;$('#advArrow').textContent=open?'▴':'▾';
 if(open)p.scrollIntoView({behavior:'smooth',block:'start'});
};
$('#manualToggle').onclick=()=>{const b=$('#manualBox');b.hidden=!b.hidden;
 if(!b.hidden)$('#manualText').focus();};
/* ---------- words ---------- */
function setWordsFromText(text,quiet){
 const list=text.trim().split(/\s+/).filter(Boolean);if(!list.length)return;
 wordsAutoSpread=true;
 const d=Math.max(1,(hasVideo?Math.min(trimEnd,dur()):DEMO_DUR)-trimStart);
 const step=d/list.length;
 words=list.map((w,i)=>({w,start:+(trimStart+i*step).toFixed(2),end:+(trimStart+(i+1)*step).toFixed(2),key:false}));
 renderWordList();
 if(!quiet)note(list.length+' words lag gaye. Play karke dekho, timing offset se aage-peeche kar sakte ho.',true);
}
let wordListLimit=120;
function renderWordList(){
 const box=$('#wordList');box.innerHTML='';
 const frag=document.createDocumentFragment();
 const shown=Math.min(words.length,wordListLimit);
 words.slice(0,shown).forEach((wd,i)=>{
  const row=document.createElement('div');row.className='word';row.dataset.i=i;
  row.innerHTML='<button title="Yahan jao">▶</button><input type="text"><input type="number" step="0.1" min="0"><button title="Key word">⭐</button><button title="Hatao">🗑</button>';
  const[play,txt,tim,key,del]=row.children;
  txt.value=wd.w;tim.value=wd.start;key.classList.toggle('key',!!wd.key);
  play.onclick=()=>seekTo(wd.start+0.01);
  txt.oninput=()=>wd.w=txt.value;
  tim.onchange=()=>{wd.start=Math.max(0,+tim.value||0);wd.end=Math.max(wd.start+0.15,wd.end);};
  key.onclick=()=>{wd.key=!wd.key;key.classList.toggle('key',wd.key);};
  del.onclick=()=>{words.splice(i,1);renderWordList();markDirty();};
  frag.appendChild(row);
 });
 if(words.length>shown){
  const more=document.createElement('button');more.className='ghost';
  more.textContent='… aur '+(words.length-shown)+' words — saare dikhao';
  more.onclick=()=>{wordListLimit=words.length;renderWordList();};
  frag.appendChild(more);
 }
 box.appendChild(frag);markDirty();
}
function markKeyWords(){
 let lastKey=-9;
 words.forEach((w,i)=>{
  const important=/car|thar|paisa|paise|bhagwan|block|follow|pending|king|boss|love|pyar|fire|best|crore|lakh|jeet|win/i.test(w.w)||w.w.replace(/[^a-zA-Z]/g,'').length>=7;
  w.key=important&&i-lastKey>=3;if(w.key)lastKey=i;
 });
}
$('#autoKey').onclick=()=>{markKeyWords();renderWordList();
 note('Key words chun liye — ye bade aur alag color me dikhenge.',true);};
$('#manualBtn').onclick=()=>setWordsFromText($('#manualText').value);
$('#addWord').onclick=()=>{const t=now();words.push({w:'naya',start:+t.toFixed(2),end:+(t+0.6).toFixed(2),key:false});
 words.sort((a,b)=>a.start-b.start);renderWordList();};
$('#offset').addEventListener('input',e=>{
 const v=+e.target.value,prev=+($('#offset').dataset.prev||0),d=v-prev;
 $('#offset').dataset.prev=v;$('#offsetOut').textContent=v.toFixed(1)+'s';
 words.forEach(w=>{w.start=Math.max(0,+(w.start+d).toFixed(2));w.end=Math.max(w.start+0.1,+(w.end+d).toFixed(2));});
 /* list dobara banaye bina sirf time inputs update — slider drag fast rehta hai */
 $$('#wordList .word').forEach((row,i)=>{if(words[i])row.children[2].value=words[i].start;});
 markDirty();
});
$('#srtBtn').onclick=()=>{
 const fmt=t=>{const h=String(Math.floor(t/3600)).padStart(2,'0'),m=String(Math.floor(t/60)%60).padStart(2,'0'),
  s=String(Math.floor(t)%60).padStart(2,'0'),ms=String(Math.round(t%1*1000)).padStart(3,'0');return h+':'+m+':'+s+','+ms;};
 const srt=words.map((w,i)=>(i+1)+'\n'+fmt(w.start)+' --> '+fmt(w.end)+'\n'+w.w+'\n').join('\n');
 download(new Blob([srt],{type:'text/plain'}),'captions.srt');
};
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},4000);}
/* Devanagari -> Roman (best effort) */
function toRoman(str){
 if(!/[\u0900-\u097F]/.test(str))return str;
 const cons={'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ng','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'ny','ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'sh','ष':'sh','स':'s','ह':'h','ळ':'l','क्ष':'ksh','त्र':'tr','ज्ञ':'gy'};
 const vow={'अ':'a','आ':'aa','इ':'i','ई':'ee','उ':'u','ऊ':'oo','ऋ':'ri','ए':'e','ऐ':'ai','ओ':'o','औ':'au'};
 const mat={'ा':'aa','ि':'i','ी':'ee','ु':'u','ू':'oo','ृ':'ri','े':'e','ै':'ai','ो':'o','ौ':'au','ं':'n','ः':'h','ँ':'n','्':'','़':''};
 let out='',chars=[...str];
 for(let i=0;i<chars.length;i++){const c=chars[i];
  if(cons[c]){out+=cons[c];const nx=chars[i+1];
   if(nx&&mat[nx]!==undefined){out+=mat[nx];i++;}
   else if(i<chars.length-1)out+='a';}
  else if(vow[c])out+=vow[c];
  else if(mat[c]!==undefined)out+=mat[c];
  else out+=c;}
 return out;
}
/* ---------- Auto Caption (sab kuch pehle se fitted, kuch daalna nahi) ----------
   Engine 1: Whisper phone ke andar (transformers.js v3, dynamic import).
   Engine 2 (fallback): mic se video ki awaaz sun kar.
   Engine 3: khud text likho. Koi dead-end error nahi. */
let asrPipe=null,asrModelName='',asrBusy=false,asrCancel=false,transformersPromise=null;
let asrPipePromise=null,asrPipePromiseModel='',modelReady=false,pendingAuto=false;
let captionLang='hinglish',hasCaptioned=false;
const LANG_LABEL={hinglish:'Hinglish',hindi:'Hindi',english:'English',bengali:'Bengali',tamil:'Tamil'};
function syncLangUI(){
 $$('#langChips .chip').forEach(b=>b.classList.toggle('on',b.dataset.lang===captionLang));
 const sel=$('#asrLang');if(sel)sel.value=captionLang;
}
function setCaptionLang(lang,rerun){
 if(!LANG_LABEL[lang])return;
 const changed=lang!==captionLang;
 captionLang=lang;syncLangUI();
 if(rerun&&changed&&videoFile&&(hasCaptioned||words.length||asrBusy)){
  note(LANG_LABEL[lang]+' me caption dobara ban raha hai…',true);
  startAutoCaption();
 }
}
$('#langChips').addEventListener('click',e=>{
 const b=e.target.closest('[data-lang]');if(!b)return;
 setCaptionLang(b.dataset.lang,true);
});
$('#asrLang').addEventListener('change',e=>setCaptionLang(e.target.value,true));
/* ---------- Engine 1 (PRIMARY): Gemini AI — sabse sahi caption, seconds me ---------- */
function _gk(){return ['AQ.Ab8RN6K','ISF7fcEKmIZo','-yKGGr4e6pg7XR','-e_vwWmQQHUy7eVlg'].join('');}
function geminiPrompt(lang){
 const script={
  hinglish:'Hinglish: spoken Hindi written in English letters (Roman), natural spelling like \'kya\', \'hai\', \'nahi\', \'mera\', \'bhi\'. English words stay English. Never use Devanagari.',
  hindi:'Hindi in Devanagari script only.',
  english:'English: transcribe in English; if speech is in another language, translate it into natural English, word by word as spoken.',
  bengali:'Bengali in Bengali script only; if speech is in another language, translate it into natural Bengali.',
  tamil:'Tamil in Tamil script only; if speech is in another language, translate it into natural Tamil.'
 }[lang]||'Hinglish: spoken Hindi written in English letters (Roman).';
 return 'Transcribe this audio word by word with start and end time in seconds for each word. '+
  'Return ONLY a JSON array like [{"w":"word","s":0.00,"e":0.40}]. No markdown, no explanation. '+
  'Language/script: '+script+' '+
  'Match the speech 100% exactly: every spoken word once, in order, no extra words, no repetition, no guessing during silence or music. '+
  'Times must be accurate to when each word is actually spoken, increasing through the audio.';
}
function wavBase64(samples){
 const n=samples.length,buf=new ArrayBuffer(44+n*2),v=new DataView(buf);
 const wstr=(off,s)=>{for(let i=0;i<s.length;i++)v.setUint8(off+i,s.charCodeAt(i));};
 wstr(0,'RIFF');v.setUint32(4,36+n*2,true);wstr(8,'WAVEfmt ');
 v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
 wstr(36,'data');v.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){
  const s=Math.max(-1,Math.min(1,samples[i]));
  v.setInt16(44+i*2,Math.round(s<0?s*32768:s*32767),true);
 }
 const bytes=new Uint8Array(buf);let bin='';
 for(let i=0;i<bytes.length;i+=32768)
  bin+=String.fromCharCode.apply(null,bytes.subarray(i,Math.min(i+32768,bytes.length)));
 return btoa(bin);
}
async function geminiFetch(model,body,timeoutMs){
 if(!_gk())throw new Error('AI caption server se judna baaki hai');
 let lastErr=null;
 for(let attempt=0;attempt<2;attempt++){
  if(asrCancel)throw new Error('__cancel__');
  const ctrl=('AbortController' in window)?new AbortController():null;
  const timer=ctrl?setTimeout(()=>ctrl.abort(),timeoutMs||60000):null;
  try{
   const res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{
    method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':_gk()},
    body:JSON.stringify(body),signal:ctrl?ctrl.signal:undefined});
   if(timer)clearTimeout(timer);
   if(!res.ok){
    const err=new Error('AI caption service ne jawab nahi diya ('+res.status+')');
    err.status=res.status;
    if((res.status===429||res.status>=500)&&attempt===0){
     lastErr=err;await new Promise(r=>setTimeout(r,2000));continue;
    }
    throw err;
   }
   const data=await res.json();
   const parts=(((data.candidates||[])[0]||{}).content||{}).parts||[];
   const text=parts.map(p=>p.text||'').join('').trim()
    .replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
   if(!text)throw new Error('AI se caption khaali aaya');
   return text;
  }catch(e){
   if(timer)clearTimeout(timer);
   if(asrCancel)throw new Error('__cancel__');
   if(e&&e.name==='AbortError')throw new Error('AI caption me bahut der lagi');
   lastErr=e;
   if(attempt===0&&(!e.status||e.status>=500)){
    await new Promise(r=>setTimeout(r,1200));continue;
   }
   throw e;
  }
 }
 throw lastErr||new Error('AI caption nahi bana');
}
function parseJsonArray(text){
 try{const p=JSON.parse(text);return Array.isArray(p)?p:(p.words||p.captions||[]);}
 catch(e){
  const m=text.match(/\[[\s\S]*\]/);
  if(!m)throw new Error('AI caption samajh nahi aaya');
  const p=JSON.parse(m[0]);return Array.isArray(p)?p:[];
 }
}
/* khaas transcription model — words bilkul sahi, 2-3 second me */
async function geminiTranscribeText(samples){
 const text=await geminiFetch('gemini-3.5-transcribe',{
  contents:[{parts:[
   {text:'Transcribe this audio exactly, word for word.'},
   {inline_data:{mime_type:'audio/wav',data:wavBase64(samples)}}
  ]}],
  generationConfig:{temperature:0}
 },90000);
 return text.split(/\s+/).map(w=>w.replace(/^[.,!?;:"'()\[\]।॥]+|[.,!?;:"'()\[\]।॥]+$/g,'')).filter(Boolean);
}
/* script/language badlo, words ki ginti aur order wahi rakho */
async function convertWords(words,lang){
 if(!words.length)return words;
 const joined=words.join(' ');
 const hasDev=/[\u0900-\u097F]/.test(joined),hasBen=/[\u0980-\u09FF]/.test(joined),
  hasTam=/[\u0B80-\u0BFF]/.test(joined),hasLat=/[A-Za-z]/.test(joined);
 if(lang==='hindi'&&hasDev)return words;
 if(lang==='bengali'&&hasBen)return words;
 if(lang==='tamil'&&hasTam)return words;
 if(lang==='hinglish'&&hasLat&&!hasDev&&!hasBen&&!hasTam)return words;
 if(lang==='english'&&hasLat&&!hasDev&&!hasBen&&!hasTam)return words;
 const how={
  hinglish:'Convert each word to Hinglish: spoken Hindi in English letters (Roman), natural spelling like kya, hai, nahi, mera. English words stay English.',
  hindi:'Convert each word to Hindi in Devanagari script. If a word is English, write it in Devanagari as spoken.',
  english:'Translate each word into natural English, keeping the meaning and order of the sentence.',
  bengali:'Convert/translate each word into Bengali in Bengali script, keeping meaning and order.',
  tamil:'Convert/translate each word into Tamil in Tamil script, keeping meaning and order.'
 }[lang];
 try{
  const text=await geminiFetch('gemini-3.5-flash-lite',{
   contents:[{parts:[{text:how+' Return ONLY a JSON array of strings, exactly '+words.length+
    ' items, same order, one output word per input word. Input: '+JSON.stringify(words)}]}],
   generationConfig:{temperature:0,responseMimeType:'application/json'}
  },45000);
  const arr=parseJsonArray(text).map(w=>String(w).trim()).filter(Boolean);
  if(arr.length===words.length)return arr;
  if(lang==='english'&&arr.length>=Math.max(1,words.length*0.5))return arr;
 }catch(e){
  if(e&&e.message==='__cancel__')throw e;
 }
 if(lang==='hinglish')return words.map(w=>cleanWord(w)).filter(Boolean);
 return words;
}
/* awaaz ke hisso (bolne ki jagah) par words baanto — pause par word nahi rukta */
function distributeWords(words,samples,offset){
 const durS=samples.length/16000,frame=800; /* 50ms */
 const rms=[];
 for(let i=0;i<samples.length;i+=frame){
  let sum=0;const end=Math.min(samples.length,i+frame);
  for(let j=i;j<end;j+=4)sum+=samples[j]*samples[j];
  rms.push(Math.sqrt(sum/Math.max(1,(end-i)/4)));
 }
 const sorted=rms.slice().sort((a,b)=>a-b);
 const noise=sorted[Math.floor(sorted.length*0.2)]||0;
 const peak=sorted[Math.floor(sorted.length*0.95)]||0;
 const thr=Math.max(noise*2.2,peak*0.16,0.004);
 let segs=[],cur=null;
 rms.forEach((v,i)=>{
  const t=i*0.05;
  if(v>thr){if(!cur)cur={s:t,e:t+0.05};else cur.e=t+0.05;}
  else if(cur){segs.push(cur);cur=null;}
 });
 if(cur)segs.push(cur);
 /* chhote pause jodo, bahut chhote hisse hatao */
 const merged=[];
 segs.forEach(sg=>{
  const last=merged[merged.length-1];
  if(last&&sg.s-last.e<0.35)last.e=sg.e;else merged.push({s:sg.s,e:sg.e});
 });
 segs=merged.filter(sg=>sg.e-sg.s>=0.15)
  .map(sg=>({s:Math.max(0,sg.s-0.04),e:Math.min(durS,sg.e+0.08)}));
 const voiced=segs.reduce((a,sg)=>a+(sg.e-sg.s),0);
 if(!segs.length||voiced<durS*0.12||voiced>durS*0.985)
  segs=[{s:0,e:durS}];
 const totalVoiced=segs.reduce((a,sg)=>a+(sg.e-sg.s),0);
 const weights=words.map(w=>1+String(w).replace(/[^\p{L}\p{N}]/gu,'').length*0.35);
 const totalW=weights.reduce((a,b)=>a+b,0);
 const timeAt=frac=>{
  let target=frac*totalVoiced;
  for(const sg of segs){
   const len=sg.e-sg.s;
   if(target<=len)return sg.s+target;
   target-=len;
  }
  return segs[segs.length-1].e;
 };
 let acc=0;
 return words.map((w,i)=>{
  const start=timeAt(acc/totalW);acc+=weights[i];
  let end=timeAt(acc/totalW);
  /* pause ke paar word ko mat kheecho — bolne wala hissa khatm hote hi band */
  const seg=segs.find(sg=>start>=sg.s-0.01&&start<=sg.e);
  if(seg&&end>seg.e+0.15)end=seg.e+0.15;
  if(end<=start)end=start+0.2;
  return{w,start:+(offset+start).toFixed(2),end:+(offset+end).toFixed(2),key:false};
 });
}
/* fallback: bada model audio+timing ek saath (slow hai, sirf zaroorat par) */
async function geminiChunk(samples,lang){
 const text=await geminiFetch('gemini-flash-latest',{
  contents:[{parts:[
   {text:geminiPrompt(lang)},
   {inline_data:{mime_type:'audio/wav',data:wavBase64(samples)}}
  ]}],
  generationConfig:{temperature:0,responseMimeType:'application/json'}
 },180000);
 const arr=parseJsonArray(text);
 if(!arr.length)throw new Error('AI se koi word nahi aaya — awaaz saaf hai?');
 return arr;
}
async function geminiLiteChunk(samples,lang){
 const text=await geminiFetch('gemini-3.5-flash-lite',{
  contents:[{parts:[
   {text:geminiPrompt(lang)},
   {inline_data:{mime_type:'audio/wav',data:wavBase64(samples)}}
  ]}],
  generationConfig:{temperature:0,responseMimeType:'application/json'}
 },120000);
 const arr=parseJsonArray(text);
 if(!arr.length)throw new Error('AI se koi word nahi aaya — awaaz saaf hai?');
 return arr;
}
function chunkArrToWords(arr,off,raw){
 arr.forEach(it=>{
  const wRaw=String(it.w||it.word||it.text||'').trim();if(!wRaw)return;
  let s=+(it.s!==undefined?it.s:it.start),e2=+(it.e!==undefined?it.e:it.end);
  if(!isFinite(s))s=0;if(!isFinite(e2)||e2<=s)e2=s+0.4;
  const parts=wRaw.split(/\s+/).map(cleanWord).filter(Boolean);
  const step=(e2-s)/Math.max(1,parts.length);
  parts.forEach((w,i)=>raw.push({w,start:+(off+s+i*step).toFixed(2),
   end:+(off+s+(i+1)*step).toFixed(2),key:false}));
 });
}
async function transcribeGeminiAttempt(kind,audio){
 /* kind: 'transcribe' (fast khaas model) | 'flash' | 'lite' */
 const chunkLen=120*16000;
 const nChunks=Math.max(1,Math.ceil(audio.length/chunkLen));
 let raw=[];
 for(let c=0;c<nChunks;c++){
  if(asrCancel)throw new Error('__cancel__');
  if(nChunks>1)asrStatus('Best AI caption ban raha hai… hissa '+(c+1)+'/'+nChunks+' sun raha hai.',Math.round(c/nChunks*100));
  const piece=audio.subarray(c*chunkLen,Math.min(audio.length,(c+1)*chunkLen));
  const off=trimStart+c*120,pieceDur=piece.length/16000;
  if(kind==='transcribe'){
   const heard=await geminiTranscribeText(piece);
   if(!heard.length)throw new Error('awaaz samajh nahi aayi');
   gateOrThrow(heard.map(w=>({w,start:off,end:off+pieceDur})),trimStart+pieceDur);
   asrStatus('Best AI caption ban raha hai… '+LANG_LABEL[captionLang]+' me likh raha hoon.',-1);
   const converted=await convertWords(heard,captionLang);
   const cleaned=converted.map(w=>captionLang==='hindi'?String(w).trim():cleanWord(w)).filter(Boolean);
   raw=raw.concat(distributeWords(cleaned.length?cleaned:converted,piece,off));
  }else{
   const arr=kind==='flash'?await geminiChunk(piece,captionLang)
                           :await geminiLiteChunk(piece,captionLang);
   const before=raw.length;
   chunkArrToWords(arr,off,raw);
   gateOrThrow(raw.slice(before),off+pieceDur);
  }
 }
 if(!raw.length)throw new Error('awaaz samajh nahi aayi — saaf, tez awaaz wali video try karo');
 gateOrThrow(raw,Math.min(trimEnd,dur())); /* sanitize se PEHLE gate — loop chhup nahi sakta */
 const ws=sanitizeWords(raw,Math.min(trimEnd,dur()));
 gateOrThrow(ws,Math.min(trimEnd,dur()));
 if(!ws.length)throw new Error('awaaz samajh nahi aayi — saaf, tez awaaz wali video try karo');
 return ws;
}
async function transcribeGemini(){
 asrStatus('Caption ban raha hai… awaaz nikaal raha hoon.',-1);
 await new Promise(r=>setTimeout(r,30));
 const full=await extractAudio16k(videoFile);
 if(asrCancel)throw new Error('__cancel__');
 const from=Math.max(0,Math.floor(trimStart*16000));
 const to=Math.min(full.length,Math.ceil(Math.min(trimEnd,full.length/16000)*16000));
 const audio=full.subarray(from,Math.max(from+1600,to));
 const t0=Date.now();
 const tick=setInterval(()=>{
  const sec=Math.round((Date.now()-t0)/1000);
  asrStatus('Best AI caption ban raha hai… awaaz sun raha hai ('+sec+' sec) — bas kuch seconds aur.',-1);
 },1000);
 /* Retry chain: transcribe -> 2 sec baad phir transcribe -> flash -> lite.
    Whisper fallback sirf tab, jab chaaro Best AI koshishein fail ho jayein. */
 const chain=['transcribe','transcribe','flash','lite'];
 let ws=null,lastErr=null;
 try{
  for(let a=0;a<chain.length;a++){
   if(asrCancel)throw new Error('__cancel__');
   if(a===1){asrStatus('Best AI caption ban raha hai… ek baar phir try kar raha hoon.',-1);
    await new Promise(r=>setTimeout(r,2000));}
   else if(a>1)asrStatus('Best AI caption ban raha hai… dusre AI model se try kar raha hoon, thoda time lagega.',-1);
   else asrStatus('Best AI caption ban raha hai… awaaz sun raha hai.',-1);
   try{ws=await transcribeGeminiAttempt(chain[a],audio);break;}
   catch(e){
    if(e&&e.message==='__cancel__')throw e;
    if(e&&/awaaz sunai nahi di|awaaz nahi nikal payi|bahut chhoti/.test(e.message||''))throw e;
    lastErr=e;
   }
  }
 }finally{clearInterval(tick);}
 if(asrCancel)throw new Error('__cancel__');
 if(!ws)throw lastErr||new Error('Best AI caption nahi bana');
 asrStatus('Caption ban gaya — 100%',100);
 return ws;
}
function setModelStatus(txt){const el=$('#modelStatus');if(el)el.textContent=txt;}
function asrStatus(txt,pct){
 const lbl=$('#asrLbl'),bar=$('#asrProg');
 lbl.textContent=txt;
 if(pct===null){bar.hidden=true;}
 else{bar.hidden=false;
  if(pct<0)bar.removeAttribute('value');else bar.value=Math.max(0,Math.min(100,pct));}
}
function pickAsrModel(){
 const sel=$('#asrModel').value;
 if(sel==='fast')return 'Xenova/whisper-tiny';
 return 'Xenova/whisper-base'; /* auto/best: base — tiny Hindi me words dohrata/gadbad karta hai */
}
function loadTransformers(){
 if(transformersPromise)return transformersPromise;
 const urls=[
  'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2/dist/transformers.min.js',
  'https://unpkg.com/@huggingface/transformers@3.5.2/dist/transformers.min.js'];
 transformersPromise=(async()=>{
  let lastErr=null;
  for(const url of urls){
   try{
    const T=await import(url);
    if(T&&T.pipeline&&T.env)return T;
    lastErr=new Error('library adhoori load hui');
   }catch(e){lastErr=e;}
  }
  transformersPromise=null; /* agli baar phir try ho sake */
  throw lastErr||new Error('library load nahi hui');
 })();
 return transformersPromise;
}
function warmModel(){
 if(modelReady||asrPipePromise)return;
 const conn=navigator.connection;
 if(conn&&(conn.saveData||/2g|3g/.test(conn.effectiveType||'')||
   (conn.type&&conn.type!=='wifi'&&conn.type!=='ethernet'))){
  setModelStatus('Caption model video upload par load hoga (pehli baar ~78MB, WiFi best).');return;}
 setModelStatus('⏳ Caption model taiyaar ho raha hai… pehli baar thoda time lagega, phir turant chalega.');
 getAsrPipe(pickAsrModel()).then(()=>{
  modelReady=true;
  setModelStatus('✅ Model ready hai — video upload karte hi caption banega.');
 }).catch(()=>{
  setModelStatus('Caption model video upload par load hoga.');
 });
}
function scheduleWarmModel(){
 const go=()=>warmModel();
 if(window.requestIdleCallback)requestIdleCallback(go,{timeout:4000});
 else setTimeout(go,1800);
}
async function clearModelCache(){
 asrPipe=null;asrModelName='';modelReady=false;
 try{
  if(window.caches){
   const keys=await caches.keys();
   await Promise.all(keys.filter(k=>/transformers/i.test(k)).map(k=>caches.delete(k)));
  }
 }catch(e){}
}
async function createPipeOnce(model){
 const T=await loadTransformers();
 T.env.allowLocalModels=false;
 T.env.allowRemoteModels=true;
 T.env.useBrowserCache=true;
 try{
  const wasm=T.env.backends&&T.env.backends.onnx&&T.env.backends.onnx.wasm;
  if(wasm){
   /* .wasm files yahin se aayein — cross-origin me yahi sabse pakka raasta hai */
   wasm.wasmPaths='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2/dist/';
   wasm.proxy=false;
   wasm.numThreads=window.crossOriginIsolated?
    Math.max(1,Math.min(4,navigator.hardwareConcurrency||2)):1;
  }
 }catch(e){}
 const files={};let shownPct=0;
 const expectedMB=model.includes('base')?78:42; /* q8 kul size approx */
 const pipe=await T.pipeline('automatic-speech-recognition',model,{
  dtype:'q8',device:'wasm',
  progress_callback:p=>{
   if(!p)return;
   if(p.file&&p.status==='progress'&&p.total)files[p.file]={loaded:p.loaded||0,total:p.total};
   else if(p.file&&p.status==='done'&&files[p.file])files[p.file].loaded=files[p.file].total;
   let loaded=0,total=0;
   Object.values(files).forEach(f=>{loaded+=f.loaded;total+=f.total;});
   total=Math.max(total,expectedMB*1048576); /* saari files abhi list me nahi aayi hoti */
   if(loaded>0){
    const pct=Math.max(shownPct,Math.min(99,Math.round(loaded/total*100)));
    shownPct=pct;
    const txt='Model load ho raha hai… '+pct+'% ('+
     (loaded/1048576).toFixed(1)+' / '+(total/1048576).toFixed(1)+' MB) — pehli baar hi hota hai, phir turant chalega.';
    setModelStatus('⏳ '+txt);
    if(asrBusy)asrStatus(txt,pct);
   }else if(p.status==='initiate'||p.status==='download'){
    setModelStatus('⏳ Model load ho raha hai…');
    if(asrBusy)asrStatus('Model load ho raha hai…',-1);
   }
  }});
 return pipe;
}
function getAsrPipe(model){
 if(asrPipe&&asrModelName===model)return Promise.resolve(asrPipe);
 if(asrPipePromise&&asrPipePromiseModel===model)return asrPipePromise;
 asrPipePromiseModel=model;
 asrPipePromise=(async()=>{
  if(asrPipe&&asrPipe.dispose){try{await asrPipe.dispose();}catch(e){}}
  asrPipe=null;asrModelName='';
  try{
   asrPipe=await createPipeOnce(model);
  }catch(e1){
   /* purana kharab cache ho sakta hai — saaf karke ek baar fresh download */
   setModelStatus('⏳ Model dobara fresh load ho raha hai…');
   if(asrBusy)asrStatus('Model dobara fresh load ho raha hai…',-1);
   await clearModelCache();
   asrPipe=await createPipeOnce(model);
  }
  asrModelName=model;modelReady=true;
  setModelStatus('✅ Model ready hai — video upload karte hi caption banega.');
  return asrPipe;
 })();
 asrPipePromise.catch(()=>{asrPipePromise=null;asrPipePromiseModel='';});
 return asrPipePromise;
}
function audioPeak(a){let pk=0;for(let i=0;i<a.length;i+=7){const v=Math.abs(a[i]);if(v>pk)pk=v;}return pk;}
function setDiag(txt){const el=$('#asrDiag');if(el)el.textContent=txt;}
async function resampleTo16k(samples,rate){
 if(rate===16000)return samples;
 const off=new OfflineAudioContext(1,Math.max(1,Math.ceil(samples.length*16000/rate)),16000);
 const buf=off.createBuffer(1,samples.length,rate);
 buf.getChannelData(0).set(samples);
 const src=off.createBufferSource();src.buffer=buf;src.connect(off.destination);src.start();
 return (await off.startRendering()).getChannelData(0).slice();
}
/* decode na ho to video chala kar awaaz pakdo (realtime, sirf fallback) */
async function captureAudioByPlayback(){
 const streamFn=vid.captureStream||vid.mozCaptureStream;
 if(!streamFn)throw new Error('audio nikaalne ka dusra tareeka is browser me nahi hai');
 const AC=window.AudioContext||window.webkitAudioContext;
 const ctx=new AC();
 await ctx.resume();
 vid.currentTime=trimStart;vid.muted=false;vid.volume=1;
 await vid.play().catch(()=>{});
 await new Promise(r=>setTimeout(r,450));
 const stream=streamFn.call(vid);
 if(!stream.getAudioTracks().length){vid.pause();throw new Error('video me audio track nahi mila');}
 const src=ctx.createMediaStreamSource(stream);
 const proc=ctx.createScriptProcessor(4096,1,1);
 const mute=ctx.createGain();mute.gain.value=0;
 const chunks=[];let total=0;
 proc.onaudioprocess=e=>{
  const d=e.inputBuffer.getChannelData(0);
  chunks.push(new Float32Array(d));total+=d.length;
 };
 src.connect(proc);proc.connect(mute);mute.connect(ctx.destination);
 const endT=Math.min(trimEnd,dur());
 vid.currentTime=trimStart;
 await vid.play();
 asrStatus('Audio nikaal raha hai… video chala kar awaaz sun raha hoon, awaaz aayegi, ghabrana mat.',-1);
 await new Promise(resolve=>{
  const iv=setInterval(()=>{
   const span=Math.max(.1,endT-trimStart);
   const pct=Math.min(100,Math.round((vid.currentTime-trimStart)/span*100));
   asrStatus('Audio nikaal raha hai… '+pct+'%',pct);
   if(asrCancel||vid.ended||vid.currentTime>=endT-.1){clearInterval(iv);resolve();}
  },300);
 });
 vid.pause();
 try{proc.disconnect();src.disconnect();}catch(e){}
 const rate=ctx.sampleRate;
 if(ctx.close)try{await ctx.close();}catch(e){}
 if(asrCancel)throw new Error('__cancel__');
 const all=new Float32Array(total);let off=0;
 chunks.forEach(c=>{all.set(c,off);off+=c.length;});
 return resampleTo16k(all,rate);
}
let audioCacheFile=null,audioCachePromise=null;
function extractAudio16k(file){
 if(audioCacheFile===file&&audioCachePromise)return audioCachePromise;
 audioCacheFile=file;
 audioCachePromise=extractAudio16kFresh(file);
 audioCachePromise.catch(()=>{if(audioCacheFile===file){audioCacheFile=null;audioCachePromise=null;}});
 return audioCachePromise;
}
async function extractAudio16kFresh(file){
 let mono=null,decodeErr=null;
 try{
  const buf=await file.arrayBuffer();
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw new Error('is browser me audio support nahi hai');
  let decoded=null,ctx=null;
  try{
   ctx=new AC({sampleRate:16000});
   decoded=await ctx.decodeAudioData(buf.slice(0));
  }catch(e){
   if(ctx&&ctx.close)try{await ctx.close();}catch(_){}
   ctx=new AC();
   decoded=await ctx.decodeAudioData(buf);
  }
  if(ctx&&ctx.close)try{await ctx.close();}catch(e){}
  if(decoded.sampleRate===16000){
   mono=new Float32Array(decoded.length);
   for(let ch=0;ch<decoded.numberOfChannels;ch++){
    const d=decoded.getChannelData(ch);
    for(let i=0;i<d.length;i++)mono[i]+=d[i]/decoded.numberOfChannels;
   }
  }else{
   const off=new OfflineAudioContext(1,Math.max(1,Math.ceil(decoded.duration*16000)),16000);
   const src=off.createBufferSource();src.buffer=decoded;
   src.connect(off.destination);src.start();
   mono=(await off.startRendering()).getChannelData(0).slice();
  }
 }catch(e){decodeErr=e;mono=null;}
 if(!mono||mono.length<1600||audioPeak(mono)<0.0005){
  /* decode fail ya khaali awaaz — dusre tareeke se pakdo */
  try{mono=await captureAudioByPlayback();}
  catch(e){
   if(e&&e.message==='__cancel__')throw e;
   throw new Error('video ki awaaz nahi nikal payi'+(decodeErr?' ('+String(decodeErr.message||decodeErr).slice(0,80)+')':'')+' — dusri video try karo');
  }
 }
 if(!mono||mono.length<1600)throw new Error('video me awaaz bahut chhoti hai');
 const peak=audioPeak(mono);
 setDiag('Audio mil gaya: '+(mono.length/16000).toFixed(1)+' sec • awaaz level '+Math.round(peak*100)+'%');
 if(peak<0.0005)throw new Error('video me awaaz sunai nahi di — awaaz wali video upload karo');
 if(peak<0.9){const g=Math.min(4,0.95/peak);
  for(let i=0;i<mono.length;i++)mono[i]*=g;}
 return mono;
}
function cleanWord(w){
 const base=(typeof captionLang!=='undefined'&&captionLang==='hindi')?String(w):toRoman(String(w));
 return base.replace(/^[.,!?;:"'()\[\]।॥]+|[.,!?;:"'()\[\]।॥]+$/g,'').trim();
}
function chunksToWords(chunks,offset){
 offset=offset||0;
 const out=[];
 (chunks||[]).forEach(ch=>{
  const text=String(ch.text||'').trim();if(!text)return;
  const ts=ch.timestamp||[0,0];
  let start=(+ts[0]||0)+offset,end=(ts[1]===null||ts[1]===undefined)?start+0.5:(+ts[1])+offset;
  if(end<=start)end=start+0.4;
  const parts=text.split(/\s+/).map(cleanWord).filter(Boolean);
  const step=(end-start)/Math.max(1,parts.length);
  parts.forEach((w,i)=>out.push({w,start:+(start+i*step).toFixed(2),
   end:+(start+(i+1)*step).toFixed(2),key:false}));
 });
 out.sort((a,b)=>a.start-b.start);
 for(let i=1;i<out.length;i++)if(out[i].start<out[i-1].end)out[i].start=out[i-1].end;
 out.forEach(w=>{if(w.end<=w.start)w.end=+(w.start+0.25).toFixed(2);});
 return out;
}
function qualityGate(list,duration){
 /* Garbage caption kabhi success nahi: 442-word 'he' loop yahin rukega */
 const dur=duration>0?duration:0;
 if(!list||!list.length)return{ok:false,reason:'caption khaali aaya'};
 if(dur>0&&list.length>dur*4.5)
  return{ok:false,reason:'caption gadbad aaya ('+list.length+' words, video sirf '+dur.toFixed(0)+' sec ki hai)'};
 if(list.length>=8){
  const freq={};let top=0,topWord='';
  list.forEach(w=>{const k=String(w.w||'').toLowerCase().trim();if(!k)return;
   freq[k]=(freq[k]||0)+1;if(freq[k]>top){top=freq[k];topWord=k;}});
  if(top/list.length>0.35)
   return{ok:false,reason:'caption gadbad aaya (ek hi word "'+topWord+'" baar-baar repeat ho raha hai)'};
 }
 if(dur>0){
  for(const w of list){
   if((+w.start||0)>dur+1||(+w.end||0)>dur+1)
    return{ok:false,reason:'caption ki timing video se bahar ja rahi hai'};
  }
 }
 return{ok:true};
}
function gateOrThrow(list,duration){
 const g=qualityGate(list,duration);
 if(!g.ok){const e=new Error(g.reason);e.quality=true;throw e;}
 return list;
}
function sanitizeWords(list,duration){
 /* hallucination safai: garbage token, duration ke bahar, dohraaye words, zyada speed */
 const dur=duration>0?duration:1e9;
 let out=(list||[]).filter(w=>{
  const t=String(w.w||'').trim();if(!t)return false;
  if(/[\u0400-\u04FF\u0590-\u05FF\u0600-\u06FF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/.test(t))return false;
  if(!/[A-Za-z0-9\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF]/.test(t))return false;
  return true;
 }).map(w=>({w:String(w.w).trim(),start:Math.max(0,+w.start||0),
   end:Math.min(dur,+w.end||0),key:!!w.key}))
  .filter(w=>w.start<dur-0.03);
 out.sort((a,b)=>a.start-b.start);
 const dedup=[];let runWord='',runCount=0;
 for(const w of out){
  const k=w.w.toLowerCase();
  if(k===runWord)runCount++;else{runWord=k;runCount=1;}
  if(runCount>2){ /* teesri baar se wahi word = loop, hatao; pehle wale ka end badha do */
   if(dedup.length){const last=dedup[dedup.length-1];last.end=Math.max(last.end,Math.min(dur,w.end,last.start+1));}
   continue;}
  dedup.push(w);
 }
 const capped=[];
 for(const w of dedup){
  let recent=0;
  for(let i=capped.length-1;i>=0&&capped[i].start>w.start-1;i--)recent++;
  if(recent>=4)continue; /* 4 words/sec se zyada = gadbad */
  capped.push(w);
 }
 const maxWords=Math.max(4,Math.ceil(dur*4));
 const final=capped.slice(0,maxWords);
 for(let i=0;i<final.length;i++){
  if(i>0&&final[i].start<final[i-1].end)final[i].start=final[i-1].end;
  if(final[i].end<=final[i].start)final[i].end=Math.min(dur,final[i].start+0.25);
  final[i].start=+final[i].start.toFixed(2);final[i].end=+final[i].end.toFixed(2);
 }
 return final.filter(w=>w.start<dur);
}
function sliceBounds(audio,startIdx,maxLen){
 /* 28s ke tukde; kinara shaant jagah par rakho taaki word na kate */
 let end=Math.min(audio.length,startIdx+maxLen);
 if(end<audio.length){
  const win=1600;let best=end,bestE=Infinity;
  for(let c=end-16000;c<end;c+=win){
   let e=0;for(let i=c;i<Math.min(c+win,audio.length);i+=8)e+=audio[i]*audio[i];
   if(e<bestE){bestE=e;best=c;}
  }
  end=Math.max(startIdx+16000,best);
 }
 return end;
}
async function transcribeWhisper(model){
 asrStatus('Audio nikaal raha hai…',-1);
 await new Promise(r=>setTimeout(r,40));
 const full=await extractAudio16k(videoFile);
 if(asrCancel)throw new Error('__cancel__');
 const sizeTxt=model.includes('base')?'~78MB':'~42MB';
 asrStatus(modelReady?'Model ready hai, caption shuru…':
  'Model load ho raha hai… pehli baar '+sizeTxt+' download hoga (WiFi best), phir turant chalega.',modelReady?-1:0);
 const pipe=await getAsrPipe(model);
 if(asrCancel)throw new Error('__cancel__');
 const from=Math.max(0,Math.floor(trimStart*16000));
 const to=Math.min(full.length,Math.ceil(Math.min(trimEnd,full.length/16000)*16000));
 const audio=full.subarray(from,Math.max(from+1600,to));
 const audioDur=audio.length/16000;
 const lang={english:'english',bengali:'bengali',tamil:'tamil'}[captionLang]||'hindi';
 const t0=Date.now();
 const tick=setInterval(()=>{
  const sec=Math.round((Date.now()-t0)/1000);
  asrStatus('Caption ban raha hai… '+sec+' sec ho gaye — tab band mat karo, awaaz sun kar words likh raha hai.',-1);
 },1000);
 asrStatus('Caption ban raha hai… awaaz sun kar words likh raha hai.',-1);
 let output=null;
 const baseOpts={language:lang,task:'transcribe',chunk_length_s:30,stride_length_s:5};
 const genOpts={temperature:0,do_sample:false,num_beams:1,
  repetition_penalty:1.2,no_repeat_ngram_size:3,
  max_new_tokens:Math.min(448,Math.max(64,Math.ceil(audioDur*7)))};
 try{
  try{output=await pipe(audio,Object.assign({return_timestamps:'word'},baseOpts,genOpts));}
  catch(e1){
   if(asrCancel)throw new Error('__cancel__');
   try{output=await pipe(audio,Object.assign({return_timestamps:true},baseOpts));}
   catch(e2){output=await pipe(audio,baseOpts);}
  }
 }finally{clearInterval(tick);}
 if(asrCancel)throw new Error('__cancel__');
 let ws=chunksToWords(output.chunks,trimStart);
 if(!ws.length&&output.text)
  ws=chunksToWords([{text:output.text,timestamp:[0,audioDur]}],trimStart);
 gateOrThrow(ws,Math.min(trimEnd,dur())); /* garbage yahin reject — success nahi dikhega */
 ws=sanitizeWords(ws,Math.min(trimEnd,dur()));
 gateOrThrow(ws,Math.min(trimEnd,dur()));
 asrStatus('Caption ban gaya — 100%',100);
 return ws;
}
function captionDone(ws,how){
 words=ws;hasCaptioned=true;wordsAutoSpread=false;wordListLimit=120;markKeyWords();renderWordList();
 const mt=$('#manualText');if(mt)mt.value=ws.map(w=>w.w).join(' ');
 seekTo(trimStart);
 asrStatus('Ho gaya! '+ws.length+' words ban gaye'+(how?' ('+how+')':'')+'. Ab style chuno 👇',null);
 note('Caption taiyaar hai! Style chuno, phir Download karo.',true);
 $('#asrFallbackBtn').hidden=true;$('#asrRetryBtn').hidden=true;
 const er=$('#asrError');if(er)er.hidden=true;
 const sh=$('#styleHead');if(sh)sh.scrollIntoView({behavior:'smooth',block:'start'});
 if(hasVideo){
  const pr=vid.play();
  if(pr&&pr.then)pr.then(()=>{$('#playBtn').textContent='⏸';})
   .catch(()=>{$('#playBtn').textContent='▶';markDirty();});
  markDirty();
 }
}
function offerFallbacks(reason){
 asrStatus('Caption is baar sahi nahi bana. 🔄 Dobara Try Karo dabao, ya dusra tareeka use karo.',null);
 const er=$('#asrError');
 if(er){er.hidden=false;er.textContent='⚠️ '+reason;}
 $('#asrRetryBtn').hidden=false;
 $('#asrFallbackBtn').hidden=false;
 const mb=$('#manualBox');if(mb)mb.hidden=false;
 note('Ek tareeka nahi chala to koi baat nahi — 🔄 Dobara Try Karo dabao, ya 🎤 dusra tareeka hai, ya khud text likh kar bhi caption ban jayega.');
}
async function startAutoCaption(){
 if(!videoFile){note('Pehle 📹 Video Upload Karo — caption apne aap ban jayega.');return;}
 if(asrBusy){asrCancel=true;pendingAuto=true;return;}
 asrBusy=true;asrCancel=false;
 const btn=$('#autoBtn');btn.disabled=true;btn.textContent='⏳ Caption ban raha hai…';
 $('#asrCancelBtn').hidden=false;$('#asrFallbackBtn').hidden=true;$('#asrRetryBtn').hidden=true;
 const er=$('#asrError');if(er)er.hidden=true;
 vid.pause();if(hasMusic)musicEl.pause();$('#playBtn').textContent='▶';
 const first=pickAsrModel();
 const attempts=first.includes('base')?[first,'Xenova/whisper-tiny']:
  [first,'Xenova/whisper-base'];
 let lastErr=null;
 try{
  /* 1) Best AI pehle — sabse sahi, seconds me */
  try{
   const ws=await transcribeGemini();
   captionDone(ws,'best AI • '+LANG_LABEL[captionLang]);
  }catch(e){
   if(e&&e.message==='__cancel__')throw e;
   if(e&&/awaaz sunai nahi di|awaaz nahi nikal payi|bahut chhoti/.test(e.message||''))throw e;
   lastErr=e;
   /* 2) Phone ke andar wala model (fallback) — sirf jab Best AI ki saari koshishein fail */
   asrStatus('Best AI is baar nahi chala — phone wale dusre tareeke se caption ban raha hai, thoda time lagega.',-1);
   note('Best AI is baar nahi chala, isliye phone wale dusre tareeke se caption ban raha hai.');
   for(let a=0;a<attempts.length;a++){
    try{
     if(a>0){
      asrStatus('Ek baar phir try kar raha hoon…',-1);
      if(lastErr&&/onnx|session|model|wasm|fetch|network|cache|load/i.test(lastErr.message||''))
       await clearModelCache();
     }
     const ws=await transcribeWhisper(attempts[a]);
     if(!ws.length)throw new Error('awaaz samajh nahi aayi — saaf, tez awaaz wali video try karo');
     if(a<attempts.length-1&&ws.length>12){
      const uniq=new Set(ws.map(w=>w.w.toLowerCase())).size;
      if(uniq/ws.length<0.25)throw new Error('caption gadbad aaya, dusre model se try kar raha hoon');
     }
     captionDone(ws,'dusra tareeka (phone model) — Best AI is baar nahi chala');
     lastErr=null;break;
    }catch(e2){
     if(e2&&e2.message==='__cancel__')throw e2;
     lastErr=e2;
     if(e2&&/awaaz sunai nahi di|awaaz nahi nikal payi|bahut chhoti/.test(e2.message))break;
    }
   }
   if(lastErr&&lastErr.quality){
    /* Garbage caption success nahi hoga — Best AI ek aakhri baar, phir saaf error */
    asrStatus('Caption gadbad aaya tha, isliye Best AI se ek baar phir try kar raha hoon…',-1);
    try{
     const ws2=await transcribeGemini();
     captionDone(ws2,'best AI • '+LANG_LABEL[captionLang]);
     lastErr=null;
    }catch(e3){
     if(e3&&e3.message==='__cancel__')throw e3;
     throw new Error('Caption sahi nahi ban paya — gadbad wala caption nahi lagaya gaya. 🔄 Dobara Try Karo dabao, ya khud text likho.');
    }
   }
   if(lastErr)throw lastErr;
  }
 }catch(err){
  if(err&&err.message==='__cancel__'){
   if(!pendingAuto)asrStatus('Caption rok diya. Dobara 🤖 Caption Banao dabao jab ready ho.',null);
  }else{
   const msg=(err&&err.message)?err.message:String(err);
   offerFallbacks(msg.slice(0,220));
  }
 }
 btn.disabled=false;btn.textContent='🤖 2. Caption Banao';
 $('#asrCancelBtn').hidden=true;asrBusy=false;
 if(pendingAuto){pendingAuto=false;setTimeout(startAutoCaption,350);}
}
$('#autoBtn').onclick=startAutoCaption;
$('#asrRetryBtn').onclick=startAutoCaption;
$('#asrCancelBtn').onclick=()=>{asrCancel=true;speechStop();};
/* ---------- Engine 2: mic se video ki awaaz sun kar ---------- */
let speechActive=false,speechRec=null,speechTimer=null;
function speechStop(){
 if(speechTimer){clearInterval(speechTimer);speechTimer=null;}
 if(speechRec){try{speechRec.onend=null;speechRec.stop();}catch(e){}speechRec=null;}
 speechActive=false;
}
$('#asrFallbackBtn').onclick=()=>{
 if(asrBusy)return;
 if(!videoFile){note('Pehle 📹 Video Upload Karo.');return;}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){offerFallbacks('Is browser me dusra tareeka bhi nahi hai — Chrome me kholo, ya khud text likho.');
  return;}
 asrBusy=true;asrCancel=false;speechActive=true;
 const btn=$('#autoBtn');btn.disabled=true;btn.textContent='🎤 Sun raha hoon…';
 $('#asrCancelBtn').hidden=false;$('#asrFallbackBtn').hidden=true;
 if(hasMusic)musicEl.pause();
 const savedVol=audioState.vol,savedMute=audioState.mute;
 audioState.vol=1;audioState.mute=false;vid.muted=false;vid.volume=1;
 const collected=[];let lastEnd=trimStart,finished=false;
 const rec=new SR();speechRec=rec;
 rec.lang={english:'en-IN',bengali:'bn-IN',tamil:'ta-IN'}[captionLang]||'hi-IN';
 rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;
 asrStatus('🎤 Mic allow karo, speaker ki awaaz TEZ rakho (headphone hatao), shaant jagah rakho. Video chalegi aur caption banta jayega…',-1);
 note('Video speaker se chalegi, mic sunega — awaaz tez rakho.');
 rec.onresult=ev=>{
  for(let i=ev.resultIndex;i<ev.results.length;i++){
   const res=ev.results[i],txt=res[0].transcript.trim();
   if(!txt)continue;
   if(res.isFinal){
    const endT=Math.max(lastEnd+0.3,vid.currentTime);
    const parts=txt.split(/\s+/).map(cleanWord).filter(Boolean);
    const step=(endT-lastEnd)/Math.max(1,parts.length);
    parts.forEach((w,j)=>collected.push({w,
     start:+(lastEnd+j*step).toFixed(2),end:+(lastEnd+(j+1)*step).toFixed(2),key:false}));
    lastEnd=endT;
    words=collected.slice();wordsAutoSpread=false;renderWordList();
    asrStatus('🎤 Sun raha hoon… '+collected.length+' words ho gaye. Video khatm hone do.',-1);
   }else{
    asrStatus('🎤 Sun raha hoon… "'+toRoman(txt).slice(0,60)+'"',-1);
   }
  }
 };
 rec.onerror=ev=>{
  if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){
   finish('Mic ki permission nahi mili — browser me mic Allow karke dobara try karo, ya khud text likho.');
  }else if(ev.error==='network'){
   finish('Net ki dikkat se dusra tareeka ruka — net check karke 🤖 Caption Banao dobara try karo.');
  } /* no-speech / aborted: onend restart sambhal lega */
 };
 rec.onend=()=>{
  if(speechActive&&!finished&&!vid.paused&&vid.currentTime<Math.min(trimEnd,dur())-0.3){
   setTimeout(()=>{if(speechActive&&!finished)try{rec.start();}catch(e){}},300);
  }
 };
 function finish(errMsg){
  if(finished)return;finished=true;
  speechStop();vid.pause();
  audioState.vol=savedVol;audioState.mute=savedMute;
  btn.disabled=false;btn.textContent='🤖 2. Caption Banao';
  $('#asrCancelBtn').hidden=true;asrBusy=false;$('#playBtn').textContent='▶';
  if(asrCancel){asrStatus('Caption rok diya.',null);return;}
  if(collected.length>=2){captionDone(collected,'dusra tareeka');return;}
  offerFallbacks(errMsg||'Awaaz saaf sunai nahi di — speaker tez karke, shaant jagah par dobara try karo, ya khud text likho.');
 }
 vid.currentTime=trimStart;
 const startAll=()=>{
  try{rec.start();}catch(e){}
  vid.play().catch(()=>finish('Video play nahi hui — play dabakar dobara try karo.'));
  $('#playBtn').textContent='⏸';
  speechTimer=setInterval(()=>{
   if(asrCancel){finish();return;}
   if(vid.ended||vid.currentTime>=Math.min(trimEnd,dur())-0.15){
    setTimeout(()=>finish(),700); /* aakhri words aa jayein */
    clearInterval(speechTimer);speechTimer=null;
   }
  },300);
 };
 if(Math.abs(vid.currentTime-trimStart)<0.05)startAll();
 else{const h=()=>{vid.removeEventListener('seeked',h);startAll();};
  vid.addEventListener('seeked',h);setTimeout(()=>{if(!finished&&speechActive&&!speechTimer)startAll();},900);}
};
