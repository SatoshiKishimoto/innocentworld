/* Gestures and position labels used by the four public readers. */
window.IWReaderUI = Object.freeze({
 swipe(surface, navigate){
  let start=null;
  surface.classList.add('iw-gesture');
  surface.addEventListener('touchstart',e=>{
   if(e.touches.length!==1||e.target.closest('a,button,select,input')){start=null;return}
   const p=e.touches[0];start={id:p.identifier,x:p.clientX,y:p.clientY};
  },{passive:true});
  surface.addEventListener('touchcancel',()=>{start=null},{passive:true});
  surface.addEventListener('touchend',e=>{
   if(!start)return;
   const p=Array.from(e.changedTouches).find(t=>t.identifier===start.id);
   if(!p)return;
   const dx=p.clientX-start.x,dy=p.clientY-start.y;start=null;
   if(Math.abs(dx)>=45&&Math.abs(dx)>1.4*Math.abs(dy))navigate(dx<0?1:-1);
  },{passive:true});
 },
 count(i,last,cover,end){return i===0?cover:i===last?end:i+' / '+(last-1)}
});
