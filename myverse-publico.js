{const caixa=document.createElement("div");caixa.hidden=true;
const PARTES=[["assistidos","Filmes assistidos"],["avaliacoes","Minhas avaliações (com o texto)"],["filmes","Filmes favoritos"],["series","Séries favoritas"],["musicas","Músicas"],["geek","Universos e personagens"],["livros","Livros"]];
caixa.innerHTML=`<h3>Perfil público</h3><p id="pbestado" role="status"></p><p><label>Sobre mim <input id="pbbio" maxlength="160" style="width:100%"></label></p>
<fieldset id="pbpartes"><legend>O que aparece</legend>${PARTES.map(([k,n])=>`<label><input type="checkbox" value="${k}" checked> ${n}</label> `).join("")}</fieldset>
<p><button type="button" id="pbpublicar">Publicar</button> <button type="button" id="pbocultar">Tornar privado</button> <button type="button" id="pblink">Copiar link</button> <a id="pbver">Ver meu perfil</a></p>`;
$("ctdentro").append(caixa);
const atalho=document.createElement("a");atalho.textContent="Perfil público";atalho.hidden=true;$("nav").append(atalho);
let perfilSb=null;const estado=t=>$("pbestado").textContent=t;
const link=()=>new URL("perfil.html?u="+perfilSb.usuario,location.href).href;
function mostrar(t){const p=perfilSb.publico;estado(t||(p?`Público como @${perfilSb.usuario}.`:`Privado. Só você vê o @${perfilSb.usuario}.`));
$("pbpublicar").textContent=p?"Atualizar perfil público":"Publicar";$("pbocultar").hidden=!p;$("pbver").href=link();atalho.href=p?link():"#profile";atalho.hidden=false}
async function carregar(){const s=conta.sessao();caixa.hidden=!s;if(!s){atalho.hidden=true;return}
try{perfilSb=(await conta.pedir(`/rest/v1/perfis?id=eq.${s.uid}&select=usuario,publico,vitrine`,{token:await conta.token()}))[0];
const v=perfilSb.vitrine;if(v){$("pbbio").value=v.bio||"";caixa.querySelectorAll("[type=checkbox]").forEach(c=>c.checked=c.value in v||(!v.stats&&["assistidos","avaliacoes"].includes(c.value)))}mostrar()}
catch(e){caixa.hidden=false;estado(e.status===400?"Falta rodar o arquivo myverse-banco-etapa3.sql no Supabase.":"Não consegui carregar o perfil público agora.")}}
function montar(){const item=x=>({t:x.title,i:x.img||"",n:x.nota||0}),lista=k=>[...(favs[k]||[])].sort((a,b)=>(b.nota||0)-(a.nota||0)).slice(0,6).map(item);
const vibe=get("mv-vibe",null),mus=Object.values(get("mv-notas",{})).sort((a,b)=>(b.nota||0)-(a.nota||0)).slice(0,5);
const vistos=[...assistidos()].sort((a,b)=>(b.quando||0)-(a.quando||0)),notas=vistos.map(x=>x.nota).filter(Boolean);
const tudo={assistidos:vistos.slice(0,200).map(x=>({...item(x),o:x.onde||""})),
avaliacoes:vistos.filter(x=>x.relato).slice(0,100).map(x=>({...item(x),r:x.relato.slice(0,1500)})),filmes:lista("movie"),series:lista("tv"),musicas:[...(vibe?[vibe]:[]),...mus.filter(m=>m.url!==vibe?.url)].slice(0,5).map(item),geek:lista("char"),livros:lista("book")};
const v={nome:get("mv-name","")||perfilSb.usuario,foto:get("mv-foto",""),bio:$("pbbio").value.trim()};
v.stats=[[vistos.length,"filmes assistidos"],[notas.length,"avaliados"],[notas.length?(notas.reduce((a,b)=>a+b,0)/notas.length).toFixed(1).replace(".",",")+" ★":"–","nota média"],[(favs.movie||[]).length,"favoritos"]];
caixa.querySelectorAll("[type=checkbox]:checked").forEach(c=>v[c.value]=tudo[c.value]);return v}
async function gravar(corpo){try{const s=conta.sessao();perfilSb=(await conta.pedir("/rest/v1/perfis?id=eq."+s.uid,{method:"PATCH",body:corpo,token:await conta.token(),prefer:"return=representation"}))[0];mostrar()}
catch(e){estado("Não deu para salvar. Confira se o myverse-banco-etapa3.sql foi rodado.")}}
$("pbpublicar").onclick=()=>{
  const s=conta.sessao(),dono=get("mv-sync",{})?.uid;
  if(!s||(dono&&dono!==s.uid)){estado("Saia e entre de novo antes de publicar. Os dados locais não são desta conta.");return}
  perfilSb&&gravar({publico:true,vitrine:montar()});
};
$("pbocultar").onclick=()=>gravar({publico:false});
$("pblink").onclick=async()=>{try{await navigator.clipboard.writeText(link());estado(location.hostname==="127.0.0.1"?"Link copiado. Por enquanto ele só abre neste computador.":"Link copiado.")}catch(e){estado(link())}};
addEventListener("conta",carregar);carregar()}
