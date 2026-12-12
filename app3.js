
'use strict';
/* ---------- cutout (MediaPipe selfie segmentation, lazy + low-res) ---------- */
let seg=null,segReady=false,segBusy=false,segMask=null,segFail=false,frameNo=0;
const segCanvas=document.createElement('canvas');segCanvas.width=256;segCanvas.height=256;
const personCanvas=document.createElement('canvas');
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');
 s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
async function initCutout(){
 if(seg||segFail)return;
 const n=$('#cutoutNote');n.textContent='Cutout load ho raha hai… pehli baar 5-10 second lag sakte hain.';
 try{
  await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/selfie_segmentation.js');
  seg=new SelfieSegmentation({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/'+f});
  seg.setOptions({modelSelection:1});
  seg.onResults(r=>{segMask=r.segmentationMask;segReady=true;segBusy=false;markDirty();});
  await seg.initialize();
  n.textContent='Cutout ON hai — text insaan ke peeche jayega. Face bada ho to text size bada rakho.';
  n.classList.add('oknote');
 }catch(e){segFail=true;S.cutout=false;$('#cutoutTgl').checked=false;
  n.textContent='Is phone/browser par cutout load nahi hua — text upar hi rahega, baaki sab chalega. Position Upar/Neeche karke face bacha sakte ho.';}
}
$('#cutoutTgl').addEventListener('change',e=>{
 S.cutout=e.target.checked;
 if(S.cutout){if(!hasVideo)note('Cutout asli video par kaam karega — pehle video upload karo. Demo me text upar dikhega.');
  initCutout();}
 else{$('#cutoutNote').textContent='Cutout band hai — text video ke upar aayega.';$('#cutoutNote').classList.remove('oknote');}
});
$('#cutoutPreset').onclick=()=>{
 Object.assign(S,{size:190,x:.5,y:.42,vary:false,mode:'single'});
 $('#cutoutTgl').checked=true;S.cutout=true;initCutout();syncUI();
 note('Cutout setting lag gayi — bada text beech me, insaan ke peeche.',true);
};
function drawPersonCutout(W,H){
 if(!segMask)return false;
 if(personCanvas.width!==W||personCanvas.height!==H){personCanvas.width=W;personCanvas.height=H;}
 const p=personCanvas.getContext('2d');
 p.clearRect(0,0,W,H);
 const fs=filterStr();p.filter=fs;
 const[x,y,w,h]=videoRect(W,H);
 p.drawImage(vid,x,y,w,h);
 p.globalCompositeOperation='destination-in';
 p.filter='none'; /* mask pehle se chhota hai, scale-up se kinare khud soft ho jate hain */
 p.drawImage(segMask,x,y,w,h);
 p.globalCompositeOperation='source-over';
 ctx.drawImage(personCanvas,0,0);
 return true;
}
/* ---------- main render loop (fast: idle par draw skip, adaptive preview) ---------- */
function fmt(t){t=Math.max(0,t||0);return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');}
let lastWordIdx=-1,lastFrameT=performance.now(),frameEMA=16,adaptCount=0,lastIdleDraw=0;
const seekEl=$('#seek'),timeEl=$('#timeLbl');
function drawSafeGuides(W,H){
 ctx.save();ctx.strokeStyle='rgba(255,176,32,.85)';ctx.lineWidth=Math.max(2,W/360);ctx.setLineDash([10,8]);
 ctx.strokeRect(W*.06,H*.10,W*.88,H*.72); /* reel UI se bacha hua area */
 ctx.setLineDash([]);ctx.fillStyle='rgba(255,176,32,.9)';
 ctx.font='700 '+Math.round(W*.032)+'px Poppins,sans-serif';ctx.textAlign='center';
 ctx.fillText('SAFE AREA',W/2,H*.085);ctx.restore();
}
function loop(){
 requestAnimationFrame(loop);
 const frameStart=performance.now();
 const playing=exporting||(hasVideo?!vid.paused:demoPlaying);
 if(!playing&&!needsDraw){
  /* paused preview: frame der se aaye to aadhe sec me ek baar phir draw (kala frame na rahe) */
  if(hasVideo&&vid.readyState>=2&&frameStart-lastIdleDraw>500){lastIdleDraw=frameStart;lastFrameT=frameStart;}
  else{lastFrameT=frameStart;return;}
 }
 needsDraw=false;
 frameNo++;
 const W=cv.width,H=cv.height,t=now();
 if(hasVideo&&!exporting&&!vid.paused&&vid.currentTime>=Math.min(trimEnd,dur())){
  vid.currentTime=trimStart;}
 applyAudio(t);
 drawBackground(W,H,t);
 const idx=wordIndexAt(t);
 drawCaption(t,W,H,idx);drawTitles(t,W,H);drawManualStickers(W,H);
 if(S.cutout&&hasVideo&&segReady&&segMask)drawPersonCutout(W,H);
 if(safeGuides&&!exporting)drawSafeGuides(W,H);
 if(S.cutout&&hasVideo&&seg&&!segBusy&&vid.readyState>=2&&frameNo%(exporting?3:2)===0){
  segBusy=true;
  const g=segCanvas.getContext('2d');
  const vw=vid.videoWidth,vh=vid.videoHeight,sc=256/Math.max(vw,vh);
  const sw=Math.round(vw*sc),sh=Math.round(vh*sc);
  if(segCanvas.width!==sw||segCanvas.height!==sh){segCanvas.width=sw;segCanvas.height=sh;}
  g.drawImage(vid,0,0,sw,sh);
  seg.send({image:segCanvas}).catch(()=>{segBusy=false;});
 }
 if(frameNo%30===0)syncVideoEl();
 if(frameNo%6===0||!playing){
  const d=dur();
  if(document.activeElement!==seekEl)seekEl.value=d?Math.round(t/d*1000):0;
  timeEl.textContent=fmt(t)+' / '+fmt(d);
  if(idx!==lastWordIdx){lastWordIdx=idx;
   $$('#wordList .word').forEach((r,i)=>r.classList.toggle('cur',i===idx));}
 }
 /* adaptive preview quality: slow phone par khud halka, fast par sharp */
 if(playing&&hasVideo&&!exporting){
  frameEMA=frameEMA*.92+(frameStart-lastFrameT)*.08;
  if(++adaptCount>=120){adaptCount=0;
   if(frameEMA>30&&previewW>360){previewW-=90;setCanvasSize(previewW);}
   else if(frameEMA<17.5&&previewW<540){previewW+=90;setCanvasSize(previewW);}
  }
 }
 lastFrameT=frameStart;
}
/* ---------- audio (values cached — har frame DOM query nahi) ---------- */
let audioCtx=null,audioDest=null,gainNode=null,musicGain=null,hasMusic=false;
const musicEl=$('#music');
const audioState={vol:1,mute:false,fadeIn:0,fadeOut:0,musicVol:.25};
function ensureAudio(){
 if(audioCtx)return;
 try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  const src=audioCtx.createMediaElementSource(vid);
  gainNode=audioCtx.createGain();audioDest=audioCtx.createMediaStreamDestination();
  src.connect(gainNode);gainNode.connect(audioCtx.destination);gainNode.connect(audioDest);
  const msrc=audioCtx.createMediaElementSource(musicEl);
  musicGain=audioCtx.createGain();musicGain.gain.value=audioState.musicVol;
  msrc.connect(musicGain);musicGain.connect(audioCtx.destination);musicGain.connect(audioDest);
 }catch(e){audioCtx=null;}
}
function applyAudio(t){
 let v=audioState.mute?0:audioState.vol;
 const fi=audioState.fadeIn,fo=audioState.fadeOut,end=Math.min(trimEnd,dur());
 if(fi>0&&t-trimStart<fi)v*=Math.max(0,(t-trimStart)/fi);
 if(fo>0&&end-t<fo)v*=Math.max(0,(end-t)/fo);
 if(gainNode)gainNode.gain.value=v;else if(hasVideo)vid.volume=Math.min(1,v);
}
/* ---------- upload / transport ---------- */
const drop=$('#drop'),fileIn=$('#fileIn');
drop.onclick=()=>fileIn.click();
['dragover','dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{
 e.preventDefault();drop.classList.toggle('drag',ev==='dragover');
 if(ev==='drop'&&e.dataTransfer.files[0])loadVideo(e.dataTransfer.files[0]);}));
fileIn.onchange=()=>{if(fileIn.files[0])loadVideo(fileIn.files[0]);};
let videoURL=null;
function loadVideo(file){
 videoFile=file;hasVideo=true;hasCaptioned=false;hasGoodFrame=false;
 audioCacheFile=null;audioCachePromise=null;
 words=[];wordsAutoSpread=false;wordListLimit=120;renderWordList();setDiag('');
 const er=$('#asrError');if(er)er.hidden=true;
 if(videoURL)URL.revokeObjectURL(videoURL);
 videoURL=URL.createObjectURL(file);vid.src=videoURL;
 vid.onloadedmetadata=()=>{
  trimStart=0;trimEnd=vid.duration;
  const ts=$('#trimStart'),te=$('#trimEnd');
  ts.max=vid.duration;te.max=vid.duration;ts.value=0;te.value=vid.duration;
  ts.nextElementSibling.textContent='0s';te.nextElementSibling.textContent=vid.duration.toFixed(1)+'s';
  setCanvasSize(previewW);
  try{vid.currentTime=Math.min(0.05,vid.duration/10);}catch(e){}
  /* muted play-pause se pehla asli frame screen par aa jata hai (kaala frame nahi) */
  try{
   const wasMuted=vid.muted;vid.muted=true;
   const pr=vid.play();
   const settle=()=>{vid.pause();vid.muted=wasMuted;markDirty();};
   if(pr&&pr.then)pr.then(()=>setTimeout(settle,120)).catch(()=>{vid.muted=wasMuted;markDirty();});
   else setTimeout(settle,120);
  }catch(e){}
  $('#fileLbl').textContent='✅ '+file.name+' • '+fmt(vid.duration);
  note('Video lag gayi! Caption apne aap ban raha hai…',true);
  markDirty();
  startAutoCaption();
 };
 vid.onerror=()=>{
  note('Ye video file khul nahi payi — dusri video (MP4) try karo.');
  offerFallbacks('Video file browser me khul nahi payi. MP4 format wali video try karo.');
 };
}
$('#playBtn').onclick=()=>{
 ensureAudio();if(audioCtx)audioCtx.resume();
 if(hasVideo){
  if(vid.paused){vid.play();$('#playBtn').textContent='⏸';
   if(hasMusic)musicEl.play().catch(()=>{});}
  else{vid.pause();$('#playBtn').textContent='▶';musicEl.pause();}
 }
 else{demoPlaying=!demoPlaying;
  if(demoPlaying)demoT0=performance.now();else demoOffset=now();
  $('#playBtn').textContent=demoPlaying?'⏸':'▶';}
 markDirty();
};
$('#seek').addEventListener('input',e=>{seekTo(+e.target.value/1000*dur());markDirty();});
vid.addEventListener('seeked',markDirty);
vid.addEventListener('loadeddata',markDirty);
vid.addEventListener('canplay',markDirty);
vid.addEventListener('playing',markDirty);
vid.addEventListener('timeupdate',()=>{if(vid.paused)markDirty();});
/* drag text / stickers on preview */
let dragging=null;
function canvasPos(e){const r=cv.getBoundingClientRect();
 return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];}
cv.addEventListener('pointerdown',e=>{
 const[x,y]=canvasPos(e);cv.setPointerCapture(e.pointerId);
 let best=-1,bd=1e9;
 manualStickers.forEach((s,i)=>{const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;best=i;}});
 if(best>=0&&bd<.16){selSticker=best;dragging={type:'sticker',i:best};
  $('#stickerSize').value=manualStickers[best].size;}
 else dragging={type:'text'};
});
cv.addEventListener('pointermove',e=>{
 if(!dragging)return;const[x,y]=canvasPos(e);
 if(dragging.type==='sticker'){manualStickers[dragging.i].x=x;manualStickers[dragging.i].y=y;}
 else{S.x=Math.max(.05,Math.min(.95,x));S.y=Math.max(.05,Math.min(.95,y));S.vary=false;}
 markDirty(); /* drag ke beech syncUI nahi — bilkul smooth */
});
cv.addEventListener('pointerup',()=>{dragging=null;syncUI();markDirty();});
$('#stickerSize').addEventListener('input',e=>{
 e.target.nextElementSibling.textContent=e.target.value;
 if(selSticker>=0&&manualStickers[selSticker])manualStickers[selSticker].size=+e.target.value;});
$('#delSticker').onclick=()=>{if(selSticker>=0){manualStickers.splice(selSticker,1);selSticker=-1;}};
/* titles */
function renderTitles(){
 const box=$('#titleList');box.innerHTML='';
 titles.forEach((ti,i)=>{
  const d=document.createElement('div');d.className='titleItem';
  d.innerHTML='<b></b> <span class="small">'+ti.start+'s – '+ti.end+'s</span>'+
   '<div class="row"><label>Upar/Neeche</label><input type="range" min="5" max="95" value="'+Math.round(ti.y*100)+'"></div>'+
   '<button class="ghost">Title Hatao</button>';
  d.querySelector('b').textContent=ti.text;
  d.querySelector('input').oninput=e=>ti.y=+e.target.value/100;
  d.querySelector('button').onclick=()=>{titles.splice(i,1);renderTitles();};
  box.appendChild(d);
 });
}
$('#addTitle').onclick=()=>{
 const text=$('#titleText').value.trim();if(!text){note('Title ka text likho pehle.');return;}
 titles.push({text,start:+$('#titleStart').value||0,end:+$('#titleEnd').value||3,x:.5,y:.14});
 renderTitles();note('Title lag gaya!',true);
};
/* my presets (session + file) */
function renderMyPresets(){
 const box=$('#myPresets');box.innerHTML='';
 myPresets.forEach((p,i)=>{const b=document.createElement('button');b.className='chip';
  b.textContent='⭐ Meri Style '+(i+1);
  b.onclick=()=>{Object.assign(S,JSON.parse(JSON.stringify(p)));syncUI();};
  box.appendChild(b);});
}
$('#savePreset').onclick=()=>{
 const copy=JSON.parse(JSON.stringify(S));myPresets.push(copy);renderMyPresets();
 download(new Blob([JSON.stringify(copy,null,2)],{type:'application/json'}),'meri-caption-style.json');
 note('Style save ho gayi aur file bhi download ho gayi — agli baar file khol kar wahi style la sakte ho.',true);
};
$('#presetFileBtn').onclick=()=>$('#presetFile').click();
$('#presetFile').onchange=async()=>{
 const f=$('#presetFile').files[0];if(!f)return;
 try{const p=JSON.parse(await f.text());Object.assign(S,p);syncUI();note('Style file lag gayi!',true);}
 catch(e){note('Ye style file sahi nahi lagi.');}
};
/* trim / speed / volume outputs */
[['#trimStart',v=>{trimStart=+v;}],['#trimEnd',v=>{trimEnd=+v;}],
 ['#vol',v=>{audioState.vol=+v/100;}],['#fadeIn',v=>{audioState.fadeIn=+v;}],
 ['#fadeOut',v=>{audioState.fadeOut=+v;}]].forEach(([id,fn])=>{
 $(id).addEventListener('input',e=>{fn(e.target.value);
  e.target.nextElementSibling.textContent=e.target.value+(id==='#vol'?'%':'s');markDirty();});
});
$('#muteTgl').addEventListener('change',e=>{audioState.mute=e.target.checked;markDirty();});
$('#speedSel').onchange=e=>{vid.playbackRate=+e.target.value;};
/* background music */
$('#musicBtn').onclick=()=>$('#musicFile').click();
$('#musicFile').onchange=()=>{
 const f=$('#musicFile').files[0];if(!f)return;
 ensureAudio();if(audioCtx)audioCtx.resume();
 musicEl.src=URL.createObjectURL(f);hasMusic=true;
 $('#musicLbl').textContent='🎵 '+f.name+' — video play karte hi music chalega, export me bhi aayega.';
 note('Music lag gaya! Volume slider se halka-tez karo.',true);
 if(hasVideo&&!vid.paused)musicEl.play().catch(()=>{});
};
$('#musicVol').addEventListener('input',e=>{
 audioState.musicVol=+e.target.value/100;
 e.target.nextElementSibling.textContent=e.target.value+'%';
 if(musicGain)musicGain.gain.value=audioState.musicVol;
 else musicEl.volume=audioState.musicVol;
});
/* logo / photo overlay */
$('#logoBtn').onclick=()=>$('#logoFile').click();
$('#logoFile').onchange=()=>{
 const f=$('#logoFile').files[0];if(!f)return;
 const img=new Image();
 img.onload=()=>{manualStickers.push({img,x:.82,y:.12,size:110});
  selSticker=manualStickers.length-1;$('#stickerSize').value=110;markDirty();
  note('Logo lag gaya — preview par drag karke jagah badlo, size slider se chhota-bada karo.',true);};
 img.src=URL.createObjectURL(f);
};
/* ---------- export ---------- */
let lastDownloadUrl=null;
function fmtFileSize(n){
 if(n>=1048576)return (n/1048576).toFixed(1)+' MB';
 if(n>=1024)return Math.round(n/1024)+' KB';
 return n+' bytes';
}
function exportProgress(pct,msg){
 const p=Math.max(0,Math.min(100,Math.round(pct)));
 const bar=$('#expProg');bar.hidden=false;bar.value=p;
 $('#expLbl').textContent=msg||('Video ban rahi hai… '+p+'% — tab band mat karo.');
 $('#exportBtn').textContent='⏳ Video ban rahi hai… '+p+'%';
}
$('#cancelExport').onclick=()=>{
 if(!exporting)return;
 exportCancel=true;
 $('#expLbl').textContent='Export rok raha hoon…';
};
$('#exportBtn').onclick=async()=>{
 if(exporting)return;
 /* Turant visible jawab — koi await se pehle, taaki click kabhi khaali na lage */
 if(!hasVideo){
  $('#expLbl').textContent='⚠️ Pehle upar 📹 Video Upload Karo, phir Download dabao.';
  note('Pehle 📹 Video Upload Karo, phir Download dabao.');
  const d=$('#drop');if(d)d.scrollIntoView({behavior:'smooth',block:'center'});
  return;
 }
 exporting=true;exportCancel=false;
 const btn=$('#exportBtn'),readyLink=$('#dlReady');
 btn.disabled=true;
 $('#cancelExport').hidden=false;
 readyLink.hidden=true;
 if(lastDownloadUrl){try{URL.revokeObjectURL(lastDownloadUrl);}catch(e){}lastDownloadUrl=null;}
 exportProgress(0,'Video ban rahi hai… 0% — taiyaari ho rahi hai, tab band mat karo.');
 let rec=null,iv=null,finished=false,stalled=false,mime='';
 const chunks=[];
 const start=trimStart,end=Math.min(trimEnd,dur()),total=Math.max(.1,end-start);
 function cleanup(keepProgress){
  if(iv){clearInterval(iv);iv=null;}
  exporting=false;setCanvasSize(previewW);markDirty();
  if(!keepProgress)$('#expProg').hidden=true;
  $('#cancelExport').hidden=true;
  btn.disabled=false;btn.textContent='⬇️ Video Download Karo';
  $('#playBtn').textContent='▶';
 }
 function fail(msg){
  if(finished)return;finished=true;
  try{vid.pause();musicEl.pause();}catch(e){}
  cleanup(false);
  $('#expLbl').textContent=msg;
  note(msg);
 }
 try{
  ensureAudio();
  if(audioCtx){
   try{await Promise.race([audioCtx.resume(),
    new Promise(r=>setTimeout(r,1500))]);}catch(e){}
  }
  if(exportCancel){fail('Export rok diya gaya.');return;}
  try{
   await Promise.race([
    Promise.all([document.fonts.load('400 100px Anton'),
     document.fonts.load('400 100px Yellowtail'),
     document.fonts.load((S.weight||400)+' 100px "'+S.font+'"')]),
    new Promise(r=>setTimeout(r,2500))]);
   spriteCache.clear();
  }catch(e){}
  if(exportCancel){fail('Export rok diya gaya.');return;}
  if(!window.MediaRecorder||!cv.captureStream){
   fail('Is browser me video download nahi hota — Chrome me kholo.');return;
  }
  const q=+$('#quality').value,fps=+$('#expFps').value;
  const small=$('#expBitrate').value==='small';
  setCanvasSize(Math.min(q,1080));markDirty();
  const stream=cv.captureStream(fps);
  /* original awaaz: pehle WebAudio wala rasta, na mile to video ka apna audio track */
  let audioTracks=[];
  if(audioDest)audioTracks=audioDest.stream.getAudioTracks();
  if(!audioTracks.length){
   try{
    const vs=(vid.captureStream||vid.mozCaptureStream).call(vid);
    audioTracks=vs.getAudioTracks();
   }catch(e){}
  }
  audioTracks.forEach(tr=>{try{stream.addTrack(tr);}catch(e){}});
  const bps=small?(q>=1080?5000000:3000000):(q>=1080?12000000:7000000);
  const mimes=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4;codecs=avc1','video/mp4',
   'video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm',''];
  for(const m of mimes){
   if(m&&MediaRecorder.isTypeSupported&&!MediaRecorder.isTypeSupported(m))continue;
   try{
    rec=new MediaRecorder(stream,m?{mimeType:m,videoBitsPerSecond:bps}
     :{videoBitsPerSecond:bps});
    mime=rec.mimeType||m;break;
   }catch(e){rec=null;}
  }
  if(!rec){fail('Is browser me video recording support nahi hai — Chrome me kholo.');return;}
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onerror=()=>fail('Video banne me dikkat aayi — dobara Download dabao.');
  rec.onstop=()=>{
   if(finished)return;finished=true;
   try{vid.pause();musicEl.pause();}catch(e){}
   if(exportCancel){cleanup(false);$('#expLbl').textContent='Export rok diya gaya.';return;}
   const blob=new Blob(chunks,{type:mime||'video/webm'});
   if(!blob.size){
    cleanup(false);
    $('#expLbl').textContent='Video khaali bani — ek baar ▶ Play dabakar phir Download try karo.';
    return;
   }
   const ext=(mime.indexOf('mp4')>=0)?'mp4':'webm';
   const name='premium-caption-video.'+ext;
   lastDownloadUrl=URL.createObjectURL(blob);
   readyLink.href=lastDownloadUrl;
   readyLink.download=name;
   readyLink.textContent='✅ Download ready hai — yahan tap karo ('+fmtFileSize(blob.size)+' '+ext.toUpperCase()+')';
   readyLink.hidden=false;
   exportProgress(100,(stalled?'Video beech me ruk gayi thi, jitni bani wo ready hai. ':'Ho gaya! 🎉 Bina watermark video ready hai ')+'('+fmtFileSize(blob.size)+'). Download apne aap shuru na ho to neeche wale hare button par tap karo.');
   cleanup(true);
   /* auto-download try karo; block ho jaye to upar wala link hamesha rahega */
   try{
    const a=document.createElement('a');
    a.href=lastDownloadUrl;a.download=name;
    document.body.appendChild(a);a.click();a.remove();
   }catch(e){}
   note('Video taiyaar hai, bina watermark! Download ready wala button neeche hai.',true);
   setTimeout(()=>readyLink.scrollIntoView({behavior:'smooth',block:'center'}),150);
  };
  vid.pause();musicEl.pause();
  exportProgress(0,'Video ban rahi hai… 0% — pehla frame pakad raha hoon.');
  /* pehla asli frame canvas par aa jaye tabhi recording shuru — kaali video nahi banegi */
  if(vid.readyState<2){
   try{vid.load();}catch(e){}
   await new Promise(r=>{
    const h=()=>{vid.removeEventListener('canplay',h);vid.removeEventListener('loadeddata',h);r();};
    vid.addEventListener('canplay',h);vid.addEventListener('loadeddata',h);
    setTimeout(r,5000);
   });
  }
  if(exportCancel){fail('Export rok diya gaya.');return;}
  if(vid.readyState<2){
   fail('Video ka frame nahi aaya — ek baar ▶ Play dabakar phir Download try karo.');return;
  }
  try{vid.currentTime=start;}catch(e){}
  await new Promise(r=>{
   const h=()=>{vid.removeEventListener('seeked',h);r();};
   vid.addEventListener('seeked',h);setTimeout(r,2000);
  });
  if(vid.requestVideoFrameCallback){
   await Promise.race([
    new Promise(r=>{try{vid.requestVideoFrameCallback(()=>r());}catch(e){r();}}),
    new Promise(r=>setTimeout(r,1200))]);
  }
  markDirty();
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  markDirty();
  await new Promise(r=>requestAnimationFrame(r));
  /* canvas par kuch draw hua hai ya nahi — bilkul kaala ho to ek baar aur frame lo.
     (Asli video ka pehla frame andhera ho sakta hai, isliye is par rokte nahi.) */
  try{
   const px=ctx.getImageData(0,0,cv.width,cv.height).data;
   let bright=0;
   for(let i=0;i<px.length;i+=4096)bright=Math.max(bright,px[i],px[i+1],px[i+2]);
   if(bright<10){
    await new Promise(r=>setTimeout(r,500));
    markDirty();
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   }
  }catch(e){}
  if(exportCancel){fail('Export rok diya gaya.');return;}
  rec.start(250);
  try{await vid.play();$('#playBtn').textContent='⏸';}
  catch(e){
   exportCancel=true;
   try{rec.stop();}catch(_){}
   fail('Video play nahi hui — ek baar ▶ Play dabakar phir Download try karo.');
   return;
  }
  if(hasMusic){musicEl.currentTime=0;musicEl.play().catch(()=>{});}
  exportProgress(0);
  const t0=Date.now();
  let lastT=vid.currentTime,lastAdvance=Date.now();
  iv=setInterval(()=>{
   const p=Math.min(100,Math.max(0,(vid.currentTime-start)/total*100));
   exportProgress(p);
   if(Math.abs(vid.currentTime-lastT)>0.02){lastT=vid.currentTime;lastAdvance=Date.now();}
   const tooLong=Date.now()-t0>(total+25)*1000;
   if(!exportCancel&&!vid.ended&&vid.currentTime<end&&Date.now()-lastAdvance>8000)stalled=true;
   if(vid.currentTime>=end||vid.ended||exportCancel||tooLong||stalled){
    if(iv){clearInterval(iv);iv=null;}
    try{vid.pause();musicEl.pause();}catch(e){}
    if(rec&&rec.state!=='inactive'){try{rec.stop();}catch(e){fail('Video rokne me dikkat aayi — dobara try karo.');}}
    else if(!finished)fail('Video banne me dikkat aayi — dobara Download dabao.');
   }
  },150);
 }catch(e){
  fail('Video banne me dikkat aayi — dobara Download dabao.');
 }
};
/* project save / open (file me — video alag se upload hogi) */
$('#saveProject').onclick=()=>{
 const proj={v:1,S:JSON.parse(JSON.stringify(S)),words,titles,
  stickers:manualStickers.filter(s=>!s.img),trimStart,trimEnd:trimEnd>1e8?null:trimEnd};
 download(new Blob([JSON.stringify(proj,null,2)],{type:'application/json'}),'caption-project.json');
 note('Project save ho gaya!',true);
};
$('#openProjectBtn').onclick=()=>$('#projectFile').click();
$('#projectFile').onchange=async()=>{
 const f=$('#projectFile').files[0];if(!f)return;
 try{
  const p=JSON.parse(await f.text());
  if(p.S)Object.assign(S,p.S);
  words=p.words||[];titles=p.titles||[];manualStickers=p.stickers||[];
  wordsAutoSpread=false;
  if(typeof p.trimStart==='number')trimStart=p.trimStart;
  if(typeof p.trimEnd==='number')trimEnd=p.trimEnd;
  $$('#aspectChips .chip').forEach(c=>c.classList.toggle('on',c.dataset.aspect===S.aspect));
  $('#expAspect').value=S.aspect;
  $$('#fitChips .chip').forEach(c=>c.classList.toggle('on',c.dataset.fit===S.fit));
  setCanvasSize(previewW);syncUI();renderWordList();renderTitles();markDirty();
  note('Project khul gaya! Video upload karke play karo.',true);
 }catch(e){note('Ye project file sahi nahi lagi.');}
};
/* ---------- init ---------- */
words=[];renderWordList();
(function(){
 const box=document.querySelector('.canvasBox');
 if(box&&vid.parentElement!==box)box.insertBefore(vid,cv);
 function watchFrames(){
  if(vid.requestVideoFrameCallback)
   vid.requestVideoFrameCallback(()=>{markDirty();watchFrames();});
 }
 watchFrames();
})();
applyPreset(PRESETS[0],$('#presetGrid').children[0]); /* VIP Red Glow default — reel wala look */
note('📹 Apni video upload karo — caption apne aap ban jayega, kuch dabana nahi hai.');
syncLangUI();
setCanvasSize(previewW);markDirty();loop();syncVideoEl();
window.addEventListener('resize',()=>{syncVideoEl();markDirty();});
if(document.fonts&&document.fonts.ready)
 document.fonts.ready.then(()=>{spriteCache.clear();markDirty();});
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('data:application/javascript;base64,LyogUHJlbWl1bSBDYXB0aW9uIEVkaXRvciBzZXJ2aWNlIHdvcmtlciB2NAogICBIVE1ML0pTL0NTUzogbmV0d29yay1maXJzdCDigJQgbmF5YSB1cGRhdGUgdHVyYW50IG1pbGUsIHB1cmFuYSBjYWNoZSBrYWJoaSBuYSBhdGtlLgogICBCYWFraSAoaWNvbnMvbWFuaWZlc3QpOiBjYWNoZS1maXJzdCwgb2ZmbGluZSBwYXIgYmhpIGtodWxlLiAqLwpjb25zdCBDID0gJ2NhcHRpb24tZWRpdG9yLXY0JzsKY29uc3QgQ09SRSA9IFsnLi4vaW5kZXguaHRtbCddOwoKc2VsZi5hZGRFdmVudExpc3RlbmVyKCdpbnN0YWxsJywgZSA9PiB7CiAgZS53YWl0VW50aWwoCiAgICBjYWNoZXMub3BlbihDKS50aGVuKGMgPT4gYy5hZGRBbGwoQ09SRSkpLmNhdGNoKCgpID0+IHt9KQogICk7CiAgc2VsZi5za2lwV2FpdGluZygpOwp9KTsKCnNlbGYuYWRkRXZlbnRMaXN0ZW5lcignYWN0aXZhdGUnLCBlID0+IHsKICBlLndhaXRVbnRpbCgKICAgIGNhY2hlcy5rZXlzKCkKICAgICAgLnRoZW4oa2V5cyA9PiBQcm9taXNlLmFsbCgKICAgICAgICBrZXlzLmZpbHRlcihrID0+IGsgIT09IEMpLm1hcChrID0+IGNhY2hlcy5kZWxldGUoaykpCiAgICAgICkpCiAgICAgIC50aGVuKCgpID0+IHNlbGYuY2xpZW50cy5jbGFpbSgpKQogICk7Cn0pOwoKZnVuY3Rpb24gaXNDb2RlUmVxdWVzdChyZXEsIHVybCkgewogIGlmIChyZXEubW9kZSA9PT0gJ25hdmlnYXRlJykgcmV0dXJuIHRydWU7CiAgaWYgKHJlcS5kZXN0aW5hdGlvbiA9PT0gJ2RvY3VtZW50JyB8fCByZXEuZGVzdGluYXRpb24gPT09ICdzY3JpcHQnIHx8CiAgICAgIHJlcS5kZXN0aW5hdGlvbiA9PT0gJ3N0eWxlJyB8fCByZXEuZGVzdGluYXRpb24gPT09ICd3b3JrZXInKSByZXR1cm4gdHJ1ZTsKICByZXR1cm4gL1wuKD86aHRtbD98anN8Y3NzKSg/Olw/fCQpL2kudGVzdCh1cmwucGF0aG5hbWUgKyB1cmwuc2VhcmNoKTsKfQoKc2VsZi5hZGRFdmVudExpc3RlbmVyKCdmZXRjaCcsIGUgPT4gewogIGNvbnN0IHJlcSA9IGUucmVxdWVzdDsKICBpZiAocmVxLm1ldGhvZCAhPT0gJ0dFVCcpIHJldHVybjsKICBsZXQgdXJsOwogIHRyeSB7IHVybCA9IG5ldyBVUkwocmVxLnVybCk7IH0gY2F0Y2ggKGVycikgeyByZXR1cm47IH0KICBpZiAodXJsLm9yaWdpbiAhPT0gc2VsZi5sb2NhdGlvbi5vcmlnaW4pIHJldHVybjsgLyogQ0ROL21vZGVsIHNlZWRoYSBuZXR3b3JrIHNlICovCgogIGlmIChpc0NvZGVSZXF1ZXN0KHJlcSwgdXJsKSkgewogICAgLyogTmV0d29yay1maXJzdDogcGVobGUgZnJlc2gsIG5ldCBuYSBobyB0byBjYWNoZSAqLwogICAgZS5yZXNwb25kV2l0aCgKICAgICAgZmV0Y2gocmVxKQogICAgICAgIC50aGVuKHJlcyA9PiB7CiAgICAgICAgICBpZiAocmVzICYmIHJlcy5vaykgewogICAgICAgICAgICBjb25zdCBjb3B5ID0gcmVzLmNsb25lKCk7CiAgICAgICAgICAgIGNhY2hlcy5vcGVuKEMpLnRoZW4oYyA9PiBjLnB1dChyZXEsIGNvcHkpKS5jYXRjaCgoKSA9PiB7fSk7CiAgICAgICAgICB9CiAgICAgICAgICByZXR1cm4gcmVzOwogICAgICAgIH0pCiAgICAgICAgLmNhdGNoKCgpID0+IGNhY2hlcy5tYXRjaChyZXEsIHsgaWdub3JlU2VhcmNoOiB0cnVlIH0pCiAgICAgICAgICAudGhlbihoaXQgPT4gaGl0IHx8IGNhY2hlcy5tYXRjaCgnLi4vaW5kZXguaHRtbCcpKSkKICAgICk7CiAgICByZXR1cm47CiAgfQoKICAvKiBJY29ucy9tYW5pZmVzdC9pbWFnZXM6IGNhY2hlLWZpcnN0LCBwZWVjaGUgc2UgZnJlc2ggY29weSBsYWFrYXIgcmFraCBkbyAqLwogIGUucmVzcG9uZFdpdGgoCiAgICBjYWNoZXMubWF0Y2gocmVxLCB7IGlnbm9yZVNlYXJjaDogdHJ1ZSB9KS50aGVuKGhpdCA9PiB7CiAgICAgIGNvbnN0IGZyZXNoID0gZmV0Y2gocmVxKQogICAgICAgIC50aGVuKHJlcyA9PiB7CiAgICAgICAgICBpZiAocmVzICYmIHJlcy5vaykgewogICAgICAgICAgICBjb25zdCBjb3B5ID0gcmVzLmNsb25lKCk7CiAgICAgICAgICAgIGNhY2hlcy5vcGVuKEMpLnRoZW4oYyA9PiBjLnB1dChyZXEsIGNvcHkpKS5jYXRjaCgoKSA9PiB7fSk7CiAgICAgICAgICB9CiAgICAgICAgICByZXR1cm4gcmVzOwogICAgICAgIH0pCiAgICAgICAgLmNhdGNoKCgpID0+IGhpdCk7CiAgICAgIHJldHVybiBoaXQgfHwgZnJlc2g7CiAgICB9KQogICk7Cn0pOwo=').then(r=>{if(r&&r.update)r.update();}).catch(()=>{});
}
