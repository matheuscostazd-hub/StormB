// Único ponto de leitura e gravação dos dados. Para usar contas e banco, é aqui que se troca.
let perfil="";try{perfil=localStorage.getItem("mv-atual")||""}catch(e){}
const chave=k=>["mv-key","mv-spid","mv-perfis"].includes(k)||!perfil?k:k+"@"+perfil;
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(chave(k)))??d}catch(e){return d}};
const CHAVES_DA_CONTA=["mv-favs","mv-filmes","mv-lista","mv-notas","mv-vibe","mv-name","mv-foto","mv-gostos","mv-meta"];
let aoGravar=()=>{};
const set=(k,v)=>{try{const t=JSON.stringify(v);if(localStorage.getItem(chave(k))===t)return;localStorage.setItem(chave(k),t);if(CHAVES_DA_CONTA.includes(k))aoGravar()}catch(e){}};
const ativarPerfil=p=>{try{localStorage.setItem("mv-atual",p)}catch(e){}};
const nomearPerfil=n=>{try{localStorage.setItem("mv-name@"+n,JSON.stringify(n))}catch(e){}};
// apaga um nome preenchido sozinho pelo navegador (código interno no lugar do nome)
if(/^[0-9a-f]{32}$/i.test(get("mv-name","")))set("mv-name","");
