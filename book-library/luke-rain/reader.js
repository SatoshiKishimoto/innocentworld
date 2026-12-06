'use strict';
const get=id=>document.getElementById(id);
const pageEl=get('page'), book=get('book'), controls=get('controls');
const params=new URLSearchParams(location.search), requested=params.get('lang');
const standalone=navigator.standalone===true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
let lang=requested==='en'||requested==='bn'||requested==='ne'?'en':'ja',i=0,leaf,start=null;
const count=STORY.pages.length+2;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const artUrl=k=>'art/p-'+k+'.webp';
function textEl(tag,text,cls=''){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
function art(k){const e=new Image();e.src=artUrl(k);e.className='illustration';e.alt='';e.draggable=false;e.width=750;e.height=750;return e}
function render(){
 const p=STORY[lang],first=i===0,last=i===count-1;
 pageEl.className='paper'+(first?' cover':'')+(last?' back':'')+(!first&&!last&&i%2===0?' art-right':'');pageEl.replaceChildren();
 if(last){
   const logo=new Image();logo.src='art/wordmark.webp';logo.alt='innocent world';logo.width=864;logo.height=288;
   pageEl.append(textEl('p',p.end,'end'),logo,textEl('p',p.back));
 }else{
   const copy=document.createElement('div');copy.className='letters';
   if(first)copy.append(textEl('p',p.about,'label'),textEl('h1',p.title),textEl('p',p.subtitle));
   else{
     const [title,...lines]=STORY.pages[i-1][lang];copy.append(textEl('h2',title));
     for(const line of lines)copy.append(textEl('p',line));
   }
   pageEl.append(art(i),copy);
 }
 pageEl.setAttribute('aria-label',first?p.title:last?p.end:STORY.pages[i-1][lang][0]);
 get('count').textContent=(i+1)+' / '+count;
 get('prev').disabled=i===0;get('next').disabled=last;
 const neighbor=i+1;
 if(neighbor<count-1){const pre=new Image();pre.src=artUrl(neighbor)}
}
function slice(parent,kind,side,snapshot,width,height){
 const cut=document.createElement('div');cut.className=kind+' '+side;
 const crop=snapshot.cloneNode(true);crop.removeAttribute('id');
 crop.style.width=width+'px';crop.style.height=height+'px';
 cut.append(crop);parent.append(cut);return cut;
}
function animated(dir,old,oldBox){
 leaf?.remove();
 const fresh=pageEl.cloneNode(true),box=pageEl.getBoundingClientRect();
 if(!box.width||!box.height)return;
 const forward=dir>0,startSide=forward?'right':'left',endSide=forward?'left':'right';
 const deck=document.createElement('div');deck.className='flip-deck '+(forward?'forward':'reverse');
 deck.setAttribute('aria-hidden','true');
 slice(deck,'flip-fixed',endSide,old,oldBox.width,oldBox.height);
 const flap=document.createElement('div');flap.className='flip-flap';deck.append(flap);
 slice(flap,'flip-front',startSide,old,oldBox.width,oldBox.height);
 slice(flap,'flip-back',endSide,fresh,box.width,box.height);
 book.append(deck);leaf=deck;
 const done=()=>{deck.remove();if(leaf===deck)leaf=null};
 flap.addEventListener('animationend',done,{once:true});setTimeout(done,650);
}
function turn(dir){const t=i+dir;if(t<0||t>=count)return;
 const original=pageEl.cloneNode(true),oldBox=pageEl.getBoundingClientRect();
 i=t;render();
 if(!motion.matches)animated(dir,original,oldBox);
}
function localize(){
 const s=STORY[lang];document.documentElement.lang=lang;
 document.title=s.title+' | innocent world';get('lang').value=lang;
 get('library').textContent=s.library;get('library').href='../index.html?shelf=4&lang='+(lang==='en'&&(requested==='bn'||requested==='ne')?requested:lang);
 get('prev').textContent=s.prev;get('next').textContent=s.next;
 get('full').textContent=document.body.classList.contains('expanded')?s.exit:s.full;
 controls.setAttribute('aria-label',lang==='ja'?'ページ':'Page');
 render();
}
get('lang').onchange=()=>{lang=get('lang').value;leaf?.remove();
 const u=new URL(location.href);u.searchParams.set('lang',lang);try{history.replaceState(null,'',u)}catch{}localize()};
get('prev').onclick=()=>turn(-1);get('next').onclick=()=>turn(1);
function setFull(on){leaf?.remove();leaf=null;document.body.classList.toggle('expanded',on);get('full').setAttribute('aria-pressed',String(on));get('full').textContent=STORY[lang][on?'exit':'full']}
get('full').onclick=()=>{const on=!document.body.classList.contains('expanded');setFull(on);
 if(on&&!standalone&&get('reader').requestFullscreen){try{get('reader').requestFullscreen().catch(()=>{})}catch{}}
 if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
let entered=false;document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)entered=true;else if(entered){entered=false;setFull(false)}});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target===get('lang'))return;
 if(e.key==='Escape'){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});setFull(false);return}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}});
book.addEventListener('pointerdown',e=>{if(e.isPrimary){start={id:e.pointerId,x:e.clientX,y:e.clientY};book.setPointerCapture?.(e.pointerId)}});
book.addEventListener('pointercancel',()=>{start=null});
book.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>40&&Math.abs(dx)>1.26*Math.abs(dy))turn(dx<0?1:-1)});
localize();
if(standalone || params.get('view')==='fullscreen')setFull(true);
