// Ganti URL di bawah dengan alamat website Chat AI RAFZ AI kamu.
const CHAT_AI_URL = "https://rafzai-web.pages.dev/";

const toggle = document.getElementById("menuToggle");
const panel = document.getElementById("menuPanel");
const scrim = document.getElementById("scrim");
function setMenu(open){
  toggle.classList.toggle("active",open);
  panel.classList.toggle("open",open);
  scrim.classList.toggle("show",open);
  toggle.setAttribute("aria-expanded",String(open));
  panel.setAttribute("aria-hidden",String(!open));
}
toggle.addEventListener("click",()=>setMenu(!panel.classList.contains("open")));
scrim.addEventListener("click",()=>setMenu(false));
document.getElementById("menuChat").addEventListener("click",e=>{
  e.preventDefault();setMenu(false);openChat();
});
const toast=document.getElementById("toast");
let toastTimer;
function openChat(){
  if(!CHAT_AI_URL || CHAT_AI_URL.includes("GANTI-DENGAN")){
    toast.classList.add("show");clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toast.classList.remove("show"),3200);return;
  }
  window.location.href=CHAT_AI_URL;
}
const slider=document.getElementById("swipeControl");
const knob=slider.querySelector(".swipe-track");
let startX=0,offset=0,dragging=false;
function begin(x){dragging=true;startX=x;offset=0;slider.classList.add("dragging");}
function move(x){
  if(!dragging)return;
  const max=slider.clientWidth-knob.offsetWidth-14;
  offset=Math.max(-max,Math.min(0,x-startX));
  knob.style.transform=`translateX(${offset}px)`;
}
function end(){
  if(!dragging)return;dragging=false;slider.classList.remove("dragging");
  const max=slider.clientWidth-knob.offsetWidth-14;
  if(Math.abs(offset)>max*.72){knob.style.transform=`translateX(${-max}px)`;slider.classList.add("done");setTimeout(openChat,180);}
  else knob.style.transform="translateX(0)";
}
slider.addEventListener("pointerdown",e=>{begin(e.clientX);slider.setPointerCapture(e.pointerId)});
slider.addEventListener("pointermove",e=>move(e.clientX));
slider.addEventListener("pointerup",end);
slider.addEventListener("pointercancel",end);
slider.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openChat();}});
    
