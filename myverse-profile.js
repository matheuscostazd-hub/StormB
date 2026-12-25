// MYVERSE — Profile limpo (resumo)
(function(){
  function get(k,d){try{return JSON.parse(localStorage.getItem(k)||"null")??d}catch{return d}}
  function el(t,p,txt){const e=document.createElement(t);if(txt)e.textContent=txt;if(p)p.append(e);return e}

  function stats(){
    const filmes=get("mv-filmes",{});
    const favs=get("mv-favs",{});
    const lista=get("mv-lista",[]);
    const notas=get("mv-notas",{});
    const assistidos=Object.values(filmes).filter(x=>x.visto);
    return {
      assistidos:assistidos.length,
      avaliados:Object.values(filmes).filter(x=>x.nota).length,
      fav:(favs.movie||[]).length,
      quero:lista.length,
      cinema:assistidos.filter(x=>x.onde==="cinema").length,
      casa:assistidos.filter(x=>x.onde==="casa").length,
      series:(favs.tv||[]).length,
      musicas:Object.keys(notas).length
    };
  }

  async function social(){
    if(!window.conta)return{seguindo:0,seguidores:0};
    try{
      const s=conta.sessao();if(!s)return{seguindo:0,seguidores:0};
      const t=await conta.token();
      const seg=await conta.pedir("/rest/v1/seguidores?seguidor_id=eq."+s.uid+"&select=seguido_id",{token:t})||[];
      const sgd=await conta.pedir("/rest/v1/seguidores?seguido_id=eq."+s.uid+"&select=seguidor_id",{token:t})||[];
      return{seguindo:seg.length,seguidores:sgd.length};
    }catch{return{seguindo:0,seguidores:0}}
  }

  function avaliacoes(){
    const filmes=get("mv-filmes",{});
    return Object.values(filmes).filter(x=>x.nota||x.relato).slice(0,12);
  }

  async function montar(){
    const prof=document.getElementById("profile");
    if(!prof)return;
    prof.innerHTML="";
    prof.dataset.clean="1";

    const s=stats();
    const soc=await social();
    const nome=get("mv-name","")||"Você";
    const foto=get("mv-foto","");

    // Topo
    const topo=el("div",prof);topo.className="p-topo";
    const av=el("div",topo);av.className="p-av";
    if(foto)av.style.backgroundImage=`url("${foto}")`;
    const info=el("div",topo);
    el("h2",info,nome);
    const nums=el("div",info);nums.className="p-nums";
    [[soc.seguidores,"Seguidores"],[soc.seguindo,"Seguindo"]].forEach(([n,l])=>{
      const d=el("div",nums);el("strong",d,String(n));el("small",d,l);
    });

    // Stats
    const grid=el("div",prof);grid.className="p-grid";
    [[s.assistidos,"Assistidos"],[s.avaliados,"Avaliados"],[s.fav,"Favoritos"],[s.quero,"Quero ver"],[s.cinema,"No cinema"],[s.casa,"Em casa"],[s.series,"Séries"],[s.musicas,"Músicas"]].forEach(([n,l])=>{
      const c=el("div",grid);c.className="p-stat";
      el("strong",c,String(n));el("small",c,l);
    });

    // Público/Privado
    const pub=el("div",prof);pub.className="p-box";
    el("h3",pub,"Perfil público");
    const bio=el("textarea",pub);bio.placeholder="Sobre mim";bio.maxLength=160;bio.value=get("mv-bio","")||"";
    bio.oninput=()=>localStorage.setItem("mv-bio",JSON.stringify(bio.value));
    const filtros=el("div",pub);filtros.className="p-filtros";
    ["Assistidos","Avaliações","Favoritos","Séries","Músicas"].forEach(f=>{
      const lb=el("label",filtros);lb.className="p-flag";
      const cb=el("input",lb);cb.type="checkbox";cb.checked=true;
      el("span",lb,f);
    });
    const btns=el("div",pub);btns.className="p-btns";
    const atual=el("button",btns,"Atualizar perfil público");atual.className="p-btn primary";
    const priv=el("button",btns,"Tornar privado");priv.className="p-btn";
    const copiar=el("button",btns,"Copiar link");copiar.className="p-btn";
    const ver=el("button",btns,"Ver meu perfil");ver.className="p-btn";
    copiar.onclick=()=>{navigator.clipboard.writeText(location.origin+"/perfil.html?u="+nome);alert("Link copiado")};
    ver.onclick=()=>location.hash="#profile";

    // Avaliações
    const avBox=el("div",prof);avBox.className="p-box";
    el("h3",avBox,"Minhas avaliações");
    const lista=avaliacoes();
    if(!lista.length)el("p",avBox,"Nenhuma avaliação ainda.").style.color="var(--dim)";
    lista.forEach(f=>{
      const item=el("div",avBox);item.className="p-aval";
      if(f.img){const img=el("div",item);img.className="p-cover";img.style.backgroundImage=`url(${f.img})`}
      const txt=el("div",item);
      el("strong",txt,f.title||"");
      if(f.nota)el("div",txt,"★".repeat(f.nota)+"☆".repeat(5-f.nota)).style.color="#ffcb5c";
      if(f.relato)el("p",txt,f.relato).style.color="var(--dim)";
    });

    // Card
    const card=el("div",prof);card.className="p-box";
    el("h3",card,"Meu card");
    const canvas=el("canvas",card);canvas.width=720;canvas.height=1080;canvas.style.cssText="width:100%;max-width:280px;border-radius:16px;margin:.5rem 0";
    const metas=el("div",card);metas.className="p-metas";
    el("label",metas,"Meta do mês ").append(Object.assign(document.createElement("input"),{type:"number",placeholder:"8",style:"width:60px"}));
    el("label",metas,"Meta do ano ").append(Object.assign(document.createElement("input"),{type:"number",placeholder:"100",style:"width:60px"}));
    const share=el("button",card,"Compartilhar");share.className="p-btn primary";
    const down=el("button",card,"Baixar");down.className="p-btn";
    share.onclick=()=>alert("Card pronto para compartilhar");
    down.onclick=()=>{const a=document.createElement("a");a.href=canvas.toDataURL();a.download="myverse-card.png";a.click()};

    // Conexões
    const conn=el("div",prof);conn.className="p-box";
    el("h3",conn,"Conectar contas");
    const cbtns=el("div",conn);cbtns.className="p-btns";
    [["Spotify","spbig"],["TMDB","keyedit"],["Letterboxd","clb"]].forEach(([n,id])=>{
      const b=el("button",cbtns,n);b.className="p-btn";
      b.onclick=()=>document.getElementById(id)?.click();
    });
  }

  addEventListener("hashchange",()=>{if(location.hash==="#profile")montar()});
  if(location.hash==="#profile")setTimeout(montar,50);
})();
