// MYVERSE — Profile reestruturado
(function(){
  function get(k,d){try{return JSON.parse(localStorage.getItem(k)||"null")??d}catch{return d}}
  function el(t,p,txt){const e=document.createElement(t);if(txt)e.textContent=txt;if(p)p.append(e);return e}

  function stats(){
    const filmes=get("mv-filmes",{});
    const favs=get("mv-favs",{});
    const lista=get("mv-lista",[]);
    const notas=get("mv-notas",{});
    const assistidos=Object.values(filmes).filter(x=>x.visto);
    const cinema=assistidos.filter(x=>x.onde==="cinema").length;
    const casa=assistidos.filter(x=>x.onde==="casa").length;
    const avaliados=Object.keys(notas).length;
    const favFilmes=(favs.movie||[]).length;
    const favSeries=(favs.tv||[]).length;
    return {assistidos:assistidos.length,avaliados,favFilmes,favSeries,quero:lista.length,cinema,casa};
  }

  async function seguidores(){
    if(!window.conta)return 0;
    try{
      const s=conta.sessao();
      if(!s)return 0;
      const r=await conta.pedir("/rest/v1/seguidores?seguido_id=eq."+s.uid+"&select=seguidor_id",{token:await conta.token()});
      return (r||[]).length;
    }catch{return 0}
  }

  function montar(){
    const prof=document.getElementById("profile");
    if(!prof||prof.dataset.re)return;
    prof.dataset.re="1";

    const topo=document.createElement("div");
    topo.className="prof-topo";
    topo.innerHTML=`
      <div class="prof-foto" id="prof-foto"></div>
      <div class="prof-info">
        <h2 id="prof-nome"></h2>
        <div class="prof-stats" id="prof-stats"></div>
      </div>
    `;
    const ficha=document.getElementById("ficha");
    const pub = document.querySelector("#profile .publico, #pbcaixa, [id*=pb]");
    if(pub) prof.prepend(pub);
    if(ficha)ficha.before(topo);else prof.prepend(topo);

    const foto=get("mv-foto","");
    const nome=get("mv-name","")||"Você";
    document.getElementById("prof-nome").textContent=nome;
    if(foto)document.getElementById("prof-foto").style.backgroundImage=`url("${foto}")`;

    const s=stats();
    const box=document.getElementById("prof-stats");
    const itens=[
      [s.assistidos,"Assistidos"],
      [s.avaliados,"Avaliados"],
      [s.favFilmes,"Favoritos"],
      [s.quero,"Quero ver"],
      [s.cinema,"No cinema"],
      [s.casa,"Em casa"],
      [s.favSeries,"Séries"]
    ];
    itens.forEach(([n,l])=>{
      const d=el("div",box);d.className="stat";
      el("strong",d,String(n));
      el("small",d,l);
    });
    seguidores().then(n=>{
      const d=el("div",box);d.className="stat";
      el("strong",d,String(n));
      el("small",d,"Seguidores");
    });

    // Conexões padronizadas
    const conn=document.createElement("div");
    conn.className="prof-conn";
    conn.innerHTML=`
      <h3>Conectar contas</h3>
      <div class="conn-btns">
        <button type="button" id="conn-sp">Spotify</button>
        <button type="button" id="conn-tmdb">TMDB</button>
        <button type="button" id="conn-lb">Letterboxd</button>
      </div>
    `;
    topo.after(conn);
    document.getElementById("conn-sp").onclick=()=>document.getElementById("spbig")?.click();
    document.getElementById("conn-tmdb").onclick=()=>document.getElementById("keyedit")?.click();
    document.getElementById("conn-lb").onclick=()=>document.getElementById("clb")?.click();
    // Esconde duplicatas
    const orig = document.querySelector("#profile > p");
    if(orig && orig.textContent.includes("Conectar")) orig.style.display="none";
    document.querySelectorAll("#profile .spbtn").forEach(b=>{if(b.id!=="spbig")b.style.display="none"});
    setTimeout(()=>{
      const caixa = document.querySelector("#profile > div");
      if(caixa && caixa.textContent.includes("Perfil público")) prof.prepend(caixa);
    }, 200);
  }

  addEventListener("hashchange",()=>{if(location.hash==="#profile")montar()});
  if(location.hash==="#profile")setTimeout(montar,100);
})();
