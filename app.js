(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)}, all=function(s){return [].slice.call(document.querySelectorAll(s))};
// open what a link points at
function show(flash){
 var id=decodeURIComponent(location.hash.slice(1)), e=id&&document.getElementById(id); if(!e) return;
 for(var d=e;d;d=d.parentElement) if(d.tagName==="DETAILS") d.open=true;
 if(e.tagName==="DETAILS"||flash){e.classList.remove("flash");void e.offsetWidth;e.classList.add("flash")}
 e.scrollIntoView();
}
addEventListener("hashchange",function(){show()}); addEventListener("load",function(){if(location.hash)show()});
// topics on a phone
var side=$("#side"), menu=$(".menu"); menu.addEventListener("click",function(){var o=side.classList.toggle("open");menu.setAttribute("aria-expanded",o)});
side.addEventListener("click",function(e){if(e.target.closest("a")){side.classList.remove("open");menu.setAttribute("aria-expanded","false")}});
// where you are, in the list at the side
var links=all("#side li a"), heads=links.map(function(a){return document.getElementById(a.hash.slice(1))});
function here(){var k=-1;heads.forEach(function(x,i){if(x&&x.getBoundingClientRect().top<140)k=i});links.forEach(function(a,i){a.classList.toggle("here",i===k)})}
if(links.length){addEventListener("scroll",here,{passive:true});here()}
// pictures
var zoom=$("#zoom"), big=$("img",zoom);
function open(src,alt){big.src=src;big.alt=alt||"";zoom.showModal()}
all(".pic").forEach(function(b){var i=$("img",b);b.setAttribute("aria-label","Enlarge the picture. "+i.alt);b.addEventListener("click",function(){open(b.dataset.full,i.alt)})});
all(".ball").forEach(function(b){var i=$("img",b);b.setAttribute("aria-label","Enlarge "+i.alt);b.addEventListener("click",function(){open(b.dataset.full,i.alt)})});
zoom.addEventListener("click",function(){zoom.close()});
// search
var q=$("#q"), box=$("#results"), data=window.GUIDE||[], sel=-1, KIND=["How to","Fix a problem","Names in the panel","Materials"];
function norm(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9:%]+/g," ").trim()}
var low=data.map(function(r){return [norm(r[1]),norm(r[2]+" "+r[4]),norm(r[5])]});
var STOP={how:1,to:1,do:1,i:1,a:1,the:1,my:1,is:1,can:1,"in":1,of:1,on:1,make:1,where:1,find:1,it:1,an:1,t:1,and:1,"with":1,"for":1,add:1};
function hit(text,w){ // 3 whole word, 2 start of a word, 1 inside
 var i=(" "+text+" ").indexOf(" "+w+" "); if(i>=0) return 3; if((" "+text).indexOf(" "+w)>=0) return 2; return w.length>3&&text.indexOf(w)>=0?1:0}
function stem(w){return w.length>4?w.replace(/(ing|ers|er|es|s|ed)$/,""):w}
function find(text){
 var words=norm(text).split(" ").filter(Boolean), main=words.filter(function(w){return !STOP[w]}); if(!main.length) main=words; if(!main.length) return [];
 var whole=norm(text), out=[];
 low.forEach(function(l,n){var score=0,ok=true;
  main.forEach(function(w){var s=stem(w),a=Math.max(hit(l[0],w)*4,hit(l[0],s)*3),b=Math.max(hit(l[1],w),hit(l[1],s)*.8)*1.4,c=Math.max(hit(l[2],w),hit(l[2],s)*.8);var m=Math.max(a,b,c);if(!m)ok=false;score+=m+Math.min(a,1)+Math.min(b,1)*.3});
  if(!ok) return; if(l[0]===whole) score+=14; else if(l[0].indexOf(whole)===0) score+=4;
  score+=[3,2,0,0][data[n][0]]; out.push([score,n])});
 return out.sort(function(a,b){return b[0]-a[0]||a[1]-b[1]}).map(function(x){return x[1]});
}
function esc(s){return s.replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function lit(s,words){s=esc(s);words.forEach(function(w){if(w.length>1)s=s.replace(new RegExp("(^|[^a-z&])("+w.replace(/[^a-z0-9]/gi,"")+"[a-z]*)(?![^<]*>)","ig"),"$1<mark>$2</mark>")});return s}
function render(){
 var text=q.value; sel=-1; if(!norm(text)){box.hidden=true;box.innerHTML="";return}
 var got=find(text), words=norm(text).split(" ").filter(function(w){return !STOP[w]}).map(stem), groups=[[],[],[],[]], cap=[6,4,8,10], top=[];
 got.forEach(function(n){var k=data[n][0]; if(groups[k].length<cap[k]) groups[k].push(n)});
 var order=[0,1,2,3]; var k0=got.length?data[got[0]][0]:0, named=groups[0].some(function(n){return words.every(function(w){return hit(low[n][0],w)})});
 if(k0&&!named) order=[k0].concat(order.filter(function(k){return k!==k0}));
 var h=""; order.forEach(function(k){if(!groups[k].length)return;h+="<h3>"+KIND[k]+"</h3>";groups[k].forEach(function(n){var r=data[n];h+='<a href="'+r[3]+'"><b>'+lit(r[1],words)+'</b><small class="where">'+esc(r[2])+"</small>"+(r[4]?"<small>"+esc(r[4])+"</small>":"")+"</a>"})});
 box.innerHTML=h||'<p>Nothing found for “'+esc(text)+'”. Try one word, for example “rust”, or look through <a style="display:inline;padding:0;text-decoration:underline" href="index.html">all topics</a>.</p>';
 box.hidden=false; box.scrollTop=0;
}
q.addEventListener("input",render); q.addEventListener("focus",render);
q.addEventListener("keydown",function(e){var a=[].slice.call(box.querySelectorAll("a"));
 if(e.key==="Escape"){box.hidden=true;q.blur()}
 else if((e.key==="ArrowDown"||e.key==="ArrowUp")&&a.length){e.preventDefault();if(a[sel])a[sel].classList.remove("sel");sel=(sel+(e.key==="ArrowDown"?1:-1)+a.length)%a.length;a[sel].classList.add("sel");a[sel].scrollIntoView({block:"nearest"})}
 else if(e.key==="Enter"&&a.length){e.preventDefault();a[Math.max(sel,0)].click()}});
box.addEventListener("click",function(e){var a=e.target.closest("a"); if(a){box.hidden=true;if(a.pathname===location.pathname&&a.hash===location.hash)show(true)}});
document.addEventListener("click",function(e){if(!e.target.closest(".search"))box.hidden=true});
document.addEventListener("keydown",function(e){if(e.key==="/"&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();q.focus();q.select()}});
// ---- the ball with a light that you drag. 37 real pictures: the middle, 12 places half way out, 24 near the edge
var OUT=.80, IN=.42, still=matchMedia("(prefers-reduced-motion: reduce)").matches;
all("[data-stage]").forEach(function(st){
 var orb=$(".orb",st), fr=$(".frames",st), sun=$(".sun",st), say=$(".say",st), a=132*Math.PI/180, r=.8, held=false, touched=false;
 function show(){
  var d=2*Math.PI, k=0; if(r>=.61){k=13+((Math.round(a/d*24)%24)+24)%24} else if(r>=.2){k=1+((Math.round(a/d*12)%12)+12)%12}
  fr.style.backgroundPosition=(k%8)/7*100+"% "+Math.floor(k/8)/4*100+"%";
  var q=Math.min(r,1); sun.style.left=50+Math.cos(a)*q*50+"%"; sun.style.top=50-Math.sin(a)*q*50+"%";
  var g=((a*180/Math.PI)%360+360)%360, n=["the right","the upper right","above","the upper left","the left","the lower left","below","the lower right"][Math.round(g/45)%8];
  orb.setAttribute("aria-valuenow",Math.round(g)); orb.setAttribute("aria-valuetext",r<.2?"From the front":"From "+n);
 }
 function move(e){var b=orb.getBoundingClientRect(), x=(e.clientX-b.left)/b.width*2-1, y=1-(e.clientY-b.top)/b.height*2; r=Math.min(1,Math.hypot(x,y)); if(r>.02)a=Math.atan2(y,x); touched=true; show()}
 orb.addEventListener("pointerdown",function(e){held=true;orb.setPointerCapture(e.pointerId);move(e)});
 orb.addEventListener("pointermove",function(e){if(held)move(e)});
 ["pointerup","pointercancel"].forEach(function(n){orb.addEventListener(n,function(){held=false})});
 orb.addEventListener("keydown",function(e){var s={ArrowLeft:[15,0],ArrowRight:[-15,0],ArrowUp:[0,.4],ArrowDown:[0,-.4]}[e.key]; if(!s)return; e.preventDefault(); touched=true; a+=s[0]*Math.PI/180; if(s[1])r=Math.max(0,Math.min(.8,r+s[1])); show()});
 all2(st,"[data-ball]").forEach(function(b){b.addEventListener("click",function(){var i=new Image(); i.onload=function(){fr.style.backgroundImage="url("+b.dataset.ball+")"}; i.src=b.dataset.ball; all2(st,"[data-ball]").forEach(function(o){o.setAttribute("aria-pressed",o===b)})})});
 show();
 // one slow turn when it comes into view, until somebody takes the light
 if(!still&&"IntersectionObserver" in window){var seen=false; new IntersectionObserver(function(en,ob){if(!en[0].isIntersecting||seen)return; seen=true; ob.disconnect(); var t0=0; requestAnimationFrame(function go(t){if(touched)return; if(!t0)t0=t+500; var p=Math.max(0,Math.min(1,(t-t0)/5200)); a=(132-360*(p*p*(3-2*p)))*Math.PI/180; show(); if(p<1)requestAnimationFrame(go)})},{threshold:.5}).observe(orb)}
});
function all2(r,s){return [].slice.call(r.querySelectorAll(s))}
// ---- sliders to try
all("[data-try]").forEach(function(f){var i=$("input",f), o=$("output",f), fr=$(".frames",f), n=+f.dataset.n, say=f.dataset.say.split("|"); function go(){fr.style.backgroundPosition=i.value/(n-1)*100+"% 0"; o.textContent=say[i.value]; i.setAttribute("aria-valuetext",say[i.value])} i.addEventListener("input",go); go()});
// ---- picture lists load their sheet when they come near
(function(){var q=all("[data-img]").filter(function(e){return !e.classList.contains("minis")}), on=function(e){e.style.setProperty("--img","url("+e.dataset.img+")")};
 if("IntersectionObserver" in window){var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){on(e.target);io.unobserve(e.target)}})},{rootMargin:"700px"}); q.forEach(function(e){io.observe(e)})} else q.forEach(on)})();
// ---- all materials
var mat=$("#mat"); if(mat){
 all(".minis").forEach(function(u){u.style.setProperty("--rows",u.dataset.rows); all2(u,"li").forEach(function(l,i){l.style.setProperty("--x",i%12);l.style.setProperty("--y",Math.floor(i/12))})});
 if("IntersectionObserver" in window){var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.style.setProperty("--img","url("+e.target.dataset.img+")");io.unobserve(e.target)}})},{rootMargin:"600px"}); all(".minis").forEach(function(u){io.observe(u)})} else all(".minis").forEach(function(u){u.style.setProperty("--img","url("+u.dataset.img+")")});
 var folder="", items=all(".minis li").map(function(l){return {e:l,t:norm(l.textContent+" "+l.closest(".lib").querySelector("h2").firstChild.textContent)}});
 var filter=function(){var w=norm(mat.value).split(" ").filter(Boolean), n=0;
  items.forEach(function(q){var ok=w.every(function(x){return q.t.indexOf(x)>=0})&&(!folder||q.e.closest(".lib").dataset.folder===folder); q.e.hidden=!ok; if(ok)n++});
  all(".minis").forEach(function(u){var on=!!u.querySelector("li:not([hidden])"); u.hidden=!on; u.previousElementSibling.hidden=!on}); all(".lib").forEach(function(s){s.hidden=!s.querySelector(".minis:not([hidden])")});
  $("#count").textContent=n.toLocaleString("en")+(n===1?" material":" materials"); $("#none").hidden=n>0};
 mat.addEventListener("input",filter); all("[data-folder][aria-pressed]").forEach(function(b){b.addEventListener("click",function(){folder=b.dataset.folder; all("[data-folder][aria-pressed]").forEach(function(o){o.setAttribute("aria-pressed",o===b)}); filter()})});
 var fromLink=function(){var h=location.hash.slice(1); if(h.indexOf("m-")===0){folder=""; all("[data-folder][aria-pressed]").forEach(function(o){o.setAttribute("aria-pressed",!o.dataset.folder)}); var q=items.filter(function(i){return slug(i.e.textContent)===h.slice(2)})[0]; mat.value=q?q.e.textContent:h.slice(2).replace(/-/g," "); window.scrollTo(0,0)} filter()};
 var slug=function(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")};
 addEventListener("hashchange",fromLink); fromLink();
}
window.guideFind=function(t){return find(t).slice(0,6).map(function(n){return data[n][1]+"  ["+data[n][2]+"]"})};
})();
