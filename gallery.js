(function(){
var chips=[].slice.call(document.querySelectorAll('.chip')),items=[].slice.call(document.querySelectorAll('.gi')),vids=[].slice.call(document.querySelectorAll('.vtile')),
box=document.getElementById('lbx'),img=box&&box.querySelector('img'),cap=box&&box.querySelector('.lcap'),cur=0,vis=[],last=null;
function filter(f){
  items.forEach(function(g){g.hidden=!(f==='all'||g.dataset.c===f)});
  vids.forEach(function(v){v.hidden=!(f==='all'||f==='video')});
  if(f==='video')items.forEach(function(g){g.hidden=true});
}
chips.forEach(function(c){c.addEventListener('click',function(){chips.forEach(function(x){x.classList.remove('on')});c.classList.add('on');filter(c.dataset.f)})});
function show(i){vis=items.filter(function(g){return !g.hidden});if(!vis.length)return;cur=(i+vis.length)%vis.length;var im=vis[cur].querySelector('img');img.src=im.src;img.alt=im.alt;cap.textContent=im.alt}
function open(g){last=document.activeElement;vis=items.filter(function(x){return !x.hidden});show(vis.indexOf(g));box.hidden=false;box.querySelector('.x').focus();document.body.style.overflow='hidden'}
function close(){box.hidden=true;document.body.style.overflow='';if(last)last.focus()}
items.forEach(function(g){g.querySelector('button').addEventListener('click',function(){open(g)})});
if(box){
  box.querySelector('.x').addEventListener('click',close);
  box.querySelector('.p').addEventListener('click',function(){show(cur-1)});
  box.querySelector('.n').addEventListener('click',function(){show(cur+1)});
  box.addEventListener('click',function(e){if(e.target===box)close()});
  document.addEventListener('keydown',function(e){if(box.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});
}
})();
