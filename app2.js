
'use strict';
/* ---------- fast text sprites (pre-rendered, cached) ---------- */
const spriteCache=new Map();
function fontStr(px,opts){opts=opts||{};return (opts.weight||S.weight||400)+' '+px+'px "'+(opts.font||S.font)+'", Poppins, sans-serif';}
function makeSprite(text,W,opts){
 opts=opts||{};
 const scale=W/720, px=Math.round(S.size*scale*(opts.mul||1));
 const disp=(opts.upper!==undefined?opts.upper:S.upper)?text.toUpperCase():text;
 const glowI=Math.round((opts.glowI!==undefined?opts.glowI:(S.glow?S.glowI:0))*0.55); /* halka glow — text saaf padhe, glow sirf kinare par */
 const glowColor=opts.glowColor||S.glowColor;
 const outlineOn=opts.outline!==undefined?opts.outline:S.outline;
 const depth=opts.depth!==undefined?opts.depth:S.depth;
 const spacing=opts.spacing!==undefined?opts.spacing:S.spacing;
 const key=[disp,opts.font||S.font,opts.weight||S.weight,px,opts.solid||'',S.c1,S.c2,S.stops?JSON.stringify(S.stops):'',S.gradDir,S.fillAlpha,S.accentBar,
  outlineOn,S.outlineW,S.outlineColor,glowI,glowColor,S.glowPasses,opts.shadow,S.shadow,depth,S.depthColor,spacing,
  S.bgBox,S.bgColor,S.bgAlpha,opts.key?(S.keyColor+(S.keySolid?'s':'')):''].join('|');
 if(spriteCache.has(key))return spriteCache.get(key);
 const m=document.createElement('canvas').getContext('2d');
 m.font=fontStr(px,opts);try{m.letterSpacing=(spacing*scale)+'px';}catch(e){}
 let tw=m.measureText(disp).width;
 const maxW=W*0.94;
 let shrink=1;if(tw>maxW)shrink=maxW/tw;
 const fpx=Math.max(10,Math.round(px*shrink));
 m.font=fontStr(fpx,opts);try{m.letterSpacing=(spacing*scale*shrink)+'px';}catch(e){}
 tw=m.measureText(disp).width;
 const pad=Math.ceil((outlineOn?S.outlineW*scale:0)+glowI*scale+depth*scale+18*scale);
 const c=document.createElement('canvas');
 c.width=Math.ceil(tw+pad*2);c.height=Math.ceil(fpx*(opts.tall?1.65:1.35)+pad*2);
 const g=c.getContext('2d');
 g.font=fontStr(fpx,opts);try{g.letterSpacing=(spacing*scale*shrink)+'px';}catch(e){}
 g.textAlign='center';g.textBaseline='middle';
 const cx=c.width/2,cy=c.height/2;
 if(S.bgBox){g.fillStyle=hexA(S.bgColor,S.bgAlpha/100);
  roundRect(g,cx-tw/2-26*scale,cy-fpx*0.72,tw+52*scale,fpx*1.44,26*scale);g.fill();}
 let grad;
 if(S.gradDir==='h')grad=g.createLinearGradient(cx-tw/2,0,cx+tw/2,0);
 else if(S.gradDir==='d')grad=g.createLinearGradient(cx-tw/2,cy-fpx/2,cx+tw/2,cy+fpx/2);
 else grad=g.createLinearGradient(0,cy-fpx/2,0,cy+fpx/2);
 if(opts.solid){grad.addColorStop(0,opts.solid);grad.addColorStop(1,opts.solid);}
 else if(opts.key&&S.keySolid){grad.addColorStop(0,S.keyColor);grad.addColorStop(1,S.keyColor);}
 else if(opts.key){grad.addColorStop(0,'#ffffff');grad.addColorStop(1,S.keyColor);}
 else if(S.stops&&S.stops.length){S.stops.forEach(st=>grad.addColorStop(st[0],st[1]));}
 else{grad.addColorStop(0,S.c1);grad.addColorStop(1,S.c2);}
 g.lineJoin='round';
 if(depth>0){g.fillStyle=S.depthColor||'#000';
  for(let i=Math.round(depth*scale);i>0;i--)g.fillText(disp,cx+i*0.7,cy+i);}
 const wantShadow=opts.shadow!==undefined?opts.shadow:S.shadow;
 g.globalAlpha=Math.max(0,Math.min(1,(S.fillAlpha===undefined?100:S.fillAlpha)/100));
 g.fillStyle=grad;
 /* pehle halki kaali shadow — bright video par bhi akshar saaf padhte hain */
 g.shadowColor='rgba(0,0,0,.62)';g.shadowBlur=10*scale;g.shadowOffsetY=4*scale;g.shadowOffsetX=0;
 g.fillText(disp,cx,cy);
 if(glowI){g.shadowColor=glowColor;g.shadowBlur=glowI*scale;g.shadowOffsetY=0;}
 else if(wantShadow){g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=12*scale;g.shadowOffsetY=5*scale;}
 else{g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0;}
 if(outlineOn){g.strokeStyle=S.outlineColor;g.lineWidth=S.outlineW*scale*shrink;g.strokeText(disp,cx,cy);}
 const passes=glowI?Math.min(2,Math.max(1,S.glowPasses||2)):1;
 for(let i=0;i<passes;i++)g.fillText(disp,cx,cy); /* soft same-color glow, zyada tez nahi */
 g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetY=0;
 g.globalAlpha=1;
 if(S.accentBar){const bw=Math.max(60*scale,tw*.42),bh=Math.max(4,7*scale);
  const bg2=g.createLinearGradient(cx-bw/2,0,cx+bw/2,0);
  bg2.addColorStop(0,'rgba(0,0,0,0)');bg2.addColorStop(.5,S.c2);bg2.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=bg2;roundRect(g,cx-bw/2,cy+fpx*.62,bw,bh,bh/2);g.fill();}
 const spr={c,w:c.width,h:c.height,tw:tw,pad:pad};
 spriteCache.set(key,spr);
 while(spriteCache.size>140)spriteCache.delete(spriteCache.keys().next().value); /* purane hatao, sab nahi */
 return spr;
}
function hexA(hex,a){const n=parseInt(hex.slice(1),16);
 return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';}
function roundRect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);
 g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
/* auto stickers */
const STICKER_MAP=[[/car|gaadi|gadi/i,'🚗'],[/thar|suv|jeep/i,'🚙'],[/paisa|paise|money|rupay|crore|lakh/i,'💰'],
 [/bhagwan|god|ram|shiv|hanuman|krishna|dua|pray/i,'🙏'],[/block|band|nahi|mat/i,'🚫'],[/follow/i,'👉'],
 [/pending|wait|time|der|ghanta/i,'⏳'],[/body|muscle|gym|power/i,'💪'],[/love|pyar|dil/i,'❤️'],
 [/fire|aag|best|mast|badhiya/i,'🔥'],[/king|raja|boss/i,'👑'],[/phone|mobile/i,'📱'],
 [/win|jeet|trophy/i,'🏆'],[/star|famous/i,'⭐'],[/ghar|home/i,'🏠'],[/khana|food/i,'🍔']];
function autoSticker(w){for(const[re,e]of STICKER_MAP)if(re.test(w))return e;return null;}
/* animation transform */
function animTransform(kind,p){ /* p 0..1 progress of phase */
 const e=1-Math.pow(1-p,3);
 switch(kind){
  case 'pop':return{scale:.4+.6*e+(p<1?Math.sin(p*Math.PI)*.12:0),alpha:Math.min(1,p*2.5)};
  case 'bounce':{const b=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;return{scale:.3+.7*b,dy:(1-b)*-.25,alpha:Math.min(1,p*3)};}
  case 'zoom':return{scale:.2+.8*e,alpha:e};
  case 'slideUp':return{dy:(1-e)*.35,alpha:e};
  case 'slideDown':return{dy:-(1-e)*.35,alpha:e};
  case 'slideL':return{dx:-(1-e)*.5,alpha:e};
  case 'slideR':return{dx:(1-e)*.5,alpha:e};
  case 'spin':return{scale:.4+.6*e,rot:(1-e)*-.6,alpha:e};
  case 'blur':return{blur:(1-e)*18,alpha:e,scale:1.15-.15*e};
  case 'fade':return{alpha:e};
  default:return{alpha:1};
 }
}
function drawSprite(spr,x,y,W,tr){
 tr=tr||{};const sc=tr.scale||1;
 ctx.save();
 ctx.globalAlpha=tr.alpha===undefined?1:Math.max(0,Math.min(1,tr.alpha));
 ctx.translate(x+(tr.dx||0)*W,y+(tr.dy||0)*W);
 ctx.rotate((S.rotation*Math.PI/180)+(tr.rot||0));
 if(tr.blur)ctx.filter='blur('+tr.blur+'px)';
 ctx.drawImage(spr.c,-spr.w*sc/2,-spr.h*sc/2,spr.w*sc,spr.h*sc);
 ctx.restore();
}
function phaseTransform(wd,t){
 const inD=.38/(S.animSpeed/100),outD=.28/(S.animSpeed/100);
 const since=t-wd.start,left=wd.end-t;
 if(since<inD&&S.animIn!=='none'&&S.animIn!=='type')return animTransform(S.animIn,Math.max(0,since/inD));
 if(left<outD&&S.animOut!=='none'&&S.animOut!=='type'){
  const tr=animTransform(S.animOut,Math.max(0,1-left/outD));
  return{scale:tr.scale,alpha:tr.alpha,dx:-(tr.dx||0),dy:-(tr.dy||0),rot:-(tr.rot||0),blur:tr.blur};}
 return{alpha:1};
}
const VARY_POS=[[.5,.30],[.32,.48],[.68,.48],[.5,.62],[.5,.20],[.35,.68],[.65,.68],[.5,.45]];
function captionPos(idx,W,H){
 if(S.vary){const p=VARY_POS[idx%VARY_POS.length];return[p[0]*W,p[1]*H];}
 return[S.x*W,S.y*H];
}
function wordIndexAt(t){ /* binary search — hazaaron words par bhi fast */
 let lo=0,hi=words.length-1,ans=-1;
 while(lo<=hi){const mid=(lo+hi)>>1;
  if(words[mid].start<=t){ans=mid;lo=mid+1;}else hi=mid-1;}
 if(ans<0)return -1;
 if(t<words[ans].end)return ans;
 return (t-words[ans].end<.25)?ans:-1; /* gap me last word thodi der */
}
/* ---------- VIP reel styles: huge condensed, soft glow, word-build ---------- */
function vipSprite(w,isCur,W){
 const accent=S.c1;
 if(S.vipMode==='block')
  return makeSprite(w.w,W,{mul:isCur?1.06:1,solid:'#ffffff',glowI:0,shadow:false,depth:0});
 if(S.vipMode==='script'&&isCur)
  return makeSprite(w.w,W,{mul:1.3,font:'Yellowtail',weight:400,solid:accent,glowColor:S.glowColor,tall:true,upper:false,spacing:0,depth:0,shadow:false});
 if(isCur)
  return makeSprite(w.w,W,{mul:1,solid:accent,glowColor:S.glowColor,depth:0,shadow:false});
 return makeSprite(w.w,W,{mul:.60,solid:'#ffffff',glowI:0,shadow:true,depth:0});
}
function drawVipCaption(t,W,H,idx,wd,tr,cx,cy){
 const G=Math.max(2,Math.min(7,S.groupSize||3)),gs=Math.floor(idx/G)*G;
 const group=words.slice(gs,gs+G),scale=W/720,gap=16*scale;
 const rows=[];
 if(S.vipMode==='twoline'){
  const split=Math.max(1,Math.floor(group.length/2));
  rows.push(group.slice(0,split).map((w,i)=>({w,gi:gs+i,small:true})));
  rows.push(group.slice(split).map((w,i)=>({w,gi:gs+split+i,small:false})));
 }else rows.push(group.map((w,i)=>({w,gi:gs+i,small:false})));
 /* sprites pehle banao taaki poori line width me fit ho jaye */
 rows.forEach(row=>row.forEach(it=>{
  it.isCur=it.gi===idx;it.shown=it.gi<=idx;
  it.spr=(S.vipMode==='twoline')
   ? makeSprite(it.w.w,W,{mul:it.small?.42:1,solid:it.small?'#ffffff':S.c1,
      glowI:it.small?0:undefined,glowColor:S.glowColor,shadow:it.small,depth:0,
      spacing:it.small?6:undefined})
   : vipSprite(it.w,it.isCur,W);
 }));
 const adv=it=>it.spr.tw||it.spr.w;
 const rowW=row=>row.reduce((a,it)=>a+adv(it),0)+gap*Math.max(0,row.length-1);
 const fit=Math.min(1,(W*.94)/Math.max(1,...rows.map(rowW)));
 const lineH=S.size*scale*fit;
 rows.forEach((row,r)=>{
  const shownItems=row.filter(it=>it.shown);
  const total=shownItems.length?
   shownItems.reduce((a,it)=>a+adv(it),0)*fit+gap*(shownItems.length-1):0;
  let x=cx-total/2; /* dikhai dene wale words hamesha center me */
  const y=S.vipMode==='twoline'?cy+(r===0?-.52:.42)*lineH:cy;
  if(S.vipMode==='block'){
   const shown=row.filter(it=>it.shown);
   if(shown.length){
    const bw=shown.reduce((a,it)=>a+adv(it),0)*fit+gap*(shown.length-1)+44*scale;
    const bh=S.size*scale*fit*1.16;
    ctx.save();
    ctx.shadowColor=S.glowColor;ctx.shadowBlur=(S.glow?S.glowI*0.3:0)*scale;
    ctx.shadowOffsetY=4*scale;
    const bg=ctx.createLinearGradient(0,y-bh/2,0,y+bh/2);
    bg.addColorStop(0,S.c1);bg.addColorStop(1,S.c2);
    ctx.fillStyle=bg;
    roundRect(ctx,cx-total/2-22*scale,y-bh/2,bw,bh,14*scale);ctx.fill();
    ctx.restore();
   }
  }
  row.forEach(it=>{
   const wpx=adv(it)*fit;
   if(!it.shown)return;
   if(it.shown){
    const baseOff=(S.vipMode!=='twoline'&&!it.isCur)?lineH*.17:0;
    drawSprite(it.spr,x+wpx/2,y+baseOff,W,{
     scale:fit*(it.isCur?(tr.scale||1):1),
     alpha:it.isCur?(tr.alpha===undefined?1:tr.alpha):.97,
     rot:(S.vipMode==='script'&&it.isCur)?-.05:0});
   }
   x+=wpx+gap;
  });
 });
}
function drawCaption(t,W,H,idx){
 if(!words.length){
  if(exporting)return;
  const txt=hasVideo?(asrBusy?'Caption ban raha hai…':'Caption yahan aayega'):'Video upload karo';
  const spr=makeSprite(txt,W,{mul:.5,solid:'#ffffff',glowI:0,shadow:true,depth:0,upper:false});
  drawSprite(spr,W/2,H*.58,W,{alpha:.92});
  return;
 }
 if(idx===undefined)idx=wordIndexAt(t);
 if(idx<0)return;
 const wd=words[idx],[cx,cy]=captionPos(idx,W,H);
 const tr=phaseTransform(wd,t);
 if(S.vipMode){drawVipCaption(t,W,H,idx,wd,tr,cx,cy);return;}
 if(S.mode==='single'){
  let text=wd.w;
  if(S.animIn==='type'){const p=Math.min(1,(t-wd.start)/Math.max(.1,wd.end-wd.start));
   text=text.slice(0,Math.max(1,Math.ceil(text.length*p)));}
  const spr=makeSprite(text,W,{mul:wd.key?1.25:1,key:wd.key});
  drawSprite(spr,cx,cy,W,tr);
  if(S.stickers&&(wd.key||autoSticker(wd.w))){
   const e=autoSticker(wd.w)||'⭐';
   ctx.save();ctx.globalAlpha=tr.alpha===undefined?1:tr.alpha;
   ctx.font=Math.round(S.size*(W/720)*.72)+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';
   const bob=Math.sin(performance.now()/180)*6*(W/720);
   ctx.fillText(e,cx,cy-spr.h/2-S.size*(W/720)*.42+bob);ctx.restore();
  }
  return;
 }
 /* line modes */
 const G=Math.max(3,Math.min(7,S.groupSize||5)),gs=Math.floor(idx/G)*G,group=words.slice(gs,gs+G);
 const lineMul=S.mode==='twoline'?.62:.58;
 const sprites=group.map((w,i)=>{
  const gi=gs+i;
  if(S.mode==='reveal'&&gi>idx)return null;
  return makeSprite(w.w,W,{mul:lineMul*(gi===idx?1.18:1)*(w.key?1.15:1),key:gi===idx||w.key});
 });
 const gap=14*(W/720);
 if(S.mode==='twoline'){
  const half=Math.ceil(sprites.length/2);
  const rows=[sprites.slice(0,half),sprites.slice(half)];
  rows.forEach((row,r)=>{
   const valid=row.filter(Boolean);if(!valid.length)return;
   const total=valid.reduce((a,s)=>a+s.w,0)+gap*(valid.length-1);
   let x=cx-total/2;const y=cy+(r-.5)*(S.size*(W/720)*.95);
   row.forEach(s=>{if(!s)return;drawSprite(s,x+s.w/2,y,W,{alpha:tr.alpha});x+=s.w+gap;});
  });
 }else{
  const valid=sprites.filter(Boolean);
  const total=valid.reduce((a,s)=>a+s.w,0)+gap*(valid.length-1);
  let x=cx-total/2;
  sprites.forEach((s,i)=>{if(!s)return;
   const isCur=gs+i===idx;
   drawSprite(s,x+s.w/2,cy,W,isCur?tr:{alpha:.92});x+=s.w+gap;});
 }
}
function drawTitles(t,W,H){
 titles.forEach(ti=>{
  if(t<ti.start||t>ti.end)return;
  const spr=makeSprite(ti.text,W,{mul:.55});
  drawSprite(spr,ti.x*W,ti.y*H,W,{alpha:1});
 });
}
function drawManualStickers(W,H){
 manualStickers.forEach((s,i)=>{
  ctx.save();
  if(s.img&&s.img.complete&&s.img.naturalWidth){
   const w=s.size*(W/720)*1.6,h=w*s.img.naturalHeight/s.img.naturalWidth;
   ctx.drawImage(s.img,s.x*W-w/2,s.y*H-h/2,w,h);
  }else{
   ctx.font=Math.round(s.size*(W/720))+'px serif';
   ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(s.e||'',s.x*W,s.y*H);
  }
  if(i===selSticker&&!exporting){ctx.strokeStyle='#ffb020';ctx.lineWidth=3;ctx.setLineDash([8,6]);
   const r=s.size*(W/720)*.62;ctx.strokeRect(s.x*W-r,s.y*H-r,r*2,r*2);}
  ctx.restore();
 });
}
/* ---------- video / demo background ---------- */
let _fKey='',_fVal='none';
function filterStr(){ /* memoized; default par 'none' — ctx.filter bilkul nahi lagta, sabse fast */
 const k=S.filter+'|'+S.bright+'|'+S.contrast+'|'+S.sat;
 if(k===_fKey)return _fVal;
 _fKey=k;
 if(S.filter==='none'&&S.bright===100&&S.contrast===100&&S.sat===100)return _fVal='none';
 let f='brightness('+S.bright+'%) contrast('+S.contrast+'%) saturate('+S.sat+'%)';
 if(S.filter==='vivid')f+=' saturate(160%) contrast(110%)';
 else if(S.filter==='warm')f+=' sepia(35%) saturate(130%)';
 else if(S.filter==='cool')f+=' hue-rotate(15deg) saturate(115%)';
 else if(S.filter==='bw')f+=' grayscale(100%)';
 else if(S.filter==='vintage')f+=' sepia(55%) contrast(92%) brightness(105%)';
 return _fVal=f;
}
const blurCanvas=document.createElement('canvas');
const lastGoodCanvas=document.createElement('canvas');
const sampleCanvas=document.createElement('canvas');sampleCanvas.width=32;sampleCanvas.height=32;
let bgFrameCount=0,hasGoodFrame=false;
function frameLooksBlack(){
 try{
  const g=sampleCanvas.getContext('2d',{willReadFrequently:true});
  g.drawImage(cv,0,0,32,32);
  const d=g.getImageData(0,0,32,32).data;let mx=0,sum=0;
  for(let i=0;i<d.length;i+=4){const v=Math.max(d[i],d[i+1],d[i+2]);if(v>mx)mx=v;sum+=v;}
  return mx<14&&(sum/(d.length/4))<4;
 }catch(e){return false;}
}
function videoRect(W,H){
 const vw=vid.videoWidth||9,vh=vid.videoHeight||16;
 const cover=S.fit==='crop'||S.fit==='blur';
 const sc=cover?Math.max(W/vw,H/vh):Math.min(W/vw,H/vh);
 const w=vw*sc,h=vh*sc;return[(W-w)/2,(H-h)/2,w,h];
}
function previewShowsVideoEl(){
 return hasVideo&&!exporting&&S.fit==='crop'&&filterStr()==='none'&&!S.cutout;
}
function syncVideoEl(){
 const box=cv.parentElement;if(!box)return;
 const r=cv.getBoundingClientRect(),b=box.getBoundingClientRect();
 if(r.width<10||r.height<10)return;
 vid.style.left=(r.left-b.left)+'px';vid.style.top=(r.top-b.top)+'px';
 vid.style.width=r.width+'px';vid.style.height=r.height+'px';
}
function drawBackground(W,H,t){
 if(previewShowsVideoEl()&&vid.readyState>=2){
  ctx.clearRect(0,0,W,H); /* asli video peeche dikh rahi hai, caption upar aayega */
  return;
 }
 if(hasVideo&&vid.readyState<2){
  /* video load ho rahi hai — demo scene ya kaala frame mat dikhao */
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#17122a');g.addColorStop(1,'#07060e');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.fillStyle='rgba(255,233,168,.92)';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='800 '+Math.round(W*.045)+'px Poppins, sans-serif';
  ctx.fillText('Video load ho rahi hai…',W/2,H*.5);ctx.restore();
 }else if(hasVideo&&vid.readyState>=2){
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  const fs=filterStr();
  if(S.fit==='blur'){
   /* blur background chhote canvas se scale-up — full-frame blur filter se ~10x fast */
   const bw=72,bh=Math.max(72,Math.round(72*H/W));
   if(blurCanvas.width!==bw||blurCanvas.height!==bh){blurCanvas.width=bw;blurCanvas.height=bh;}
   const bg=blurCanvas.getContext('2d');
   const bsc=Math.max(bw/vid.videoWidth,bh/vid.videoHeight);
   bg.drawImage(vid,(bw-vid.videoWidth*bsc)/2,(bh-vid.videoHeight*bsc)/2,vid.videoWidth*bsc,vid.videoHeight*bsc);
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.drawImage(blurCanvas,0,0,W,H);
   ctx.fillStyle='rgba(0,0,0,.32)';ctx.fillRect(0,0,W,H);
   if(fs!=='none')ctx.filter=fs;
   const sc=Math.min(W/vid.videoWidth,H/vid.videoHeight);
   const w=vid.videoWidth*sc,h=vid.videoHeight*sc;
   ctx.drawImage(vid,(W-w)/2,(H-h)/2,w,h);
  }else{
   if(fs!=='none')ctx.filter=fs;
   const[x,y,w,h]=videoRect(W,H);ctx.drawImage(vid,x,y,w,h);
  }
  ctx.restore();
  if(!exporting&&!previewShowsVideoEl()){
   bgFrameCount++;
   if(bgFrameCount%15===0||!hasGoodFrame){
    if(frameLooksBlack()){
     /* Kuch browser paused/seek par kaala frame dete hain — aakhri sahi frame dikhao */
     if(hasGoodFrame)ctx.drawImage(lastGoodCanvas,0,0,W,H);
     markDirty();
    }else{
     if(lastGoodCanvas.width!==W||lastGoodCanvas.height!==H){
      lastGoodCanvas.width=W;lastGoodCanvas.height=H;}
     lastGoodCanvas.getContext('2d').drawImage(cv,0,0);
     hasGoodFrame=true;
    }
   }
  }
 }else{
  /* animated demo scene */
  const g=ctx.createLinearGradient(0,0,W,H);
  const hue=(t*14)%360;
  g.addColorStop(0,'hsl('+hue+',65%,16%)');g.addColorStop(.55,'hsl('+((hue+70)%360)+',70%,10%)');
  g.addColorStop(1,'hsl('+((hue+150)%360)+',75%,18%)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=.5;
  for(let i=0;i<7;i++){
   const bx=W*(.12+.13*i)+Math.sin(t*.7+i*1.7)*30*(W/720);
   const by=H*.78-((t*40+i*170)%(H*.75));
   ctx.beginPath();ctx.arc(bx,by,(16+i*7)*(W/720),0,7);
   ctx.fillStyle='hsla('+((hue+i*45)%360)+',90%,65%,.35)';ctx.fill();
  }
  ctx.restore();
  /* demo person silhouette so cutout idea is visible */
  ctx.save();ctx.fillStyle='rgba(0,0,0,.55)';
  ctx.beginPath();ctx.arc(W/2,H*.80,W*.17,0,7);ctx.fill();
  ctx.beginPath();ctx.ellipse(W/2,H*1.08,W*.34,H*.24,0,0,7);ctx.fill();ctx.restore();
 }
}
