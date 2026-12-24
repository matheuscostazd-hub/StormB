
{const msg=t=>$("cmsg2").textContent=t,chaveT=()=>get("mv-key","");
const T=(path,q={},opt)=>fetch("https://api.themoviedb.org/3/"+path+"?"+new URLSearchParams({api_key:chaveT(),language:"pt-BR",...q}),opt).then(r=>{if(!r.ok)throw r.status;return r.json()});
const item=(m,k)=>({title:m.title||m.name,sub:(m.release_date||m.first_air_date||"").slice(0,4),img:m.poster_path?"https://image.tmdb.org/t/p/w342"+m.poster_path:"",url:`https://www.themoviedb.org/${k}/${m.id}`});
$("cks").onclick=()=>{const v=$("ck").value.trim();if(!v)return;set("mv-key",v);$("key").value=v;$("ckey").hidden=true;keyUI();cinema();emCartaz();msg("Chave salva. Agora escolha o que conectar.")};
function juntar(it,o){const lista=get("mv-lista",[]),m=get("mv-filmes",{}),k=it.url.includes("/tv/")?"tv":"movie";
if(o.lista&&!lista.some(x=>x.url===it.url))set("mv-lista",lista.concat(it));
let f=achar(it.url);if(o.fav&&!f){f={...it};favs[k]=(favs[k]||[]).concat(f)}
if(o.nota||o.relato||o.visto){const a=m[it.url]||{};m[it.url]={...it,...a,visto:true,nota:a.nota||o.nota,relato:a.relato||o.relato,quando:a.quando||o.quando,ano:a.ano||o.ano};set("mv-filmes",m)}
if(f){const a=m[it.url]||{};f.nota=f.nota||a.nota||o.nota;f.relato=f.relato||a.relato||o.relato}}
async function trazer(){const t=get("mv-tmdb",null);if(!t)return;msg("Trazendo seus filmes e séries do TMDB…");
try{const conta=await T("account",{session_id:t});let n=0;
for(const [lista,o] of [["favorite",{fav:true}],["rated",{}],["watchlist",{lista:true}]])for(const [plural,k] of [["movies","movie"],["tv","tv"]])for(let pg=1,tot=1;pg<=tot&&pg<=50;pg++){const r=await T(`account/${conta.id}/${lista}/${plural}`,{session_id:t,page:pg});tot=r.total_pages;r.results.forEach(x=>{juntar(item(x,k),{...o,nota:lista==="rated"?Math.max(1,Math.round(x.rating/2)):undefined});n++})}
atualizar();msg(`TMDB conectado: ${n} registros importados.`)}catch(e){atualizar();msg("Não consegui trazer os dados do TMDB. Confira a chave e toque em Conectar de novo."),set("mv-tmdb",null)}estado()}
$("ctm").onclick=async()=>{if(get("mv-tmdb",null))return trazer();if(!chaveT()){msg("A conexão com o TMDB ainda não está disponível.");return}
if(!/^http/.test(location.protocol))return msg("Abra o app pelo arquivo .bat para conectar.");
try{const r=await T("authentication/token/new");location.href=`https://www.themoviedb.org/authenticate/${r.request_token}?redirect_to=${encodeURIComponent(location.origin+location.pathname+"?tmdb=1")}`}catch(e){msg("O TMDB recusou a chave. Use a “Chave da API” (v3), não o token de leitura.")}};
function csv(t){const l=[];let r=[],c="",q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch!=='"')c+=ch;else if(t[i+1]==='"'){c+='"';i++}else q=false}else if(ch==='"')q=true;else if(ch===","){r.push(c);c=""}else if(ch==="\n"){r.push(c.replace(/\r$/,""));l.push(r);r=[];c=""}else c+=ch}if(c||r.length){r.push(c);l.push(r)}
const [h,...v]=l;return v.map(x=>Object.fromEntries(h.map((k,i)=>[k.replace("\ufeff",""),x[i]||""])))}
async function unzip(f){const b=await f.arrayBuffer(),v=new DataView(b),u=new Uint8Array(b),dec=new TextDecoder(),out={};
let e=b.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error("zip");
let p=v.getUint32(e+16,true);for(let i=v.getUint16(e+10,true);i>0;i--){const met=v.getUint16(p+10,true),tam=v.getUint32(p+20,true),ln=v.getUint16(p+28,true),loc=v.getUint32(p+42,true),nome=dec.decode(u.subarray(p+46,p+46+ln));
p+=46+ln+v.getUint16(p+30,true)+v.getUint16(p+32,true);if(!nome.endsWith(".csv")||/(^|\/)(deleted|orphaned)\//.test(nome))continue;
const ini=loc+30+v.getUint16(loc+26,true)+v.getUint16(loc+28,true),dados=u.subarray(ini,ini+tam);
out[nome]=met===0?dec.decode(dados):await new Response(new Blob([dados]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text()}
return out}
const nomes=["diary.csv","reviews.csv","ratings.csv","watched.csv","watchlist.csv","likes/films.csv"];
$("clb").onchange=async e=>{const fs=[...e.target.files];e.target.value="";if(!fs.length)return;msg("Lendo o arquivo do Letterboxd…");
try{const textos=[];for(const f of fs){if(/\.zip$/i.test(f.name)){const z=await unzip(f);for(const [caminho,t] of Object.entries(z)){if(/(^|\/)lists\/|(^|\/)likes\/(?!films\.csv)/.test(caminho))continue;const n=nomes.find(n=>caminho===n||caminho.endsWith("/"+n));if(n)textos.push([n,t])}}else textos.push([f.name.toLowerCase()==="films.csv"?"likes/films.csv":f.name.toLowerCase(),await f.text()])}
const todos=new Map();for(const [n,t] of textos){if(!nomes.includes(n))continue;for(const x of csv(t)){if(!x.Name)continue;const k=x.Name+"|"+x.Year,o=todos.get(k)||{nome:x.Name,ano0:x.Year};todos.set(k,o);
if(n!=="diary.csv"&&n!=="reviews.csv"&&/^https:\/\/boxd\.it\//.test(x["Letterboxd URI"]))o.uri=o.uri||x["Letterboxd URI"];
if(n==="watchlist.csv")o.lista=true;else if(n==="likes/films.csv")o.fav=true;else o.visto=true;
if(x.Rating)o.nota=Math.max(1,Math.round(+x.Rating));if(x.Review)o.relato=x.Review;
const d=x["Watched Date"];if(d&&(!o.quando||Date.parse(d+"T12:00")>o.quando)){o.quando=Date.parse(d+"T12:00");o.ano=+d.slice(0,4)}}}
if(!todos.size)return msg("Não encontrei filmes. Escolha o .zip exportado pelo Letterboxd.");
const l=[...todos.values()],fora=[];
const semCapa=o=>juntar({title:o.nome,sub:o.ano0,img:"",url:o.uri||"https://boxd.it/x-"+encodeURIComponent(o.nome+"-"+o.ano0)},o);
const limpar=u=>{if(!u)return;favs.movie=(favs.movie||[]).filter(x=>x.url!==u);const m=get("mv-filmes",{});delete m[u];set("mv-filmes",m);set("mv-lista",get("mv-lista",[]).filter(x=>x.url!==u))};
if(!chaveT())l.forEach(semCapa);else for(let i=0;i<l.length;i+=8){msg(`Procurando capas: ${i} de ${l.length}…`);await Promise.all(l.slice(i,i+8).map(async o=>{try{const r=await T("search/movie",{query:o.nome,year:o.ano0});if(r.results[0]){limpar(o.uri);juntar(item(r.results[0],"movie"),o)}else{fora.push(o.nome);semCapa(o)}}catch(x){fora.push(o.nome);semCapa(o)}}))}
atualizar();msg(`Letterboxd importado: ${l.length} filmes.`+(!chaveT()?" Por enquanto, sem as capas.":fora.length?` ${fora.length} ficaram sem capa.`:""))}catch(x){msg("Não consegui ler o arquivo. Escolha o .zip original do Letterboxd.")}};
function estado(){$("csp").textContent=get("mv-sp",null)?"✓ Spotify conectado":"Conectar com Spotify";$("ctm").textContent=get("mv-tmdb",null)?"Atualizar do TMDB":"Conectar com TMDB"}
$("csp").onclick=()=>{location.hash="music";if(!get("mv-sp",null))$("splogin").click()};
addEventListener("hashchange",estado);estado();
(async()=>{const p=new URLSearchParams(location.search);if(!p.has("tmdb"))return;history.replaceState(null,"",location.pathname+"#home");
if(p.get("approved")!=="true")return msg("Conexão com o TMDB cancelada.");
try{const r=await T("authentication/session/new",{},{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({request_token:p.get("request_token")})});set("mv-tmdb",r.session_id);trazer()}catch(e){msg("Não consegui concluir a conexão com o TMDB. Tente de novo.")}})()}
