
document.querySelectorAll('.bottomBar button').forEach(function(b){
 b.addEventListener('click',function(){
  var go=b.getAttribute('data-go');
  /* Download par seedha button beech me lao, taaki yehi bar use dhake nahi */
  var el=document.getElementById(go==='dlHead'?'exportBtn':go);
  if(el)el.scrollIntoView({behavior:'smooth',block:'center'});
 });
});
