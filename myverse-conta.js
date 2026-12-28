{const URL_SB="https://lzrdggdrvtslkfguxycj.supabase.co",CHAVE="sb_publishable_dhRi9j2D-uKwzfoxoH2hXg_9IcXxwV0";
const caixa=document.createElement("section");caixa.id="conta";caixa.style.marginBottom="1.25rem";
caixa.innerHTML=`<h2>Minha conta</h2><p id="ctmsg2"></p>
<div id="ctfora"><button type="button" id="ctabrir">Entrar ou criar conta</button></div>
<div id="ctdentro" hidden><p id="ctquem"></p><p id="ctescolha" hidden><button type="button" id="ctbaixar">Usar os dados da conta</button> <button type="button" id="ctsubir">Enviar os dados deste aparelho</button></p><button type="button" id="ctsair">Sair</button></div>`;
$("gcard").parentElement.prepend(caixa);
const portao=document.createElement("dialog");portao.id="portao";portao.setAttribute("aria-labelledby","pttitulo");
portao.innerHTML=`<div class="pt-caixa"><div class="pt-orbita" aria-hidden="true"><i></i><i></i><i></i><b>M</b></div>
<p class="pt-marca">MYVERSE</p><h2 id="pttitulo">Qual é o teu MYVERSE?</h2><p class="pt-sub">Filmes, músicas e histórias que contam quem você é.</p>
<div class="pt-abas"><button type="button" id="abaentrar">Entrar</button><button type="button" id="abacriar">Criar conta</button></div>
<form id="ctform" novalidate>
<label id="ptuser">Nome de usuário<input id="ctuser" maxlength="20" autocomplete="off" autocapitalize="none" placeholder="seu_nome"></label>
<label>E-mail<input id="ctemail" type="email" autocomplete="email" placeholder="voce@email.com"></label>
<label>Senha<input id="ctsenha" type="password" placeholder="Pelo menos 6 caracteres"></label>
<p id="ctmsg" role="status"></p><button id="ctenviar" class="pt-principal">Entrar</button></form>
<button type="button" id="ptpular" class="pt-pular">Continuar sem conta</button></div>`;
document.body.append(portao);
let criando=false;
const modo=c=>{criando=c;$("ptuser").hidden=!c;$("ctenviar").textContent=c?"Criar meu MYVERSE":"Entrar";$("ctsenha").autocomplete=c?"new-password":"current-password";
$("abaentrar").setAttribute("aria-pressed",!c);$("abacriar").setAttribute("aria-pressed",c);$("ctmsg").textContent=""};
const pular=()=>{try{sessionStorage.setItem("mv-pulou","1")}catch(e){}};
const abrirPortao=()=>{if(!portao.open)portao.showModal()};
const msg=t=>{$("ctmsg").textContent=t;$("ctmsg2").textContent=t};
async function pedir(caminho,{method="GET",body,token,prefer}={}){const h={apikey:CHAVE,"Content-Type":"application/json"};if(token)h.Authorization="Bearer "+token;if(prefer)h.Prefer=prefer;
const r=await fetch(URL_SB+caminho,{method,headers:h,body:body&&JSON.stringify(body)}),d=await r.json().catch(()=>null);if(!r.ok)throw{status:r.status,texto:d?.msg||d?.error_description||d?.message||""};return d}
const guardar=d=>set("mv-sessao",{t:d.access_token,r:d.refresh_token,exp:Date.now()+(d.expires_in-60)*1000,uid:d.user.id,email:d.user.email});
async function token(){let s=get("mv-sessao",null);if(!s)throw{status:401};if(Date.now()>s.exp){guardar(await pedir("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:{refresh_token:s.r}}));s=get("mv-sessao",null)}return s.t}
const locais=()=>Object.fromEntries(CHAVES_DA_CONTA.map(k=>[k,get(k,null)]).filter(x=>x[1]!==null));
const temConteudo=o=>["mv-favs","mv-filmes","mv-lista","mv-notas","mv-vibe","mv-foto","mv-gostos"].some(k=>o[k]&&JSON.stringify(o[k]).replace(/[\[\]{}":,]|movie|tv|book|char/g,""));
const marca=()=>get("mv-sync",{}),marcar=m=>set("mv-sync",{...marca(),...m});
const nuvem=async()=>(await pedir("/rest/v1/dados?select=conteudo,atualizado_em",{token:await token()}))[0];
const escolher=t=>{$("ctescolha").hidden=false;msg(t)};
async function enviar(forcar){const uid=get("mv-sessao").uid,m=marca(),antes=m.versao||0;
const corpo={conteudo:locais()},t=await token();let r;
const atual=await nuvem();
if(!atual)r=await pedir("/rest/v1/dados",{method:"POST",body:corpo,token:t,prefer:"return=representation"});
else if(!forcar&&atual.atualizado_em!==m.em)return escolher("A conta foi alterada em outro aparelho. Qual versão você quer manter?");
else r=await pedir("/rest/v1/dados?user_id=eq."+uid,{method:"PATCH",body:corpo,token:t,prefer:"return=representation"});
marcar({uid,em:r[0].atualizado_em,sujo:(marca().versao||0)!==antes});$("ctescolha").hidden=true;msg("Dados salvos na sua conta.")}
function baixar(n){const s=get("mv-sessao");CHAVES_DA_CONTA.forEach(k=>set(k,n.conteudo[k]??null));set("mv-sync",{uid:s.uid,em:n.atualizado_em,sujo:false});location.reload()}
async function conferir(){const s=get("mv-sessao",null);if(!s)return;const n=await nuvem(),m=marca(),meu=locais(),mesmo=m.uid===s.uid;
if(mesmo&&m.em){if(n&&n.atualizado_em!==m.em){if(m.sujo)return escolher("Há mudanças aqui e na conta. Qual versão você quer manter?");return baixar(n)}if(m.sujo)return enviar();return msg("Tudo sincronizado.")}
if(!temConteudo(meu)){if(n)return baixar(n);return enviar()}
if(!n&&!m.uid)return enviar();
escolher(n?"Este aparelho e a conta já têm dados. Qual versão você quer manter?":"Os dados deste perfil pertencem a outra conta. Só envie se forem seus.");$("ctbaixar").hidden=!n}
window.conta={pedir,token,sessao:()=>get("mv-sessao",null)};
const falha=e=>msg(e.status===401?"Sua sessão venceu. Saia e entre de novo.":e.status===404?"O banco ainda não foi criado. Rode o arquivo myverse-banco.sql no Supabase.":"Não consegui sincronizar agora. Seus dados continuam neste aparelho.");
function tela(){const s=get("mv-sessao",null);dispatchEvent(new Event("conta"));$("ctfora").hidden=!!s;if(s&&portao.open)portao.close();$("ctdentro").hidden=!s;if(s)$("ctquem").textContent="Conectado como "+s.email;
let fl=$("flutuar-sair");if(!fl){fl=document.createElement("button");fl.id="flutuar-sair";fl.type="button";fl.title="Sair da conta";fl.setAttribute("aria-label","Sair da conta");fl.textContent="⎋";document.body.append(fl);
fl.onclick=()=>{if(confirm("Tem certeza que deseja sair da conta?"))$("ctsair").click()};
fl.ontouchstart=()=>{if(confirm("Tem certeza que deseja sair da conta?"))$("ctsair").click()};
fl.style.touchAction="manipulation"}
fl.hidden=!s}
let fila;aoGravar=()=>{if(!get("mv-sessao",null))return;marcar({sujo:true,versao:(marca().versao||0)+1});clearTimeout(fila);
fila=setTimeout(()=>{if(marca().em&&$("ctescolha").hidden)enviar().catch(falha)},2000)};
async function entrar(criar){const email=$("ctemail").value.trim(),password=$("ctsenha").value,usuario=$("ctuser").value.trim().toLowerCase();
if(!email||password.length<6)return msg("Informe o e-mail e uma senha com pelo menos 6 caracteres.");
if(criar&&!/^[a-z0-9_]{3,20}$/.test(usuario))return msg("O nome de usuário precisa ter de 3 a 20 letras, números ou _.");
msg("Aguarde…");
try{const d=await pedir(criar?"/auth/v1/signup":"/auth/v1/token?grant_type=password",{method:"POST",body:criar?{email,password,data:{usuario}}:{email,password}});
if(!d.access_token)return msg("Conta criada. Abra o e-mail de confirmação, clique no link e depois toque em Entrar.");
guardar(d);$("ctsenha").value="";
const dono=get("mv-sync",{})?.uid;
if(dono&&dono!==d.user.id){CHAVES_DA_CONTA.forEach(k=>set(k,null));set("mv-sync",null)}
tela();await conferir().catch(falha);if(!$("ctescolha").hidden)location.hash="profile"}
catch(e){msg(/not confirmed/i.test(e.texto)?"Confirme o e-mail antes de entrar.":/invalid login/i.test(e.texto)?"E-mail ou senha incorretos.":/database error/i.test(e.texto)?"Esse nome de usuário já está em uso.":e.status===429?"Muitas tentativas. Espere alguns minutos.":"Não deu certo: "+(e.texto||"confira a internet."))}}
$("ctform").onsubmit=e=>{e.preventDefault();entrar(criando)};
$("abaentrar").onclick=()=>modo(false);$("abacriar").onclick=()=>modo(true);
$("ptpular").onclick=()=>{pular();portao.close()};portao.oncancel=pular;
$("ctabrir").onclick=()=>{msg("");abrirPortao()};modo(false);
$("ctsair").onclick=()=>{clearTimeout(fila);
CHAVES_DA_CONTA.forEach(k=>set(k,null));
set("mv-sync",null);set("mv-sessao",null);
$("ctescolha").hidden=true;tela();msg("Você saiu.");location.reload()};
$("ctsubir").onclick=()=>enviar(true).catch(falha);
$("ctbaixar").onclick=()=>nuvem().then(n=>n&&baixar(n)).catch(falha);
if(/access_token=|error_description=/.test(location.hash)){history.replaceState(null,"",location.pathname+"#profile");dispatchEvent(new HashChangeEvent("hashchange"));abrirPortao();msg("E-mail confirmado? Então é só entrar.")}
tela();let pulou;try{pulou=sessionStorage.getItem("mv-pulou")}catch(e){}
if(!get("mv-sessao",null)&&!pulou)abrirPortao();
conferir().catch(falha)}
