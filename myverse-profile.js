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
    let usuario = nome;
    let isPublic = false;
    if(window.conta){
      try{
        const sess=conta.sessao();
        if(sess){
          const p=await conta.pedir("/rest/v1/perfis?id=eq."+sess.uid+"&select=usuario,publico",{token:await conta.token()});
          if(p&&p[0]){usuario=p[0].usuario; isPublic=!!p[0].publico; }
        }
      }catch{}
    }

    // Topo
    const topo=el("div",prof);topo.className="p-topo";
    const av=el("div",topo);av.className="p-av";av.title="Clique para alterar a foto";av.style.cursor="pointer";
    if(foto)av.style.backgroundImage=`url("${foto}")`;
    const fotoBtn=el("button",topo,"Trocar foto");fotoBtn.className="p-opt";fotoBtn.style.marginLeft=".5rem";
    fotoBtn.onclick=()=>{
      const inp=document.createElement("input");inp.type="file";inp.accept="image/*";
      inp.onchange=e=>{
        const f=e.target.files[0];if(!f)return;
        // Comprime a imagem
        const img=new Image();
        const r=new FileReader();
        r.onload=()=>{
          img.onload=()=>{
            const canvas=document.createElement("canvas");
            const size=200;
            canvas.width=size;canvas.height=size;
            const ctx=canvas.getContext("2d");
            const min=Math.min(img.width,img.height);
            const sx=(img.width-min)/2,sy=(img.height-min)/2;
            ctx.drawImage(img,sx,sy,min,min,0,0,size,size);
            const data=canvas.toDataURL("image/jpeg",0.7);
            set("mv-foto",data);
            av.style.backgroundImage=`url("${data}")`;
            if(window.conta&&conta.sessao()){
              const uid=conta.sessao().uid;
              conta.pedir("/rest/v1/perfis?id=eq."+uid+"&select=vitrine").then(p=>{
                const v=(p&&p[0]&&p[0].vitrine)||{};
                v.foto=data;
                return conta.pedir("/rest/v1/perfis?id=eq."+uid,{method:"PATCH",body:JSON.stringify({foto:data,vitrine:v}),headers:{Prefer:"return=minimal"}});
              }).then(()=>{
                alert("Foto salva!");
                if(window.atualizarConstelacao)window.atualizarConstelacao();
              }).catch(e=>{console.log(e);alert("Erro ao salvar no banco: "+(e.message||e));});
            }else alert("Foto salva localmente.");
          };
          img.src=r.result;
        };
        r.readAsDataURL(f);
      };
      inp.click();
    };
    const info=el("div",topo);
    el("h2",info,nome);
    const nums=el("div",info);nums.className="p-nums";
    // Personalização
    const pers=get("mv-pers",{bg:"padrao",borda:"nenhuma",part:"nenhuma"});
    topo.dataset.bg=pers.bg;topo.dataset.borda=pers.borda;
    if(pers.bg==="custom"&&pers.cor)topo.style.background=pers.cor;
    if(pers.bg==="img"&&pers.img)topo.style.backgroundImage=`url(${pers.img})`;
    if(pers.part!=="nenhuma")topo.classList.add("part-"+pers.part);
    [[soc.seguidores,"Seguidores"],[soc.seguindo,"Seguindo"]].forEach(([n,l])=>{
      const d=el("div",nums);d.style.cursor="pointer";
      el("strong",d,String(n));el("small",d,l);
      d.onclick=()=>abrirSocial(l);
    });

    // Stats
    // Notificações
    const notifs=JSON.parse(localStorage.getItem("mv-notifs")||"{}");
    const sessaoAtual=window.conta?.sessao?.()||{};
    const minhas=notifs[sessaoAtual.uid]||[];
    if(minhas.length){
      const nBox=el("div",prof);nBox.className="p-box";
      el("h3",nBox,"Notificações");
      minhas.slice(-5).reverse().forEach(n=>{
        const p=el("p",nBox);p.className="p-notif";
        el("strong",p,"@"+n.de+" ");el("span",p,n.acao);
      });
    }
    const grid=el("div",prof);grid.className="p-grid";
    const abrirLista=(tipo)=>{
      const filmes=get("mv-filmes",{});
      const favs=get("mv-favs",{});
      const lista=get("mv-lista",[]);
      let items=[];
      if(tipo==="Assistidos")items=Object.values(filmes).filter(x=>x.visto);
      else if(tipo==="Avaliados")items=Object.values(filmes).filter(x=>x.nota);
      else if(tipo==="Favoritos")items=favs.movie||[];
      else if(tipo==="Quero ver")items=lista;
      else if(tipo==="No cinema")items=Object.values(filmes).filter(x=>x.visto&&x.onde==="cinema");
      else if(tipo==="Em casa")items=Object.values(filmes).filter(x=>x.visto&&x.onde==="casa");
      else if(tipo==="Séries")items=favs.tv||[];
      mostrarModal(tipo,items);
    };
    [[s.assistidos,"Assistidos"],[s.avaliados,"Avaliados"],[s.fav,"Favoritos"],[s.quero,"Quero ver"],[s.cinema,"No cinema"],[s.casa,"Em casa"],[s.series,"Séries"],[s.musicas,"Músicas"]].forEach(([n,l])=>{
      const c=el("div",grid);c.className="p-stat";c.style.cursor="pointer";
      el("strong",c,String(n));el("small",c,l);
      c.onclick=()=>abrirLista(l);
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
    const toggle=el("button",btns,isPublic?"Público":"Privado");
    toggle.className="p-btn "+(isPublic?"pub":"priv");
    const atual=el("button",btns,"Atualizar");atual.className="p-btn";
    const copiar=el("button",btns,"Copiar link");copiar.className="p-btn";
    const ver=el("button",btns,"Ver perfil");ver.className="p-btn";
    toggle.onclick=async()=>{
      if(!window.conta)return;
      const sess=conta.sessao();if(!sess)return;
      isPublic=!isPublic;
      await conta.pedir("/rest/v1/perfis?id=eq."+sess.uid,{method:"PATCH",body:{publico:isPublic},token:await conta.token()});
      toggle.textContent=isPublic?"Público":"Privado";
      toggle.className="p-btn "+(isPublic?"pub":"priv");
    };
    atual.onclick=async()=>{
      if(!window.conta)return;
      const sess=conta.sessao();if(!sess)return;
      const filmes=get("mv-filmes",{});
      const favs=get("mv-favs",{});
      const lista=get("mv-lista",[]);
      const assist=Object.values(filmes).filter(x=>x.visto).map(x=>({t:x.title,i:x.img,u:x.url,quando:x.quando||0}));
      const avals=Object.values(filmes).filter(x=>x.nota||x.relato).map(x=>({t:x.title,i:x.img,n:x.nota,r:x.relato}));
      const topFilmes=Object.values(filmes).filter(x=>x.nota).sort((a,b)=>(b.nota||0)-(a.nota||0)).slice(0,5).map(x=>({t:x.title,i:x.img,n:x.nota,r:x.relato,u:x.url}));
      const recentes=Object.values(filmes).filter(x=>x.visto).sort((a,b)=>(b.quando||0)-(a.quando||0)).slice(0,5).map(x=>({t:x.title,i:x.img,n:x.nota||0,r:x.relato,u:x.url}));
      const quero=lista.slice(-5).reverse().map(x=>({t:x.title,i:x.img,u:x.url}));
      const fotoAtual = get("mv-foto", "") || foto;
      const charFavs = JSON.parse(localStorage.getItem("mv-char-favs") || "[]").map(c => ({ t: c.personagem, i: c.filmeImg || c.atorImg, o: c.ator + " em " + c.filme }));
      const curtidos = (typeof get === "function" ? get("mv-curtidos", []) : []).length;
      const cinema = Object.values(filmes).filter(x => x.visto && x.onde === "cinema").length;
      const casa = Object.values(filmes).filter(x => x.visto && x.onde === "casa").length;
      const vitrine={
        nome,foto:fotoAtual,bio:bio.value,
        stats:[[s.assistidos,"Assistidos"],[s.avaliados,"Avaliados"],[curtidos,"Curtidos"],[cinema,"No cinema"],[casa,"Em casa"]],
        assistidos:assist,
        avaliacoes:avals,
        top5:topFilmes,
        recentes:recentes,
        quero:quero,
        personagens:charFavs,
        filmes:topFilmes,
        series:(favs.tv||[]).slice(0,5).map(x=>({t:x.title,i:x.img}))
      };
      try{
        await conta.pedir("/rest/v1/perfis?id=eq."+sess.uid,{method:"PATCH",body:{publico:true,vitrine},token:await conta.token()});
        isPublic=true;toggle.textContent="Público";toggle.className="p-btn pub";
        alert("Perfil público atualizado!");
      }catch(e){
        console.error(e);
        alert("Erro ao atualizar: "+(e.texto||e.message||"verifique o banco"));
      }
    };
    copiar.onclick=()=>{navigator.clipboard.writeText(location.origin+"/perfil.html?u="+encodeURIComponent(usuario));alert("Link copiado")};
    ver.onclick=()=>{location.href="perfil.html?u="+encodeURIComponent(usuario)};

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

    // Personagens favoritos (versões específicas)
    const charFavs = JSON.parse(localStorage.getItem("mv-char-favs") || "[]");
    const charBox = el("div", prof); charBox.className = "p-box";
    const charHeader = el("div", charBox); charHeader.style.cssText = "display:flex;justify-content:space-between;align-items:center";
    el("h3", charHeader, "Personagens favoritos");
    if (charFavs.length) {
      const gerenciar = el("button", charHeader, "Gerenciar"); gerenciar.className = "p-opt";
      gerenciar.onclick = () => abrirGerenciarChars();
    }
    if (!charFavs.length) el("p", charBox, "Nenhum personagem favoritado.").style.color = "var(--dim)";
    else {
      const charGrid = el("div", charBox); charGrid.className = "p-chars";
      charGrid.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:.6rem;margin-top:.8rem";
      charFavs.forEach(c => {
        const card = el("div", charGrid);
        card.style.cssText = "background:#1a1730;border-radius:10px;padding:.6rem;text-align:center;position:relative;cursor:pointer";
        card.onclick = () => abrirAtorPopup(c);
        // Poster do filme como fundo
        const poster = el("div", card);
        poster.style.cssText = "width:100%;height:80px;border-radius:6px;background:#2c2370 center/cover no-repeat;margin-bottom:.4rem";
        if (c.filmeImg) poster.style.backgroundImage = "url(" + c.filmeImg + ")";
        // Avatar do ator sobreposto
        const av = el("div", card);
        av.style.cssText = "width:36px;height:36px;border-radius:50%;background:#2c2370 center/cover;border:2px solid #9a7dff;margin:-28px auto .3rem;position:relative";
        if (c.atorImg) av.style.backgroundImage = "url(" + c.atorImg + ")";
        // Nome do personagem
        const nome = el("div", card, c.personagem || "");
        nome.style.cssText = "font-weight:600;font-size:.85rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
        // Ator
        const ator = el("div", card, c.ator || "");
        ator.style.cssText = "font-size:.75rem;color:#a7a2bf;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
        // Botão remover
        const rm = el("button", card, "×");
        rm.style.cssText = "position:absolute;top:4px;right:4px;background:#ff6b6b;border:none;color:#fff;width:18px;height:18px;border-radius:50%;font-size:.7rem;cursor:pointer";
        rm.onclick = (e) => {
          e.stopPropagation();
          const favs = JSON.parse(localStorage.getItem("mv-char-favs") || "[]").filter(f => f.id !== c.id);
          localStorage.setItem("mv-char-favs", JSON.stringify(favs));
          montar();
        };
      });
    }

    // Avaliações recentes
    const recBox=el("div",prof);recBox.className="p-box";
    el("h3",recBox,"Avaliações recentes");
    const filmes=get("mv-filmes",{});
    const favs=get("mv-favs",{});
    const todos=[...Object.values(filmes),...(favs.movie||[]),...(favs.tv||[])];
    const recentes=todos.filter(x=>x.nota||x.relato).slice(-5).reverse();
    if(!recentes.length)el("p",recBox,"Nenhuma avaliação ainda.").style.color="var(--dim)";
    recentes.forEach(f=>{
      const item=el("div",recBox);item.className="p-aval";
      if(f.img){const img=el("div",item);img.className="p-cover";img.style.backgroundImage=`url(${f.img})`}
      const txt=el("div",item);
      el("strong",txt,f.title||"");
      if(f.nota)el("div",txt,"★".repeat(f.nota)+"☆".repeat(5-f.nota)).style.color="#ffcb5c";
      if(f.relato)el("p",txt,f.relato.slice(0,80)+(f.relato.length>80?"…":"")).style.cssText="color:var(--dim);font-size:.8rem;margin:.2rem 0";
      const acoes=el("div",item);acoes.className="p-aval-acoes";
      const ed=el("button",acoes,"Editar");ed.className="p-btn";
      ed.onclick=()=>{
        if(typeof review==="function")review(f,()=>{
          const todos=get("mv-filmes",{});
          if(todos[f.url]){todos[f.url].nota=f.nota;todos[f.url].relato=f.relato;set("mv-filmes",todos)}
          location.reload();
        });
      };
      const rm=el("button",acoes,"Remover");rm.className="p-btn";
      rm.onclick=()=>{
        if(!confirm("Remover avaliação de “"+ (f.title||"") +"”?"))return;
        const todos=get("mv-filmes",{});
        if(todos[f.url]){delete todos[f.url].nota;delete todos[f.url].relato;set("mv-filmes",todos)}
        const favs=get("mv-favs",{});
        ["movie","tv"].forEach(k=>{
          const arr=favs[k]||[];
          const i=arr.findIndex(x=>x.url===f.url);
          if(i>=0){delete arr[i].nota;delete arr[i].relato}
        });
        set("mv-favs",favs);
        location.reload();
      };
    });

    // Conexões
    const conn=el("div",prof);conn.className="p-box";
    el("h3",conn,"Conectar contas");
    const cbtns=el("div",conn);cbtns.className="p-btns";
    const sp=el("button",cbtns,"Spotify");sp.className="p-btn";
    sp.onclick=()=>{location.hash="#music";setTimeout(()=>document.getElementById("splogin")?.click()||document.getElementById("csp")?.click(),100)};
    const tmdb=el("button",cbtns,"TMDB");tmdb.className="p-btn";
    tmdb.onclick=()=>{const k=prompt("Cole sua chave do TMDB:");if(k){localStorage.setItem("mv-key",JSON.stringify(k));alert("Chave salva")}};
    const lb=el("button",cbtns,"Letterboxd");lb.className="p-btn";
    lb.onclick=()=>{const inp=document.createElement("input");inp.type="file";inp.accept=".zip,.csv";inp.onchange=e=>{if(e.target.files[0])alert("Arquivo selecionado: "+e.target.files[0].name+". Importe pelo Cinema.")};inp.click()};
    // Painel de personalização
    const persBox=el("div",prof);persBox.className="p-box";
    el("h3",persBox,"Personalizar");
    const salvar=()=>{localStorage.setItem("mv-pers",JSON.stringify(pers));location.reload()};
    el("p",persBox,"Fundo").style.margin="0 0 .3rem";
    const bgs=el("div",persBox);bgs.className="p-opts";
    [["padrao","Padrão"],["roxo","Violeta"],["azul","Oceano"],["verde","Floresta"],["rosa","Aurora"],["laranja","Pôr do sol"],["ciano","Neon"]].forEach(([v,l])=>{
      const b=el("button",bgs,l);b.className="p-opt"+(pers.bg===v?" on":"");
      b.onclick=()=>{pers.bg=v;salvar()};
    });
    const corBox=el("div",persBox);corBox.style.marginTop=".5rem";
    el("span",corBox,"Cor personalizada: ");
    const corInp=el("input",corBox);corInp.type="color";corInp.value=pers.cor||"#1a1630";
    corInp.oninput=()=>{pers.bg="custom";pers.cor=corInp.value;salvar()};
    const imgBox=el("div",persBox);imgBox.style.marginTop=".5rem";
    const imgBtn=el("button",imgBox,"Enviar imagem de fundo");imgBtn.className="p-opt";
    imgBtn.onclick=()=>{const inp=document.createElement("input");inp.type="file";inp.accept="image/*";inp.onchange=e=>{
      const f=e.target.files[0];if(!f)return;
      const r=new FileReader();r.onload=()=>{pers.bg="img";pers.img=r.result;salvar()};r.readAsDataURL(f);
    };inp.click()};
    if(pers.bg==="img"&&pers.img){const limpar=el("button",imgBox,"Remover imagem");limpar.className="p-opt";limpar.style.marginLeft=".4rem";limpar.onclick=()=>{pers.bg="padrao";delete pers.img;salvar()}}
    el("p",persBox,"Borda").style.margin=".6rem 0 .3rem";
    const bords=el("div",persBox);bords.className="p-opts";
    [["nenhuma","Nenhuma"],["neon","Neon"],["dupla","Dupla"],["tracejada","Tracejada"]].forEach(([v,l])=>{
      const b=el("button",bords,l);b.className="p-opt"+(pers.borda===v?" on":"");
      b.onclick=()=>{pers.borda=v;salvar()};
    });
    el("p",persBox,"Partículas").style.margin=".6rem 0 .3rem";
    const parts=el("div",persBox);parts.className="p-opts";
    [["nenhuma","Nenhuma"],["estrelas","Estrelas"],["brilho","Brilho"]].forEach(([v,l])=>{
      const b=el("button",parts,l);b.className="p-opt"+(pers.part===v?" on":"");
      b.onclick=()=>{pers.part=v;salvar()};
    });
  }

  addEventListener("hashchange",()=>{if(location.hash==="#profile")montar()});
  if(location.hash==="#profile")setTimeout(montar,50);

  function mostrarModal(titulo,items){
    let m=document.getElementById("p-modal");
    if(!m){m=document.createElement("div");m.id="p-modal";m.className="p-modal";document.body.append(m);m.onclick=e=>{if(e.target===m)m.classList.remove("open")}}
    m.innerHTML=`<div class="p-modal-box"><button class="p-close">×</button><h3>${titulo}</h3><div class="p-lista"></div></div>`;
    m.querySelector(".p-close").onclick=()=>m.classList.remove("open");
    const lista=m.querySelector(".p-lista");
    if(!items.length)lista.innerHTML="<p style='color:var(--dim)'>Nenhum item.</p>";
    items.forEach(it=>{
      const d=el("div",lista);d.className="p-item";
      if(it.img){const img=el("div",d);img.className="p-cover";img.style.backgroundImage=`url(${it.img})`}
      el("span",d,it.title||it.nome||"");
    });
    m.classList.add("open");
  }
  async function abrirSocial(tipo){
    if(!window.conta)return;
    const s=conta.sessao();if(!s)return;
    const t=await conta.token();
    const campo=tipo==="Seguidores"?"seguido_id":"seguidor_id";
    const outro=tipo==="Seguidores"?"seguidor_id":"seguido_id";
    const r=await conta.pedir(`/rest/v1/seguidores?${campo}=eq.${s.uid}&select=${outro}`,{token:t})||[];
    const ids=r.map(x=>x[outro]).join(",");
    const perfis=ids?await conta.pedir(`/rest/v1/perfis?id=in.(${ids})&select=id,usuario,foto`,{token:t})||[]:[];
    const m=document.createElement("div");m.className="overlay open";
    const box=document.createElement("div");box.className="popup";box.style.maxWidth="400px";
    box.innerHTML=`<button class="close-btn">×</button><h3>${tipo}</h3><div id="soc-list"></div>`;
    m.appendChild(box);document.body.appendChild(m);
    box.querySelector(".close-btn").onclick=()=>m.remove();
    m.onclick=e=>{if(e.target===m)m.remove()};
    const lista=box.querySelector("#soc-list");
    if(!perfis.length){lista.innerHTML="<p style='color:var(--dim)'>Nenhum usuário.</p>";return}
    perfis.forEach(p=>{
      const row=document.createElement("div");row.style.cssText="display:flex;align-items:center;gap:.8rem;padding:.5rem 0;border-bottom:1px solid #2c2370";
      const foto=p.foto||`https://ui-avatars.com/api/?name=${encodeURIComponent(p.usuario||"?")}&background=2c2370&color=c5b3ff&size=64`;
      row.innerHTML=`<div style="width:40px;height:40px;border-radius:50%;background:url('${foto}') center/cover"></div><span style="flex:1">@${p.usuario}</span>`;
      if(tipo==="Seguindo"){
        const btn=document.createElement("button");btn.textContent="Deixar de seguir";btn.className="p-btn priv";btn.style.fontSize=".75rem";
        btn.onclick=async()=>{
          await conta.pedir(`/rest/v1/seguidores?seguidor_id=eq.${s.uid}&seguido_id=eq.${p.id}`,{method:"DELETE",token:t});
          row.remove();
          if(window.atualizarConstelacao)setTimeout(window.atualizarConstelacao,300);
        };
        row.appendChild(btn);
      }
      lista.appendChild(row);
    });
  }

})();
