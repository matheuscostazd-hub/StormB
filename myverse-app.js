
// DONO DO APP: cole sua Chave da API (v3) do TMDB entre as aspas. Quem usa o app não precisa de chave.
const TMDB_KEY="49cf3897b86c2f44b30e8018c4e2493f";
const imgCache=new Map();
function lazyImg(src){if(imgCache.has(src))return imgCache.get(src);const img=new Image();img.src=src;imgCache.set(src,img);return img}
function debounce(fn,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}}
const $=id=>document.getElementById(id);
if(TMDB_KEY){set("mv-key",TMDB_KEY);document.documentElement.classList.add("chave-do-app")}
if(!get("mv-omdb",""))set("mv-omdb","ccbed6fc");
const pages={cinema:["Cinema","Favoritos, lista para assistir, estreias, filmes em cartaz e suas notas."],geekverse:["Geekverse","Marvel, DC, quadrinhos, personagens e games."],profile:["Profile","Seu retrato: favoritos, universos fictícios e interesses."]};
$("nav").innerHTML='<a href="#home">Home</a>'+Object.entries(pages).map(([k,v])=>`<a href="#${k}">${v[0]}</a>`).join(""); if($("music"))$("music").hidden=true;
Object.entries(pages).forEach(([k,v],i)=>{const a=document.createElement("a"),t=i*Math.PI/3-Math.PI/2;a.href="#"+k;a.textContent=v[0];a.style.left=50+39*Math.cos(t)+"%";a.style.top=50+39*Math.sin(t)+"%";$("orbit").append(a)});
function route(){const k=location.hash.slice(1),p=pages[k];$("home").hidden=!!p;if(!p)$("home").hidden=false;$("profile").hidden=k!=="profile";$("music").hidden=k!=="music";$("cinema").hidden=k!=="cinema";const newsEl=$("news");if(newsEl)newsEl.hidden=k!=="news";$("page").hidden=!p||["profile","music","cinema","news"].includes(k);if(p&&k!=="news"){$("ptitle").textContent=p[0]+" chega nas próximas etapas";$("ptext").textContent=p[1]}
document.querySelectorAll("nav a").forEach(a=>a.getAttribute("href")==="#"+(p?k:"home")?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));scrollTo(0,0)}
addEventListener("hashchange",route);route();

// Sininho de notificações
(function(){
  const bell = document.createElement("div");
  bell.id = "notif-bell";
  bell.innerHTML = '<span class="bell-icon">🔔</span><span class="bell-dot" hidden></span><div class="bell-popup" hidden><h4>Notificações</h4><div class="bell-list"><p class="bell-vazio">Carregando…</p></div></div>';
  document.body.appendChild(bell);
  
  const getSess = () => {
    try { return JSON.parse(localStorage.getItem("mv-sessao") || "{}"); } catch { return {}; }
  };
  
  const update = async () => {
    const sess = getSess();
    const uid = sess.uid || sess.user?.id;
    if (!uid) { bell.querySelector(".bell-list").innerHTML = '<p class="bell-vazio">Entre na conta</p>'; return; }
    let minhas = [];
    try {
      const r = await fetch("https://lzrdggdrvtslkfguxycj.supabase.co/rest/v1/notificacoes?user_id=eq." + uid + "&order=criado_em.desc&limit=10", {
        headers: { apikey: "sb_publishable_dhRi9j2D-uKwzfoxoH2hXg_9IcXxwV0", Authorization: "Bearer " + (sess.t || "sb_publishable_dhRi9j2D-uKwzfoxoH2hXg_9IcXxwV0") }
      });
      minhas = await r.json() || [];
      if (!Array.isArray(minhas)) minhas = [];
    } catch (e) { console.log("bell error", e); return; }
    const dot = bell.querySelector(".bell-dot");
    const list = bell.querySelector(".bell-list");
    const naoLidas = minhas.filter(n => !n.lida).length;
    dot.hidden = naoLidas === 0;
    list.innerHTML = "";
    if (!minhas.length) { list.innerHTML = '<p class="bell-vazio">Nenhuma notificação</p>'; return; }
    minhas.slice(0, 8).forEach(n => {
      const p = document.createElement("a");
      p.className = "bell-item" + (n.lida ? "" : " nova");
      p.href = "#home";
      p.style.cursor = "pointer";
      const fotoStyle = n.de_foto ? 'background-image:url(' + n.de_foto + ');background-size:cover' : '';
      let texto = '<strong>@' + (n.de_usuario || "usuário") + '</strong> ' + (n.acao || "");
      if (n.detalhe) texto += '<br><small style="color:#a7a2bf">"' + n.detalhe.slice(0, 50) + '"</small>';
      p.innerHTML = '<span class="bell-foto" style="' + fotoStyle + '"></span><span>' + texto + '</span>';
      p.onclick = (e) => {
        e.preventDefault();
        bell.querySelector(".bell-popup").hidden = true;
        location.hash = "#home";
        setTimeout(() => {
          if (n.item_url) {
            const card = document.querySelector('[data-url="' + n.item_url + '"]');
            if (card) { card.scrollIntoView({ behavior: "smooth", block: "center" }); card.style.outline = "2px solid #9a7dff"; setTimeout(() => card.style.outline = "", 2000); }
          }
        }, 300);
      };
      list.appendChild(p);
    });
  };
  
  bell.onmouseenter = () => { bell.querySelector(".bell-popup").hidden = false; update(); };
  bell.onmouseleave = () => { bell.querySelector(".bell-popup").hidden = true; };
  bell.onclick = () => {
    const sess = getSess();
    const uid = sess.uid || sess.user?.id;
    if (uid) { fetch("https://lzrdggdrvtslkfguxycj.supabase.co/rest/v1/notificacoes?user_id=eq." + uid, { method: "PATCH", headers: { apikey: "sb_publishable_dhRi9j2D-uKwzfoxoH2hXg_9IcXxwV0", Authorization: "Bearer " + (sess.t || ""), "Content-Type": "application/json" }, body: JSON.stringify({ lida: true }) }).then(() => update()); }
  };
  
  update();
  setInterval(update, 8000);
})();document.documentElement.classList.add("ready");
function tick(){const d=new Date(),h=d.getHours();$("greet").textContent=h<5?"Boa noite":h<12?"Bom dia":h<18?"Boa tarde":"Boa noite";$("clock").textContent=d.toLocaleString("pt-BR",{weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})}
tick();setInterval(tick,10000);
const n=$("name"),fit=()=>n.style.width=Math.max(4,n.value.length+1)+"ch";
n.value=get("mv-name","");fit();n.oninput=()=>{set("mv-name",n.value);fit()};

const tabs={movie:"Filmes",tv:"Séries",person:"Atores",char:"Personagens",book:"Livros"};
let tab="movie",favs=get("mv-favs",{}),run=0;
const el=(t,p,txt)=>{const e=document.createElement(t);if(txt)e.textContent=txt;p.append(e);return e};
function card(box,it,label,act){const d=el("div",box),a=el("a",d);a.href=it.url;a.target="_blank";a.rel="noopener";
if(it.img){const i=el("img",a);i.src=it.img;i.alt="";i.loading="lazy";i.decoding="async"}else el("div",a).className="ph";
el("h3",a,it.title);el("small",d,it.sub);el("br",d);el("button",d,label).onclick=act}
const save=()=>{set("mv-favs",favs);drawFavs()};
function shelves(box,remove){box.textContent="";let n=0;
for(const k in tabs){const l=favs[k]||[];if(!l.length)continue;n++;el("h2",box,tabs[k]);const g=el("div",box);g.className="posters";
l.forEach(it=>{card(g,it,"Remover",()=>{if(!confirm(`Remover “${it.title}” dos favoritos?${it.nota||it.relato?" A nota e o relato serão apagados.":""}`))return;favs[k]=favs[k].filter(x=>x.url!==it.url);save()});const d=g.lastChild;d.dataset.u=it.url;if(ehFilme(it.url))d.querySelector(":scope>button").remove();if(it.nota)el("p",d,"★".repeat(it.nota)+"☆".repeat(5-it.nota));if(it.relato)el("p",d,it.relato).className="relato";
if(ehFilme(it.url))acoes(d,it);else el("button",d,it.nota||it.relato?"Editar avaliação":"Avaliar").onclick=()=>review(it)})}
if(!n){el("p",box,"Nada salvo ainda. ");const a=el("a",box,"Adicionar favoritos");a.href="#profile"}}
function assistidos(){const m=get("mv-filmes",{}),todos={...m};(favs.movie||[]).forEach(f=>todos[f.url]={...m[f.url],...f,visto:m[f.url]?.visto??(tem(f)?true:null)});
return Object.values(todos).filter(x=>x.visto===true&&/(themoviedb\.org\/movie|boxd\.it)\//.test(x.url))}
function fileira(box,l){l.forEach(it=>{const d=el("div",box),a=el("a",d);a.href=it.url;a.target="_blank";a.rel="noopener";
if(it.img){const i=el("img",a);i.src=it.img;i.alt=""}else el("div",a).className="ph";el("h3",a,it.title);if(it.nota)el("p",d,"★".repeat(it.nota)+"☆".repeat(5-it.nota)).className="estrelas";if(it.relato)el("p",d,"“"+it.relato+"”").className="aspas";acoes(d,it)})}
const vazio="Marque um filme como “Já assisti” para ele aparecer aqui.";
function ficha(){const box=$("ficha");box.textContent="";queueMicrotask(()=>{if(box.querySelector(".vibe"))return;const v=el("div",box);v.className="vibe";montarVibe(v)});}
function resumoAno(box){const l=Object.values(get("mv-filmes",{})).filter(x=>x.visto===true&&x.onde),anos=[...new Set([new Date().getFullYear(),...l.map(x=>x.ano)])].sort((a,b)=>b-a);
anos.forEach(ano=>{const q=v=>l.filter(x=>x.ano===ano&&x.onde===v).length,c=el("div",box);c.className="ano";el("h3",c,"Meus filmes em "+ano);el("p",c,"🍿 No cinema: "+q("cinema"));el("p",c,"🏠 Em casa: "+q("casa"));el("p",c,"Total: "+(q("cinema")+q("casa")))})}
function drawFavs(){ficha();setTimeout(gostos);shelves($("vitrine"),true);carousel();const l=assistidos(),box=$("car11"),x=box.scrollLeft;box.textContent="";$("amsg").textContent=l.length?"":vazio;fileira(box,l);box.scrollLeft=x;
const v=$("vitrine"),h=document.createElement("h2"),g=document.createElement("div");h.textContent="Filmes assistidos";g.className="posters";fileira(g,l);if(!l.length)el("p",g,vazio);
const fav=[...v.querySelectorAll("h2")].find(e=>e.textContent===tabs.movie);if(fav)fav.nextElementSibling.after(h,g);else v.append(h,g)}
const ehFilme=u=>/themoviedb\.org\/(movie|tv)\/|boxd\.it\//.test(u);
const achar=u=>["movie","tv"].flatMap(k=>favs[k]||[]).find(y=>y.url===u);
const tem=x=>x&&(x.nota||x.relato);
const pedidos={};
function generos(url){const guardados=get("mv-gen",{});if(guardados[url])return Promise.resolve(guardados[url]);
const m=url.match(/themoviedb\.org\/(movie|tv)\/(\d+)/),k=$("key").value.trim();if(!m||!k)return Promise.resolve([]);
return pedidos[url]=pedidos[url]||json(`https://api.themoviedb.org/3/${m[1]}/${m[2]}?api_key=${encodeURIComponent(k)}&language=pt-BR`).then(r=>{const l=(r.genres||[]).map(g=>g.name);set("mv-gen",{...get("mv-gen",{}),[url]:l});return l}).catch(()=>{delete pedidos[url];return[]})}
let trun=0;
function botaoTrailer(d,it){const b=el("button",d,"▶ Trailer");b.type="button";b.className="trailer";b.onclick=()=>trailer(it)}
async function trailer(it){const id=++trun,k=$("key").value.trim(),f=$("tframe"),msg=$("tmsg"),a=$("tlink");$("ttit").textContent=it.title;f.hidden=a.hidden=true;f.src="about:blank";msg.textContent="Procurando o trailer…";$("tdlg").showModal();
try{const r=await json(`https://api.themoviedb.org/3/${it.url.split("/").slice(-2).join("/")}/videos?api_key=${encodeURIComponent(k)}&language=pt-BR&include_video_language=pt,en,null`);if(id!==trun||!$("tdlg").open)return;
const nota=v=>(v.type==="Trailer"?4:v.type==="Teaser"?2:0)+(v.iso_639_1==="pt"?1:0),v=(r.results||[]).filter(v=>v.site==="YouTube"&&nota(v)>1).sort((x,y)=>nota(y)-nota(x))[0];
if(!v){msg.textContent="O TMDB ainda não tem trailer deste título.";return}
msg.textContent="";f.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.key)}?autoplay=1`;a.href="https://www.youtube.com/watch?v="+encodeURIComponent(v.key);f.hidden=a.hidden=false}
catch(e){if(id===trun)msg.textContent="Não consegui buscar o trailer. Confira a conexão e a chave."}}
$("tfechar").onclick=()=>$("tdlg").close();$("tdlg").onclose=()=>{trun++;$("tframe").src="about:blank"};
function acoes(d,it){const base={title:it.title,sub:it.sub||"",img:it.img,url:it.url},meus=get("mv-filmes",{}),m=meus[it.url]||{},f=achar(it.url),r=tem(f)?f:m,visto=m.visto??(tem(r)?true:null),box=el("div",d);box.className="acoes";if(!/boxd\.it/.test(it.url))botaoTrailer(d,base);const tags=document.createElement("div");tags.className="generos";box.before(tags);generos(it.url).then(l=>l.slice(0,3).forEach(n=>el("span",tags,n)));d.querySelectorAll(":scope>p,:scope>a>p").forEach(x=>d.append(x));
const flag=el("button",box,visto===true?"✓ Já assisti":visto===false?"✕ Não assisti":"Já assistiu?");flag.type="button";flag.className="flag";flag.dataset.v=visto===true?"sim":visto===false?"nao":"";flag.title="Toque para alternar";
const curtir=document.createElement("button");curtir.type="button";curtir.className="flag";curtir.textContent="♡ Curtir";curtir.title="Compartilhar com quem te segue";flag.before(curtir);
curtir.onclick=async()=>{if(!window.myverseCurtir)return;curtir.disabled=true;curtir.textContent="…";const ok=await window.myverseCurtir({title:it.title,url:it.url,img:it.img,tipo:"filme"});curtir.textContent=ok?"♥ Curtido":"♡ Curtir";curtir.disabled=!ok;};
flag.onclick=()=>{const novo=visto!==true;meus[it.url]={...m,...base,visto:novo,quando:visto===true?m.quando:Date.now()};set("mv-filmes",meus);
if(novo&&window.myverseCurtir){const rev=tem(r)?r:m;window.myverseCurtir({title:it.title,url:it.url,img:it.img,tipo:rev.nota?"avaliacao":"assistido",detalhe:rev.nota?(rev.nota+"★"+(rev.relato?" — "+rev.relato.slice(0,120):"")):null})}
atualizar()};
if(visto===true&&m.onde){const capa=d.querySelector(":scope>a>img,:scope>a>.ph");if(capa){const se=document.createElement("span");se.className="selo";se.textContent=m.onde==="cinema"?"🍿 Assisti no cinema":"🏠 Assisti em casa";capa.after(se)}}
if(visto===true&&/\/movie\/|boxd\.it\//.test(it.url))[["cinema","🍿 No cinema"],["casa","🏠 Em casa"]].forEach(([v,t])=>{const sel=visto===true&&m.onde===v,o=el("button",box,t);o.type="button";o.className="onde";o.setAttribute("aria-pressed",sel);
o.onclick=()=>{meus[it.url]={...m,...base,visto:true,onde:sel?null:v,ano:m.ano||new Date().getFullYear(),quando:visto===true?m.quando:Date.now()};set("mv-filmes",meus);atualizar()}});
const b=el("button",box,tem(r)?"★ Editar avaliação":"★ Avaliar");b.type="button";b.className="avaliar";b.onclick=()=>{const alvo={...base,nota:r.nota,relato:r.relato};review(alvo,async()=>{const nota={nota:alvo.nota,relato:alvo.relato},todos=get("mv-filmes",{});
const rm=el("button",box,"✕ Remover avaliação");rm.type="button";rm.className="avaliar";rm.style.color="#ff6b8a";
rm.onclick=()=>{if(!confirm("Remover avaliação?"))return;const todos=get("mv-filmes",{});if(todos[it.url]){delete todos[it.url].nota;delete todos[it.url].relato;set("mv-filmes",todos)}const favs=get("mv-favs",{});["movie","tv"].forEach(k=>{const arr=favs[k]||[];const i=arr.findIndex(x=>x.url===it.url);if(i>=0){delete arr[i].nota;delete arr[i].relato}});set("mv-favs",favs);atualizar()};
if(f){Object.assign(f,nota);todos[it.url]={...todos[it.url],...base,visto:true,quando:visto===true?m.quando:Date.now()}}else todos[it.url]={...todos[it.url],...base,...nota,visto:true,quando:visto===true?m.quando:Date.now()};set("mv-filmes",todos);
if(window.myverseCurtir&&alvo.nota){const ok=await window.myverseCurtir({title:it.title,url:it.url,img:it.img,tipo:"avaliacao",detalhe:alvo.nota+"★"+(alvo.relato?" — "+alvo.relato.slice(0,100):"")});if(!ok)alert("Avaliação salva localmente, mas não foi para o feed.")}
atualizar()})}}
function atualizar(){const a=$("car").scrollLeft,b=$("car10").scrollLeft;save();$("car").scrollLeft=a;cinema();homeChave=null;emCartaz().then(()=>$("car10").scrollLeft=b)}
function carousel(){queueMicrotask(lead);const box=$("car");box.textContent="";
const all=Object.entries(favs).flatMap(([k,l])=>l.map(it=>({...it,cat:tabs[k]})));
const loop=all;
loop.forEach(it=>{const d=el("div",box),a=el("a",d);a.href=it.url;a.target="_blank";a.rel="noopener";
if(it.img){const i=el("img",a);i.src=it.img;i.alt=""}else el("div",a).className="ph";el("h3",a,it.title);el("small",a,it.cat);
if(it.nota)el("p",a,"★".repeat(it.nota)+"☆".repeat(5-it.nota)).className="estrelas";
if(it.relato)el("p",a,"“"+it.relato+"”").className="aspas";if(ehFilme(it.url))acoes(d,it)});
if(!all.length){const a=el("a",box,"Adicione favoritos no Profile para vê-los aqui.");a.href="#profile"}}
const car=$("car");
let slide=0;
function destaques(){const m=get("mv-sp",null)?get("mv-music",{}):{},notas=get("mv-notas",{}),vib=get("mv-vibe",null),vistos=new Set();
const lista=(l,tipo)=>(l||[]).filter(x=>x&&!vistos.has(x.url)&&vistos.add(x.url)).map(x=>({...x,...notas[x.url],tipo}));
const nomes={movie:"Filme dos seus favoritos",tv:"Série dos seus favoritos",person:"Dos seus atores favoritos",char:"Dos seus personagens favoritos",book:"Livro dos seus favoritos"};
const grupos=[...Object.entries(nomes).map(([k,t])=>lista(favs[k],t)),lista([vib],"Sua música preferida"),lista(Object.values(notas),"Música que você avaliou"),lista(m.tracks,"Música que você mais ouve"),lista(m.albums,"Álbum que você mais ouve"),lista(m.artists,"Artista que você mais ouve")];
const l=[];for(let i=0;grupos.some(g=>i<g.length);i++)grupos.forEach(g=>{if(g[i])l.push(g[i])});return l}
function lead(){const l=destaques(),f=l[slide%l.length];
$("ltitle").textContent=f?f.title:"Seu destaque aparece aqui";$("ltext").textContent=f?([f.tipo,f.sub].filter((v,i)=>v&&(!i||!/^\d{4}$|\//.test(v))).join(", ")+(f.relato?". “"+f.relato+"”":"")).slice(0,160):"Adicione favoritos no Profile.";
$("lead").classList.toggle("quadrada",!!(f&&/scdn|spotifycdn/.test(f.img||"")));
const nota=f?(f.nota||(f.relato?0:get("mv-filmes",{})[f.url]?.nota)||0):0,st=$("lstars");st.hidden=!nota;st.textContent="";st.setAttribute("aria-label","Sua nota: "+nota+" de 5");
if(nota)for(let i=1;i<=5;i++){const e=document.createElement("span");e.textContent=i<=nota?"★":"☆";st.append(e)}
$("lead").classList.toggle("com-capa",!!(f&&f.img));if(f&&f.img)$("lead").style.setProperty("--capa",`url("${encodeURI(f.img)}")`)}
setInterval(()=>{if($("home").hidden||$("lead").matches(":hover"))return;slide++;lead()},4000);
setInterval(()=>{if($("home").hidden||Date.now()<car.hold||car.matches(":hover,:focus-within")||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
const c=car.firstElementChild;if(!c)return;const end=car.scrollLeft+car.clientWidth>=car.scrollWidth-4;
car.scrollTo({left:end?0:car.scrollLeft+c.offsetWidth+20,behavior:"smooth"})},3000);
function review(it,done){
const isSerie=/\/tv\//.test(it.url);
$("rlabel").textContent=isSerie?"Avalie esta temporada:":"O que você achou?";
const d=$("rev");
let titulo=it.title;
if(isSerie&&it.temporada)titulo+=" - T"+it.temporada;
$("rtitle").textContent=titulo;
estrelas(it.nota||0);$("rcapa").hidden=!it.img;if(it.img)$("rcapa").src=it.img;$("rtext").value=it.relato||"";
if(isSerie&&!$("rtemp")){const sel=document.createElement("select");sel.id="rtemp";sel.style.cssText="margin:.5rem 0;padding:.4rem;background:#1a1730;color:#fff;border:1px solid #9a7dff;border-radius:6px";for(let i=1;i<=10;i++){const o=document.createElement("option");o.value=i;o.textContent="Temporada "+i;sel.append(o)}sel.value=it.temporada||1;$("rtitle").after(sel)}
else if($("rtemp"))$("rtemp").hidden=!isSerie;
d.returnValue="";
let removido=false;
const rm=$("rremover");if(rm){rm.onclick=()=>{if(!confirm("Remover avaliação de “"+(it.title||"")+"”?"))return;removido=true;$("rnota").value="0";$("rtext").value="";d.returnValue="ok";d.close()};rm.hidden=!it.nota&&!it.relato}
d.onclose=()=>{if(d.returnValue!=="ok")return;it.nota=removido?0:+$("rnota").value;it.relato=removido?"":$("rtext").value.trim();(done||save)()};d.showModal()}
function estrelas(n){$("rnota").value=n;$("rfrase").textContent=["Toque nas estrelas para dar a nota","Não gostei","Fraco","Bom","Muito bom","Amei"][n];
[...$("rstars").children].forEach((b,i)=>{b.classList.toggle("on",i<n);b.setAttribute("aria-pressed",i+1===n)})}
for(let i=1;i<=5;i++){const b=document.createElement("button");b.type="button";b.textContent="★";b.setAttribute("aria-label",i+(i>1?" estrelas":" estrela"));b.onclick=()=>estrelas(+$("rnota").value===i?0:i);$("rstars").append(b)}
function keyUI(edit){const need=["movie","tv","person"].includes(tab),has=!!get("mv-key","");$("keybox").hidden=!need||(has&&!edit);$("keysaved").hidden=!need||!has||!!edit}
function pick(k){tab=k;run++;$("results").textContent=$("msg").textContent=$("q").value="";keyUI();
$("q").placeholder="Buscar em "+tabs[k].toLowerCase();[...$("tabs").children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k));drawFavs()}
Object.entries(tabs).forEach(([k,v])=>{const b=el("button",$("tabs"),v);b.dataset.k=k;b.onclick=()=>pick(k)});
async function json(u){const r=await fetch(u);if(!r.ok)throw r.status;return r.json()}
async function search(k,q){q=encodeURIComponent(q);
if(k==="book")return(await json(`https://openlibrary.org/search.json?q=${q}&limit=12&fields=key,title,author_name,cover_i`)).docs.map(b=>({title:b.title,sub:(b.author_name||[]).slice(0,2).join(", "),img:b.cover_i?`https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`:"",url:"https://openlibrary.org"+b.key}));
if(k==="char"){const d=await json(`https://pt.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${q}&gsrlimit=12&prop=pageimages|description|info&inprop=url&pithumbsize=300&pilicense=any&format=json&origin=*`);
return Object.values(d.query?.pages||{}).sort((a,b)=>a.index-b.index).map(p=>({title:p.title,sub:p.description||"",img:p.thumbnail?.source||"",url:p.fullurl}))}
const d=await json(`https://api.themoviedb.org/3/search/${k}?api_key=${encodeURIComponent(TMDB_KEY||$("key").value.trim())}&language=pt-BR&query=${q}`);
return d.results.slice(0,12).map(m=>{const p=m.poster_path||m.profile_path;return{title:m.title||m.name,sub:(m.release_date||m.first_air_date||"").slice(0,4),img:p?"https://image.tmdb.org/t/p/w342"+p:"",url:`https://www.themoviedb.org/${k}/${m.id}`}})}
$("find").onsubmit=async e=>{e.preventDefault();const k=tab,id=++run;
if(["movie","tv","person"].includes(k)&&!TMDB_KEY){$("msg").textContent="Chave TMDB não configurada.";return}
$("msg").textContent="Buscando…";$("results").textContent="";
try{const l=await search(k,$("q").value);if(id!==run)return;$("msg").textContent=l.length?"":"Nada encontrado. Tente outro nome.";
l.forEach(it=>card($("results"),it,"Adicionar",ev=>{let f=(favs[k]||[]).find(x=>x.url===it.url);if(!f){f={...it};favs[k]=(favs[k]||[]).concat(f);save()}ev.target.textContent="Adicionado";review(f)}))
;[...$("results").children].forEach((d,i)=>{if(ehFilme(l[i].url))botaoTrailer(d,l[i])})}
catch(err){if(id===run)$("msg").textContent=err===401?"O TMDB recusou a chave. Confira se copiou a chave da API (v3).":"A busca falhou. Confira a conexão e tente de novo."}};
$("key").value=get("mv-key","");$("key").oninput=()=>set("mv-key",$("key").value.trim());
$("keyok").onclick=()=>keyUI();$("keyedit").onclick=()=>{keyUI(true);$("key").focus()};
if(!$("omdbkey")){const p=document.createElement("p");p.className="key";p.innerHTML='<label>Chave OMDb <input id="omdbkey" autocomplete="off" placeholder="para ratings"></label>';$("keybox").after(p);const inp=$("omdbkey");inp.value=get("mv-omdb","");inp.oninput=()=>set("mv-omdb",inp.value.trim())}
$("export").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({...favs,musicas:get("mv-notas",{}),lista:get("mv-lista",[]),filmes:get("mv-filmes",{}),vibe:get("mv-vibe",null),gostos:get("mv-gostos",{})})],{type:"application/json"}));a.download="myverse-favoritos.json";a.click()};
$("import").onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());for(const k in tabs){const l=(d[k]||[]).filter(x=>/^https:/.test(x.url));favs[k]=l}if(d.musicas)set("mv-notas",Object.fromEntries(Object.entries(d.musicas).filter(([u,x])=>/^https:/.test(x.url))));if(d.lista)set("mv-lista",d.lista.filter(x=>/^https:/.test(x.url)));if(d.filmes)set("mv-filmes",Object.fromEntries(Object.entries(d.filmes).filter(([u])=>/^https:/.test(u))));if(d.vibe&&idFaixa(d.vibe.url||""))set("mv-vibe",d.vibe);if(d.gostos)set("mv-gostos",d.gostos);save();vibe();homeArtists()}catch(x){$("msg").textContent="Esse arquivo não é uma cópia válida."}};
const norm=t=>(t||"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
function go(it){$("achados").hidden=true;$("busca").value="";if(it.track){rate(it);return}
const sp=it.url.match(/open\.spotify\.com\/(track|album)\/(\w+)/);if(sp){abrirPlayer(it);return}
if(!Object.values(favs).flat().some(x=>x.url===it.url)){window.open(it.url,"_blank","noopener");return}location.hash="profile";
setTimeout(()=>{const d=[...$("vitrine").querySelectorAll("[data-u]")].find(x=>x.dataset.u===it.url);if(!d)return;d.scrollIntoView({block:"center"});d.classList.add("found");setTimeout(()=>d.classList.remove("found"),3000)},100)}
$("busca").oninput=()=>{const q=norm($("busca").value.trim()),box=$("achados");box.textContent="";box.hidden=!q;if(!q)return;
const vistos=new Set(),m=get("mv-sp",null)?get("mv-music",{}):{},junta=(lista,cat)=>(lista||[]).filter(it=>it&&!vistos.has(it.url)&&vistos.add(it.url)).map(it=>({it,cat}));
const l=[...Object.entries(favs).flatMap(([k,v])=>junta(v,tabs[k])),...junta(Object.values(get("mv-notas",{})),"Música"),...junta([get("mv-vibe",null)],"Minha música preferida"),...junta(m.tracks,"Música"),...junta(m.albums,"Álbum"),...junta(m.artists,"Artista"),...junta(Object.values(get("mv-filmes",{})),"Filme marcado"),...junta(get("mv-lista",[]),"Quero assistir")].filter(x=>norm(x.it.title+" "+(x.it.sub||"")+" "+(x.it.relato||"")).includes(q));
l.forEach(({it,cat})=>{const b=el("button",box);b.onclick=()=>go(it);
if(it.img){const i=el("img",b);i.src=it.img;i.alt=""}else el("i",b);
const t=el("span",b);el("strong",t,it.title);el("small",t,cat);
el("span",t,it.nota?"★".repeat(it.nota)+"☆".repeat(5-it.nota):"Sem nota");
el("em",t,it.relato||"Você ainda não escreveu um relato.")});if(!l.length)el("p",box,"Nada nos seus favoritos com esse nome.")};
$("busca").onkeydown=e=>{if(e.key==="Enter")$("achados").querySelector("button:not(.novo)")?.click();if(e.key==="Escape")$("achados").hidden=true};
let timer,seq=0;
$("busca").addEventListener("input",()=>{clearTimeout(timer);const id=++seq,q=$("busca").value.trim(),box=$("achados");if(q.length<2)return;
const status=el("p",box,"Buscando filmes e séries no TMDB…");if(!TMDB_KEY){status.textContent="Chave TMDB não configurada.";return}
timer=setTimeout(async()=>{try{
const [filmes,series]=await Promise.all([search("movie",q),search("tv",q)]);
if(id!==seq)return;
const todos=[...filmes.map(x=>({...x,tipo:"filme"})),...series.map(x=>({...x,tipo:"série"}))];
const meus=new Set([...(favs.movie||[]).map(x=>x.url),...(favs.tv||[]).map(x=>x.url)]);
const novos=todos.filter(x=>!meus.has(x.url));
status.textContent=novos.length?"Filmes e séries":"Nenhum resultado.";
novos.forEach(it=>{const b=el("button",box);b.className="novo";
if(it.img){const i=el("img",b);i.src=it.img;i.alt=""}else el("i",b);
const t=el("span",b);el("strong",t,it.title);el("small",t,it.sub+" • "+it.tipo);el("span",t,"+ Avaliar");
b.onclick=()=>{
const cat=it.tipo==="série"?"tv":"movie";
let f=(favs[cat]||[]).find(x=>x.url===it.url);
if(!f){f={...it};favs[cat]=(favs[cat]||[]).concat(f);save()}
box.hidden=true;$("busca").value="";review(f)}})}
catch(e){if(id===seq)status.textContent="Não consegui consultar o TMDB."}},400)});
pick("movie");
const perfis=get("mv-perfis",[]),sel=$("perfil");
const trocar=p=>{ativarPerfil(p);location.href=location.pathname+"#home";location.reload()};
[["","Meu perfil"],...perfis.map(p=>[p,p]),["+","+ Novo perfil"]].forEach(([v,t])=>{const o=el("option",sel,t);o.value=v});
sel.value=perfil;
sel.onchange=()=>{if(sel.value!=="+")return trocar(sel.value);
const n=(prompt("Nome do novo perfil")||"").trim().slice(0,30);if(!n||n==="+"){sel.value=perfil;return}
if(!perfis.includes(n)){set("mv-perfis",[...perfis,n]);nomearPerfil(n);}trocar(n)};
const uri=location.origin+location.pathname,local=location.protocol!=="file:";
let range="medium_term",sprun=0,md=null;
function topAlbums(items){const al={};items.forEach((t,i)=>{if(t.album.album_type==="single")return;const k=t.album.id;al[k]=al[k]||{n:0,score:0,a:t.album};al[k].n++;al[k].score+=50-i});
return Object.values(al).sort((x,y)=>y.n-x.n||y.score-x.score).slice(0,20).map(x=>map(x.a,who(x.a)))}
function songs(box,list){const notas=get("mv-notas",{});
Object.values(notas).concat(list.filter(x=>!notas[x.url])).forEach(x=>{const d=cover(box,x);
if(x.nota)el("p",d,"★".repeat(x.nota)+"☆".repeat(5-x.nota)).className="estrelas";
if(x.relato)el("p",d,"“"+x.relato+"”").className="aspas";
const b=el("button",d,x.nota||x.relato?"Editar":"Avaliar");b.onclick=()=>rate(x);d.querySelector("a").after(b)})}
function renderMusic(){const on=!!get("mv-sp",null);$("spdata").hidden=!on||!md;if(!on||!md)return;
["car5","car6","car7","car8","car9"].forEach(i=>$(i).textContent="");
songs($("car5"),md.tracks);
[["car6",md.albums],["car7",md.artists],["car8",md.followed],["car9",md.saved]].forEach(([i,l])=>{l.forEach(x=>cover($(i),x));if(!l.length)el("p",$(i),"Nada por aqui ainda.")})}
$("spuri").textContent=local?uri:"abra o MYVERSE em http://127.0.0.1 para conectar";
const SPID="aab92a64a1f94cbe825f0d523bdc35df";if(!get("mv-spid",""))set("mv-spid",SPID);$("spid").value=get("mv-spid",SPID);$("spid").oninput=()=>set("mv-spid",$("spid").value.trim());
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const rand=()=>b64(crypto.getRandomValues(new Uint8Array(48)));
$("splogin").onclick=async()=>{const id=$("spid").value.trim();
if(!local||!id){$("spmsg").textContent=local?"Cole o Client ID primeiro.":"O login não funciona abrindo o arquivo direto. Use o endereço http://127.0.0.1.";return}
const v=rand(),st=rand();set("mv-spv",{v,st});
const c=b64(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)));
location.href="https://accounts.spotify.com/authorize?"+new URLSearchParams({client_id:id,response_type:"code",redirect_uri:uri,state:st,code_challenge_method:"S256",code_challenge:c,show_dialog:"true",scope:"user-top-read user-library-read user-follow-read"})};
async function token(body){const r=await fetch("https://accounts.spotify.com/api/token",{method:"POST",body:new URLSearchParams({client_id:get("mv-spid",""),...body})});
if(!r.ok)throw r.status;const d=await r.json();if(body.grant_type==="authorization_code")set("mv-api",{});set("mv-sp",{a:d.access_token,r:d.refresh_token||body.refresh_token,exp:Date.now()+(d.expires_in-60)*1000})}
let renewing=null;
const emVoo={};
function api(path){const k=chave("mv-api:"+path),c=get("mv-api",{})[path];if(c&&Date.now()-c.em<36e5)return Promise.resolve(c.dados);
if(Date.now()<get("mv-429",0))return Promise.reject(429);
return emVoo[k]||(emVoo[k]=pedir(path).then(dados=>{if(!path.startsWith("search"))set("mv-api",{...get("mv-api",{}),[path]:{em:Date.now(),dados}});return dados}).finally(()=>delete emVoo[k]))}
async function pedir(path){let t=get("mv-sp",null);if(Date.now()>t.exp){renewing=renewing||token({grant_type:"refresh_token",refresh_token:t.r}).catch(e=>{if(e===400){set("mv-sp",null);$("spsetup").hidden=false;$("spmsg").textContent="O acesso ao Spotify expirou. Conecte de novo."}throw e}).finally(()=>renewing=null);await renewing;t=get("mv-sp",null)}
const r=await fetch("https://api.spotify.com/v1/"+path,{headers:{Authorization:"Bearer "+t.a}});if(!r.ok){if(r.status===429)set("mv-429",Date.now()+(+r.headers.get("Retry-After")||120)*1000);throw r.status}return r.json()}
const map=(x,sub)=>({title:x.name,sub,img:(x.images||x.album?.images||[])[0]?.url||"",url:x.external_urls.spotify});
const who=x=>x.artists.map(a=>a.name).join(", ");
async function music(){const on=!!get("mv-sp",null),id=++sprun;$("spsetup").hidden=on;$("spbar").hidden=!on;out.hidden=!on;if(!on)return;
$("spmsg").textContent="Carregando do Spotify…";
const q="&time_range="+range;let falhou=0;
const pega=async p=>{try{return await api(p)}catch(e){falhou=typeof e==="number"?e:-1;return null}};
const [tr,ar,fo,sa]=await Promise.all([pega("me/top/tracks?limit=50"+q),pega("me/top/artists?limit=20"+q),pega("me/following?type=artist&limit=20"),pega("me/albums?limit=20")]);
if(id!==sprun)return;
md={tracks:(tr?.items||[]).slice(0,20).map(x=>map(x,who(x))),albums:topAlbums(tr?.items||[]),artists:(ar?.items||[]).map(x=>map(x,"")),
followed:(fo?.artists.items||[]).map(x=>map(x,"")),saved:(sa?.items||[]).map(x=>map(x.album,who(x.album)))};
$("spmsg").textContent=!falhou?"":falhou===403?"O Spotify bloqueou esta conta (erro 403). O e-mail dela precisa estar em User Management no painel do app, e o dono do app precisa ter Premium.":falhou===429?"Muitos pedidos ao Spotify (erro 429). Deixe o app sem recarregar por alguns minutos e depois atualize uma vez.":falhou===401?"O acesso venceu (erro 401). Desconecte e conecte de novo.":"Parte dos dados não carregou (erro "+falhou+"). Tente de novo em instantes.";renderMusic()}
[["short_term","Último mês"],["medium_term","Últimos 6 meses"],["long_term","Cerca de um ano"]].forEach(([v,t])=>{const b=el("button",$("spbar"),t);b.setAttribute("aria-pressed",v===range);
b.onclick=()=>{range=v;[...$("spbar").children].forEach(x=>x.setAttribute("aria-pressed",x===b));music()}});
const out=el("button",$("spbar").parentNode,"Desconectar Spotify");out.onclick=()=>{set("mv-sp",null);set("mv-music",{});set("mv-api",{});homeArtists();md=null;renderMusic();$("spmsg").textContent="";music()};
(async()=>{const p=new URLSearchParams(location.search),saved=get("mv-spv",null);
if(p.has("code")||p.has("error")){history.replaceState(null,"",uri+"#music");route();
if(p.has("code")&&saved&&p.get("state")===saved.st){try{await token({grant_type:"authorization_code",code:p.get("code"),redirect_uri:uri,code_verifier:saved.v})}catch(e){$("spmsg").textContent="O Spotify recusou o login. Confira o Client ID e o endereço cadastrado."}}
else $("spmsg").textContent="Login cancelado ou expirado. Tente de novo."}
music();queueMicrotask(loadArtists)})();
function mostrarFoto(){const f=get("mv-foto","");const el=$("foto");if(!el)return;el.style.backgroundImage=f?`url("${f}")`:"";el.classList.toggle("tem",!!f)}
function processarFoto(file){
  if(!file)return;
  const img=new Image(),u=URL.createObjectURL(file);
  img.onload=()=>{
    const c=document.createElement("canvas");c.width=c.height=320;
    const m=Math.min(img.width,img.height);
    c.getContext("2d").drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,320,320);
    const data=c.toDataURL("image/jpeg",.85);
    set("mv-foto",data);URL.revokeObjectURL(u);mostrarFoto();
    if(window.conta){
      conta.token().then(t=>conta.pedir("/rest/v1/perfis?id=eq."+conta.sessao().uid,{method:"PATCH",body:{foto:data},token:t}))
        .then(()=>alert("Foto salva!"))
        .catch(e=>alert("Erro ao salvar: "+(e.texto||e.status||"")));
    }
  };
  img.onerror=()=>{URL.revokeObjectURL(u);alert("Não consegui abrir a imagem.")};
  img.src=u;
}
document.addEventListener("change",e=>{
  if(e.target&&e.target.id==="fotoin"){
    const file=e.target.files&&e.target.files[0];
    if(file)processarFoto(file);
    e.target.value="";
  }
});
mostrarFoto();
const dica=el("div",document.body);dica.id="dica";dica.hidden=true;
document.addEventListener("mouseover",e=>{const t=e.target.closest(".car h3,.car small");dica.hidden=!t||!t.textContent;if(dica.hidden)return;
dica.textContent=t.textContent;const r=t.getBoundingClientRect();
dica.style.left=Math.max(8,Math.min(r.left,document.documentElement.clientWidth-dica.offsetWidth-8))+"px";
dica.style.top=Math.max(8,r.top-dica.offsetHeight-8)+"px"});
let sobre=null;
document.addEventListener("mouseover",e=>sobre=e.target);
addEventListener("scroll",()=>{if(!sobre?.matches(":hover"))dica.hidden=true},true);
document.addEventListener("mouseout",e=>{if(!e.relatedTarget){dica.hidden=true;alvo=null}});
const sinopses={};let alvo=null;
document.addEventListener("mouseover",async e=>{const img=e.target.closest("#car img,#car11 img,#car10 img,#vitrine img,#clista img");alvo=img;if(!img)return;
const url=img.closest("a")?.href||"",m=url.match(/themoviedb\.org\/(movie|tv)\/(\d+)/);if(!m)return;
const mostra=t=>{if(alvo!==img)return;dica.textContent=(img.closest("a").querySelector("h3")?.textContent||"")+"\n"+t;dica.hidden=false;const r=img.getBoundingClientRect(),w=document.documentElement.clientWidth;
dica.style.left=Math.max(8,Math.min(r.right+10+dica.offsetWidth>w?r.left-dica.offsetWidth-10:r.right+10,w-dica.offsetWidth-8))+"px";
dica.style.top=Math.max(8,Math.min(r.top,innerHeight-dica.offsetHeight-8))+"px"};
const chaveTmdb=$("key").value.trim();if(!chaveTmdb){mostra("Salve sua chave do TMDB no Profile para ver a sinopse.");return}
try{if(sinopses[url]===undefined){mostra("Carregando sinopse…");
sinopses[url]=(await json(`https://api.themoviedb.org/3/${m[1]}/${m[2]}?api_key=${encodeURIComponent(chaveTmdb)}&language=pt-BR`)).overview||""}
mostra(sinopses[url]||"O TMDB não tem sinopse em português para este título.")}catch(x){mostra("Não consegui buscar a sinopse.")}});
document.querySelectorAll(".car").forEach(r=>{const faixa=document.createElement("div");faixa.className="faixa";r.before(faixa);faixa.append(r);
[["‹",-1,"Voltar"],["›",1,"Avançar"]].forEach(([t,dir,nome])=>{const b=document.createElement("button");b.textContent=t;b.type="button";b.className="seta";dir<0?faixa.prepend(b):faixa.append(b);b.setAttribute("aria-label",nome);
b.onclick=()=>{r.hold=Date.now()+15000;const fim=r.scrollWidth-r.clientWidth,x=r.scrollLeft;
r.scrollTo({left:dir<0&&x<=4?fim:dir>0&&x>=fim-4?0:x+dir*r.clientWidth*.8,behavior:"smooth"})}})});
const rows=[$("car2"),$("car3"),$("car4")];
let ctl=null,tocando=false,api_sp=null,pedido=false;
const idFaixa=u=>(u.match(/open\.spotify\.com\/(?:intl-[\w-]+\/)?track\/(\w+)/)||[])[1];
function definirVibe(x){set("mv-vibe",{title:x.title,sub:x.sub||"",img:x.img||"",url:x.url});parar();vibe()}
function parar(){ctl?.pause();tocando=false;$("vdock").hidden=true}
function spotifyApi(){return api_sp=api_sp||new Promise((ok,no)=>{window.onSpotifyIframeApiReady=ok;const sc=document.createElement("script");sc.src="https://open.spotify.com/embed/iframe-api/v1";sc.onerror=()=>{api_sp=null;sc.remove();no()};document.head.append(sc)})}
async function tocar(x){if(tocando){ctl.pause();return}$("pclose").click();$("vdock").hidden=false;const uri="spotify:track:"+idFaixa(x.url);
if(ctl){ctl.loadUri(uri);ctl.play();return}if(pedido)return;pedido=true;
try{(await spotifyApi()).createController($("vframe"),{uri,height:152},c=>{ctl=c;c.addListener("ready",()=>c.play());c.addListener("playback_update",e=>{const t=!e.data.isPaused;if(t!==tocando){tocando=t;vibe()}})})}
catch(e){pedido=false;$("vdock").hidden=true;alert("Não consegui carregar o player do Spotify. Confira a conexão.")}}
$("vfechar").onclick=()=>{parar();vibe()};
function montarVibe(box){box.textContent="";const x=get("mv-vibe",null);
if(x){if(x.img){const i=el("img",box);i.src=x.img;i.alt=""}else el("i",box);const t=el("div",box);el("small",t,"Minha música preferida");el("strong",t,x.title);el("small",t,x.sub);
const b=el("button",box,tocando?"❚❚ Pausar":"▶ Tocar");b.type="button";b.className="vplay";b.onclick=()=>tocar(x);const tr=el("button",box,"Trocar");tr.type="button";tr.onclick=()=>{parar();set("mv-vibe",null);vibe()}}
else{const disco=el("span",box,"♪");disco.className="disco";disco.setAttribute("aria-hidden","true");const txt=el("div",box);txt.className="convite";el("strong",txt,"Coloque aqui sua música favorita");el("small",txt,"Ela vira a trilha sonora do seu perfil.");const t=el("div",box);t.className="vbusca";
if(!get("mv-sp",null)){const l=el("a",t,"Conecte o Spotify na aba Music para pesquisar.");l.href="#music";return}
const i=el("input",t);i.type="search";i.placeholder="Buscar música ou artista";i.setAttribute("aria-label","Pesquisar música no Spotify");i.autocomplete="off";
const msg=el("small",t);msg.setAttribute("role","status");const lista=el("div",t);lista.className="sugestoes";lista.hidden=true;let espera,n=0;
i.oninput=()=>{clearTimeout(espera);const id=++n,q=i.value.trim();lista.hidden=true;lista.textContent="";msg.textContent=q.length<2?"":"Buscando…";if(q.length<2)return;
espera=setTimeout(async()=>{try{const r=await api("search?type=track&limit=8&q="+encodeURIComponent(q));if(id!==n)return;const l=r.tracks.items.map(x=>map(x,who(x)));
msg.textContent=l.length?"":"Nenhuma música encontrada.";lista.hidden=!l.length;l.forEach(x=>{const o=el("button",lista);o.type="button";if(x.img){const im=el("img",o);im.src=x.img;im.alt=""}const d=el("span",o);el("strong",d,x.title);el("small",d,x.sub);o.onclick=()=>definirVibe(x)})}
catch(e){if(id===n)msg.textContent="Não consegui pesquisar. Tente reconectar o Spotify na aba Music."}},300)};
i.onkeydown=e=>{if(e.key==="Enter")lista.querySelector("button")?.click();if(e.key==="Escape")lista.hidden=true}}}
function vibe(){$("vdock").classList.toggle("mini",tocando);montarVibe($("vibe"));const v=$("ficha").querySelector(".vibe");if(v)montarVibe(v)}
let atual=null;
function abrirPlayer(x){const m=x.url.match(/open\.spotify\.com\/(track|album)\/(\w+)/);if(!m)return;parar();vibe();atual=m[1]==="track"?x:null;$("pframe").src=`https://open.spotify.com/embed/${m[1]}/${m[2]}`;$("player").hidden=false;painel()}
function painel(){$("pacoes").hidden=!atual;$("player").classList.toggle("mini",!!atual&&(!!get("mv-notas",{})[atual.url]||get("mv-vibe",null)?.url===atual.url));if(!atual)return;const n=get("mv-notas",{})[atual.url],pref=get("mv-vibe",null)?.url===atual.url;
$("pnome").textContent=atual.title;$("psub").textContent=[atual.sub,n?.nota?"★".repeat(n.nota)+"☆".repeat(5-n.nota):""].filter(Boolean).join("  ");
$("pavaliar").textContent=n?"★ Editar avaliação":"★ Avaliar";$("ppref").textContent=pref?"♥ É sua preferida":"♡ Tornar minha preferida";$("ppref").disabled=pref}
$("pavaliar").onclick=()=>rate(atual);$("ppref").onclick=()=>{definirVibe(atual);painel()};$("rev").addEventListener("close",()=>setTimeout(painel));
function cover(box,x){const d=el("div",box),a=el("a",d);a.href=x.url;a.target="_blank";a.rel="noopener";
if(x.img){const i=el("img",a);i.src=x.img;i.alt=""}else el("div",a).className="ph";el("h3",a,x.title);el("small",a,x.sub);
const m=x.url.match(/^https:\/\/open\.spotify\.com\/(track|album)\/(\w+)/);
if(m){const play=el("button",d,"▶");play.type="button";play.className="tocar";play.setAttribute("aria-label","Ouvir "+x.title);play.onclick=()=>abrirPlayer(x)}
if(m&&m[1]==="track"){const b=el("button",d,"♥ Minha preferida");b.type="button";b.onclick=()=>definirVibe(x)}return d}
$("pclose").onclick=()=>{$("pframe").src="about:blank";$("player").hidden=true};
function rate(x){const notas=get("mv-notas",{}),it={...x,...notas[x.url],track:true};
review(it,()=>{if(it.nota||it.relato)notas[it.url]=it;else delete notas[it.url];set("mv-notas",notas);homeArtists()})}
function homeArtists(){const on=!!get("mv-sp",null),m=on?get("mv-music",{}):{},notas=get("mv-notas",{});
$("artsec").hidden=!on&&!Object.keys(notas).length;rows.forEach(r=>r.textContent="");
(m.artists||[]).forEach(x=>cover($("car2"),x));(m.albums||[]).forEach(x=>cover($("car4"),x));
songs($("car3"),m.tracks||[]);
["car12","car13","car14"].forEach(i=>$(i).textContent="");songs($("car12"),m.tracks||[]);(m.albums||[]).forEach(x=>cover($("car13"),x));(m.artists||[]).forEach(x=>cover($("car14"),x));
["car12","car13","car14"].forEach(i=>$(i).closest("section").hidden=!$(i).childElementCount);
$("pmsg").textContent=["car12","car13","car14"].some(i=>$(i).childElementCount)?"":"Conecte o Spotify na aba Music para suas músicas aparecerem aqui.";ficha();renderMusic();setTimeout(gostos)}
async function loadArtists(){homeArtists();if(!get("mv-sp",null))return;
try{const [ar,tr]=await Promise.all(["artists","tracks"].map(k=>api(`me/top/${k}?limit=${k==="tracks"?50:20}&time_range=medium_term`)));
set("mv-music",{artists:ar.items.map(x=>map(x,"")),tracks:tr.items.slice(0,20).map(x=>map(x,who(x))),
albums:topAlbums(tr.items)});homeArtists()}catch(e){}}
setInterval(()=>{if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
rows.concat(["car5","car6","car7","car8","car9"].map($)).forEach(r=>{if(r.closest("main").hidden)return;const c=r.firstElementChild;if(!c||Date.now()<r.hold||r.matches(":hover,:focus-within"))return;const end=r.scrollLeft+r.clientWidth>=r.scrollWidth-4;
r.scrollTo({left:end?0:r.scrollLeft+c.offsetWidth+20,behavior:"smooth"})})},3500);
addEventListener("hashchange",()=>{if(!$("home").hidden)loadArtists();if(!$("music").hidden)music()});
const abas={cartaz:"Em cartaz",breve:"Em breve",lista:"Quero assistir",notas:"Minhas notas"};
let aba="cartaz",crun=0;const cache={};
function filmes(tipo){const chave=$("key").value.trim(),id=tipo+chave;
return cache[id]=cache[id]||(async()=>{const d=new Date();d.setDate(d.getDate()+1);
const amanha=d.toLocaleDateString("sv-SE");
const base=(tipo==="cartaz"?"movie/now_playing?":`discover/movie?with_release_type=2|3&sort_by=popularity.desc&release_date.gte=${amanha}&`)+`language=pt-BR&region=BR&api_key=${encodeURIComponent(chave)}&page=`;
const um=await json("https://api.themoviedb.org/3/"+base+1);
const mais=await Promise.all(Array.from({length:Math.max(0,Math.min(um.total_pages,5)-1)},(_,i)=>json("https://api.themoviedb.org/3/"+base+(i+2))));
const vistos=new Set();
return [um,...mais].flatMap(p=>p.results).filter(m=>!vistos.has(m.id)&&vistos.add(m.id)).map(m=>{const url="https://www.themoviedb.org/movie/"+m.id;sinopses[url]=m.overview||"";
return{title:m.title,sub:(m.release_date||"").split("-").reverse().join("/"),img:m.poster_path?"https://image.tmdb.org/t/p/w342"+m.poster_path:"",url,sinopse:m.overview||""}})})().catch(e=>{delete cache[id];throw e})}
const erro=e=>e===401?"O TMDB recusou a chave. Confira no Profile.":"Não consegui carregar os filmes. Confira a conexão e recarregue a página.";
const semChave="A lista de filmes do TMDB ainda não está disponível.";
function jaVi(u){const m=get("mv-filmes",{})[u];return (m?.visto??(tem(achar(u))||tem(m)?true:null))===true}
function filme(box,x){const {sinopse,...it}=x,lista=get("mv-lista",[]),na=lista.some(y=>y.url===it.url);
const f=achar(it.url);
card(box,it,na?"Tirar da lista":"Quero assistir",()=>{set("mv-lista",na?lista.filter(y=>y.url!==it.url):lista.concat({...it,sinopse}));
if(!na&&window.myverseCurtir)window.myverseCurtir({title:it.title,url:it.url,img:it.img,tipo:"quero"});
cinema()});
const d=box.lastChild,r=tem(f)?f:get("mv-filmes",{})[it.url];
const qa=d.querySelector(":scope>button");if(jaVi(it.url))qa.remove();else qa.className="flag";
if(r?.nota)el("p",d,"★".repeat(r.nota)+"☆".repeat(5-r.nota));if(r?.relato)el("p",d,r.relato).className="relato";
acoes(d,it);d.querySelector(".acoes").prepend(...d.querySelectorAll(":scope>button.flag"));if(sinopse){const s=el("details",d);el("summary",s,"Sinopse");el("p",s,sinopse)}}
async function cinema(){if($("cinema").hidden)return;const id=++crun,box=$("clista"),msg=$("cmsg");
[...$("ctabs").children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===aba));
let l;
if(aba==="lista")l=get("mv-lista",[]).filter(y=>!jaVi(y.url));
else if(aba==="notas"){const f=["movie","tv"].flatMap(k=>favs[k]||[]).filter(tem);l=f.concat(Object.values(get("mv-filmes",{})).filter(x=>tem(x)&&!f.some(y=>y.url===x.url)))}
else{if(!$("key").value.trim()){box.textContent="";msg.textContent=semChave;return}
msg.textContent="Carregando…";box.textContent="";try{l=await filmes(aba)}catch(e){if(id===crun)msg.textContent=erro(e);return}}
if(id!==crun)return;box.textContent="";
msg.textContent=l.length?"":aba==="lista"?"Sua lista está vazia. Use “Quero assistir” em um filme.":aba==="notas"?"Você ainda não avaliou nenhum filme ou série.":"Nenhum filme encontrado.";
l.forEach(x=>filme(box,x))}
Object.entries(abas).forEach(([k,v])=>{const b=el("button",$("ctabs"),v);b.dataset.k=k;b.onclick=()=>{aba=k;cinema()}});
let homeChave;
async function emCartaz(){if($("home").hidden)return;const chave=$("key").value.trim(),box=$("car10"),msg=$("hmsg");
if(!chave){msg.textContent=semChave;box.textContent="";return}
if(homeChave===chave)return;homeChave=chave;msg.textContent="Carregando…";
try{const l=await filmes("cartaz");box.textContent="";msg.textContent=l.length?"":"Nenhum filme em cartaz encontrado.";
l.forEach(x=>{const d=el("div",box),a=el("a",d);a.href=x.url;a.target="_blank";a.rel="noopener";
if(x.img){const i=el("img",a);i.src=x.img;i.alt="";i.loading="lazy";i.decoding="async"}else el("div",a).className="ph";
el("h3",a,x.title);el("p",d,x.sinopse||"Sem sinopse em português.").className="sinopse";
const {sinopse,...it}=x,r=tem(achar(x.url))?achar(x.url):get("mv-filmes",{})[x.url];if(r?.nota)el("p",d,"★".repeat(r.nota)+"☆".repeat(5-r.nota)).className="estrelas";acoes(d,it)})}
catch(e){homeChave=null;msg.textContent=erro(e)}}
addEventListener("hashchange",()=>{cinema();emCartaz();ficha()});vibe();cinema();emCartaz();
const universos={music:"Music",cinema:"Cinema",geekverse:"Geekverse",books:"Books",news:"News"};
let grun=0,gmusica=null;
const dois=l=>{const n={};l.forEach(x=>n[x]=(n[x]||0)+1);return Object.keys(n).sort((a,b)=>n[b]-n[a]).slice(0,2)};
async function gostos(){const id=++grun,meus=get("mv-gostos",{});
const urls=[...new Set([...(favs.movie||[]),...(favs.tv||[]),...assistidos()].map(x=>x.url))].slice(0,30);
const cine=dois((await Promise.all(urls.map(generos))).flat());
if(!meus.music&&!gmusica&&get("mv-sp",null))gmusica=api("me/top/artists?limit=30&time_range=medium_term").then(r=>dois(r.items.flatMap(a=>a.genres||[]))).catch(()=>{gmusica=null;return[]});
const auto={music:get("mv-sp",null)&&gmusica?await gmusica:[],cinema:cine,geekverse:(favs.char||[]).slice(0,2).map(x=>x.title),books:[],news:[]};
if(id!==grun)return;const frases=[];
for(const k in universos){const a=$("orbit").querySelector(`a[href="#${k}"]`),l=meus[k]?meus[k].split(",").map(x=>x.trim()).filter(Boolean).slice(0,2):auto[k];
a.querySelector(".ramos")?.remove();if(!l.length)continue;const r=el("span",a);r.className="ramos"+(k==="music"?" cima":"");l.forEach(x=>el("span",r,x).title=x);frases.push(universos[k]+": "+l.join(" e "))}
$("resumo").textContent=frases.length?"Minha vibe. "+frases.join(". ")+".":"Favorite filmes ou escreva seus gostos para montar sua vibe."}
$("gedit").onclick=()=>{const meus=get("mv-gostos",{}),box=$("gcampos"),d=$("gdlg");box.textContent="";
for(const k in universos){const l=el("label",box,universos[k]),i=el("input",l);i.value=meus[k]||"";i.name=k;i.maxLength=60;i.placeholder=k==="books"?"Ex.: fantasia, romance":"Automático ou seu texto"}
d.returnValue="";d.onclose=()=>{if(d.returnValue!=="ok")return;set("mv-gostos",Object.fromEntries([...box.querySelectorAll("input")].map(i=>[i.name,i.value.trim()])));gostos()};d.showModal()};
addEventListener("hashchange",()=>gostos());gostos();
let sseq=0,stimer;
$("busca").addEventListener("input",()=>{clearTimeout(stimer);const id=++sseq,q=$("busca").value.trim(),box=$("achados");if(q.length<2||!get("mv-sp",null))return;
stimer=setTimeout(async()=>{try{const r=await api("search?type=track&limit=6&q="+encodeURIComponent(q));if(id!==sseq)return;el("p",box,"Músicas no Spotify");
r.tracks.items.map(x=>map(x,who(x))).forEach(x=>{const b=el("button",box);b.className="novo";b.type="button";if(x.img){const i=el("img",b);i.src=x.img;i.alt=""}else el("i",b);const t=el("span",b);el("strong",t,x.title);el("small",t,x.sub);el("span",t,"▶ Ouvir");b.onclick=()=>{box.hidden=true;$("busca").value="";go(x)}})}
catch(e){if(id===sseq)el("p",box,"Não consegui consultar o Spotify.")}},400)});
