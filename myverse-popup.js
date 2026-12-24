
{const pop=el("div",document.body);pop.id="popav";pop.hidden=true;let t;
const fechar=()=>{clearTimeout(t);pop.hidden=true},depois=()=>{clearTimeout(t);t=setTimeout(fechar,250)};
function abrir(p){clearTimeout(t);const d=p.parentElement,img=d.querySelector("img"),estrelas=[...d.querySelectorAll("p")].find(x=>x.textContent.startsWith("★"));
pop.textContent="";const h=el("header",pop);if(img){const i=el("img",h);i.src=img.src;i.alt=""}const info=el("div",h);el("h3",info,d.querySelector("h3")?.textContent);if(estrelas)el("div",info,estrelas.textContent);el("p",pop,p.textContent);
pop.hidden=false;pop.scrollTop=0;const r=d.getBoundingClientRect(),w=pop.offsetWidth,a=pop.offsetHeight;
let x=r.right+10;if(x+w>innerWidth-12)x=r.left-w-10;if(x<12)x=(innerWidth-w)/2;
pop.style.left=x+"px";pop.style.top=Math.max(12,Math.min(p.getBoundingClientRect().top-a/2,innerHeight-a-12))+"px"}
const alvo=e=>e.target.closest?.(".relato,.aspas");
document.addEventListener("mouseover",e=>{const p=alvo(e);if(p)abrir(p)});
document.addEventListener("mouseout",e=>{if(alvo(e))depois()});
document.addEventListener("click",e=>{const p=alvo(e);if(p)abrir(p);else if(!pop.contains(e.target))fechar()});
pop.onmouseenter=()=>clearTimeout(t);pop.onmouseleave=depois;
addEventListener("scroll",fechar);addEventListener("hashchange",fechar);addEventListener("keydown",e=>{if(e.key==="Escape")fechar()})}
