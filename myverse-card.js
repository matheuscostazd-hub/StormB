
{let vez=0;
const guardadas={};
const abrir=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
const foto=src=>!src?Promise.resolve(null):guardadas[src]||(guardadas[src]=fetch(src,{cache:"reload"}).then(r=>{if(!r.ok)throw r.status;return r.blob()}).then(b=>abrir(URL.createObjectURL(b))).catch(()=>{delete guardadas[src];return null}));
window.cartao=async function cartao(){if($("spbig"))$("spbig").hidden=!!get("mv-sp",null);const id=++vez,sp=get("mv-sp",null)?get("mv-music",{}):{},mus=Object.values(get("mv-notas",{}));
const melhores=l=>[...l].sort((a,b)=>(b.nota||0)-(a.nota||0));
const series=melhores(favs.tv||[]).slice(0,3);
const vistos={...get("mv-filmes",{})};[...(favs.movie||[]),...(favs.tv||[])].forEach(f=>{if(tem(f))vistos[f.url]=f});
const notas=[...Object.values(vistos),...mus].map(x=>x.nota).filter(Boolean),total=[...Object.values(vistos),...mus].filter(tem).length;
const media=notas.length?(notas.reduce((a,b)=>a+b,0)/notas.length).toLocaleString("pt-BR",{maximumFractionDigits:1})+" ★":"–";
const todos={};[...Object.values(vistos),...(favs.movie||[])].forEach(x=>{if(/(themoviedb\.org\/movie|boxd\.it)\//.test(x.url)&&(tem(x)||(favs.movie||[]).some(f=>f.url===x.url)))todos[x.url]={...todos[x.url],...x}});
assistidos().forEach(x=>{todos[x.url]=todos[x.url]||x});
const filmes=melhores(Object.values(todos)).slice(0,5),musicas=[...new Map([...melhores(mus),...(sp.tracks||[])].map(x=>[x.url,x])).values()].slice(0,5),vibe=get("mv-vibe",null);
const [eu,...capas]=await Promise.all([get("mv-foto",""),...filmes.map(x=>x.img)].map(foto));
if(id!==vez)return;
const nomes=l=>(l||[]).slice(0,3).map(x=>x.title);
const linhas=[...(vibe?[["Minha música preferida",[vibe.title]]]:[]),...(series.length?[["Séries",nomes(series)]]:[]),["Livros",nomes(favs.book)],["Geek",nomes(favs.char)],["Muito hypado pra assistir",nomes(get("mv-lista",[]).filter(y=>!jaVi(y.url)).reverse())]];
const hoje=new Date(),ano=hoje.getFullYear(),meta=get("mv-meta",{});
const meus=Object.values(get("mv-filmes",{})).filter(x=>x.visto===true&&/(themoviedb\.org\/movie|boxd\.it)\//.test(x.url));
const doAno=meus.filter(x=>(x.ano||(x.quando&&new Date(x.quando).getFullYear()))===ano);
const doMes=meus.filter(x=>x.quando&&new Date(x.quando).getFullYear()===ano&&new Date(x.quando).getMonth()===hoje.getMonth());
const metas=[["Meta do mês",doMes.length,+meta.mes],["Meta de "+ano,doAno.length,+meta.ano]].filter(x=>x[2]>0);
const alt=86+metas.length*140+220+(filmes.length?280:0)+(musicas.length?240:0)+linhas.length*86+140;
$("gc").height=alt;const c=$("gc").getContext("2d");
const txt=(t,x,y,tam,cor="#eeebfa",peso=500,max=640)=>{c.font=`${peso} ${tam}px "Plus Jakarta Sans",system-ui,sans-serif`;c.fillStyle=cor;t=String(t);if(c.measureText(t).width>max){while(t&&c.measureText(t+"…").width>max)t=t.slice(0,-1);t+="…"}c.fillText(t,x,y)};
const g=c.createLinearGradient(0,0,720,alt);g.addColorStop(0,"#2c2370");g.addColorStop(.55,"#0c0a17");c.fillStyle=g;c.fillRect(0,0,720,alt);
let x0=40;if(eu){c.save();c.beginPath();c.arc(100,100,60,0,7);c.clip();c.drawImage(eu,40,40,120,120);c.restore();x0=184}
txt(get("mv-name","")||"Meu gosto",x0,100,46,"#eeebfa",800,680-x0);txt("Meu universo no MYVERSE",x0,138,24,"#a7a2bf");
let y=220;
if(filmes.length){txt("Top 5 filmes",40,y,24,"#9a7dff",700);filmes.forEach((f,i)=>{const x=40+i*130,im=capas[i];
c.save();c.beginPath();c.rect(x,y+18,120,178);c.clip();c.fillStyle="#181624";c.fillRect(x,y+18,120,178);
if(im){const k=Math.max(120/im.width,178/im.height);c.drawImage(im,x+(120-im.width*k)/2,y+18+(178-im.height*k)/2,im.width*k,im.height*k)}c.restore();
txt((i+1)+". "+f.title,x,y+222,17,"#eeebfa",500,120)});y+=280}
if(musicas.length){txt("Top 5 músicas",40,y,24,"#9a7dff",700);musicas.forEach((m,i)=>txt((i+1)+". "+m.title,40,y+38+i*36,26));y+=240}
linhas.forEach(([nome,l])=>{txt(nome,40,y,24,"#9a7dff",700);txt(l.join(", ")||"Ainda escolhendo",40,y+36,28,l.length?"#eeebfa":"#a7a2bf");y+=86});
txt("Filmes em "+ano,40,y,24,"#9a7dff",700);txt("No cinema: "+doAno.filter(x=>x.onde==="cinema").length+"     Em casa: "+doAno.filter(x=>x.onde==="casa").length,40,y+36,28);y+=86;
metas.forEach(([nome,n,m])=>{const fim=nome==="Meta do mês"?new Date(ano,hoje.getMonth()+1,0):new Date(ano,11,31),dias=fim.getDate()===hoje.getDate()&&fim.getMonth()===hoje.getMonth()?0:Math.round((fim-new Date(ano,hoje.getMonth(),hoje.getDate()))/864e5),falta=Math.max(0,m-n),p=Math.min(1,n/m);
const barra=(w,cor)=>{c.fillStyle=cor;c.beginPath();c.roundRect(40,y+20,w,34,17);c.fill()};
txt(nome+": "+n+" de "+m+" filmes",40,y,28,"#eeebfa",700,520);txt(Math.floor(p*100)+"%",580,y,28,"#9a7dff",800,110);
barra(640,"#3d3766");if(p>0)barra(Math.max(34,640*p),"#9a7dff");
txt(falta?(falta===1?"Falta 1 filme":"Faltam "+falta+" filmes")+", "+(dias===0?"e o prazo acaba hoje":dias===1?"resta 1 dia":"restam "+dias+" dias"):"Meta batida!",40,y+90,24,"#a7a2bf");y+=140});
[[total,"avaliações"],[media,"nota média"],[assistidos().length,"filmes vistos"]].forEach(([n,r],i)=>{txt(n,40+i*220,alt-70,44,"#eeebfa",800,200);txt(r,40+i*220,alt-35,22,"#a7a2bf")})}
const imagem=()=>new Promise(ok=>{const card=$("gc"),t=document.createElement("canvas");t.width=1080;t.height=1920;const c=t.getContext("2d");
const g=c.createLinearGradient(0,0,1080,1920);g.addColorStop(0,"#4a3bb0");g.addColorStop(1,"#0c0a17");c.fillStyle=g;c.fillRect(0,0,1080,1920);
const k=Math.min(960/card.width,1600/card.height),w=card.width*k,h=card.height*k,x=(1080-w)/2,y=(1920-h)/2;
c.beginPath();c.roundRect(x,y,w,h,40);c.save();c.clip();c.drawImage(card,x,y,w,h);c.restore();c.strokeStyle="#9a7dff";c.lineWidth=3;c.stroke();
t.toBlob(b=>ok(new File([b],"meu-gosto-stories.png",{type:"image/png"})))});
const baixar=f=>{const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$("gdown").onclick=async()=>baixar(await imagem());
$("gshare").onclick=async()=>{const f=await imagem();if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name!=="AbortError")baixar(f)}}else baixar(f)};
const antes=ficha;ficha=()=>{antes();cartao()};
const metas=()=>{const m=get("mv-meta",{});$("gmes").value=m.mes||"";$("gano").value=m.ano||""};
$("gmes").oninput=$("gano").oninput=()=>{set("mv-meta",{mes:$("gmes").value,ano:$("gano").value});cartao()};metas();
if($("spbig"))$("spbig").onclick=()=>{location.hash="music";$("splogin")?.click()};
addEventListener("hashchange",cartao);if($("name"))$("name").addEventListener("input",cartao);document.fonts.ready.then(cartao);cartao()}
