// MYVERSE — módulo social (seguir, curtir, feed)
// Home vira o feed de quem você segue. Profile recebe o conteúdo antigo da Home.

(function () {
  const URL_SB = "https://lzrdggdrvtslkfguxycj.supabase.co";
  const CHAVE = "sb_publishable_dhRi9j2D-uKwzfoxoH2hXg_9IcXxwV0";

  function el(t, p, txt) {
    const e = document.createElement(t);
    if (txt != null) e.textContent = txt;
    if (p) p.append(e);
    return e;
  }

  function sessao() {
    // Usa o mesmo get() do app (respeita perfil) ou cai no localStorage direto
    if (typeof get === "function") {
      const s = get("mv-sessao", null);
      if (s) return s;
    }
    try {
      const raw = localStorage.getItem("mv-sessao") || localStorage.getItem("mv-sessao@" + (localStorage.getItem("mv-atual") || ""));
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  async function pedir(path, opts = {}) {
    const s = sessao();
    const token = s?.t || s?.access_token || CHAVE;
    const r = await fetch(URL_SB + path, {
      ...opts,
      headers: {
        apikey: CHAVE,
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        ...(opts.headers || {}),
      },
    });
    if (!r.ok) {
      const txt = await r.text().catch(() => "");
      throw new Error("HTTP " + r.status + " " + txt.slice(0, 120));
    }
    const txt = await r.text(); return txt ? JSON.parse(txt) : null;
  }

  // ——— Feed na Home ———
  function montarHomeSocial() {
    const home = document.getElementById("home");
    if (!home || home.dataset.social) return;
    home.dataset.social = "1";
    // Guarda o conteúdo antigo para mover depois
    const antigo = home.innerHTML;
    home.innerHTML = `
<div class="hello"><h1>Seu universo encontra outros</h1></div>
<p class="n-sub">Veja o que as pessoas que você segue curtiram. Descubra filmes através delas.</p>
<div id="social-feed" class="n-grid"></div>
<p id="social-status" role="status"></p>
<p style="text-align:center"><button type="button" id="social-buscar">Encontrar pessoas</button></p>
<dialog id="social-busca">
<div class="sb-box">
<button type="button" class="sb-fechar" aria-label="Fechar">×</button>
<h3>Encontrar pessoas</h3>
<p class="sb-sub">Busque por nome de usuário para seguir.</p>
<div class="sb-campo">
<input id="social-q" placeholder="@usuario" autocomplete="off">
<button type="button" id="sb-buscar" class="sb-btn">Buscar</button>
</div>
<div id="social-result"></div><div id="social-seguindo" style="margin-top:1rem"></div>
</div>
</dialog>`;
    // Move conteúdo antigo para profile
    const profile = document.getElementById("profile");
    if (profile) {
      const box = document.createElement("div");
      box.id = "meu-universo";
      box.innerHTML = "<h2>Meu universo</h2>" + antigo;
      profile.prepend(box);
    }
    carregarFeed();
    const dlg = document.getElementById("social-busca");
    document.getElementById("social-buscar").onclick = () => { dlg.showModal(); listarTodos(); };
    async function listarTodos() {
      const box = document.getElementById("social-result");
      box.innerHTML = '<p class="sb-vazio">Carregando…</p>';
      try {
        const users = await pedir("/rest/v1/perfis?select=id,usuario,foto&order=usuario.asc&limit=50");
        box.textContent = "";
        if (!users?.length) { box.innerHTML = '<p class="sb-vazio">Nenhum usuário ainda.</p>'; return; }
        users.forEach((u) => {
          const linha = el("div", box); linha.className = "sb-user";
          if (u.foto) { const foto = el("div", linha); foto.className = "sb-foto"; foto.style.backgroundImage = "url(" + u.foto + ")"; }
          const info = el("div", linha); info.className = "sb-info";
          el("span", info, "@" + u.usuario).className = "sb-nome";
          const btn = el("button", linha, "Seguir");
          btn.type = "button"; btn.className = "sb-seguir";
          btn.onclick = () => seguir(u.id, btn);
        });
      } catch { box.innerHTML = '<p class="sb-vazio">Erro ao carregar.</p>'; }
    }
    dlg.querySelector(".sb-fechar").onclick = () => dlg.close();
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    async function buscarUsuarios() {
      const q = document.getElementById("social-q").value.trim().toLowerCase().replace(/^@/, "");
      const box = document.getElementById("social-result");
      if (!q) { box.innerHTML = '<p class="sb-vazio">Digite um nome de usuário.</p>'; return; }
      box.innerHTML = '<p class="sb-vazio">Buscando…</p>';
      try {
        const users = await pedir(`/rest/v1/perfis?usuario=ilike.*${encodeURIComponent(q)}*&select=id,usuario&limit=12`);
        box.textContent = "";
        if (!users.length) { box.innerHTML = '<p class="sb-vazio">Ninguém encontrado.</p>'; return; }
        users.forEach((u) => {
          const linha = el("div", box); linha.className = "sb-user";
          const info = el("div", linha); info.className = "sb-info";
          el("span", info, "@" + u.usuario).className = "sb-nome";
          const btn = el("button", linha, "Seguir");
          btn.type = "button"; btn.className = "sb-seguir";
          btn.onclick = () => seguir(u.id, btn);
        });
      } catch { box.innerHTML = '<p class="sb-vazio">Erro na busca. Tente de novo.</p>'; }
    }
    document.getElementById("sb-buscar").onclick = buscarUsuarios;
    document.getElementById("social-q").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); buscarUsuarios(); } };
    let buscaTimer;
    document.getElementById("social-q").oninput = () => {
      clearTimeout(buscaTimer);
      buscaTimer = setTimeout(buscarUsuarios, 300);
    };
    // Mostra quem eu sigo
    async function mostrarSeguindo() {
      const s = sessao();
      if (!s?.uid && !s?.user?.id) return;
      const uid = s.uid || s.user?.id;
      try {
        const rel = await pedir(`/rest/v1/seguidores?seguidor_id=eq.${uid}&select=seguido_id&limit=20`);
        if (!rel?.length) { const box = document.getElementById("social-seguindo"); if (box) box.innerHTML = '<p class="sb-vazio">Você ainda não segue ninguém.</p>'; return; }
        const ids = rel.map(x => x.seguido_id).join(",");
        const lista = await pedir(`/rest/v1/perfis?id=in.(${ids})&select=usuario`);
        const box = document.getElementById("social-seguindo");
        if (!box) return;
        box.textContent = "";
        if (!lista?.length) { box.innerHTML = '<p class="sb-vazio">Você ainda não segue ninguém.</p>'; return; }
        el("p", box, "Você segue").className = "sb-sub";
        lista.forEach((x) => {
          const nome = x.usuario || "usuário";
          const linha = el("div", box); linha.className = "sb-user";
          el("span", linha, "@" + nome).className = "sb-nome";
        });
      } catch {}
    }
    mostrarSeguindo();
  }

  async function criarNotif(userId, acao, detalhe, itemUrl) {
    if (!userId) return;
    const s = sessao();
    if (!s) return;
    const uid = s.uid || s.user?.id;
    let nome = s.usuario || "";
    let foto = "";
    try {
      const p = await pedir("/rest/v1/perfis?id=eq." + uid + "&select=usuario,foto");
      if (p?.[0]) { nome = p[0].usuario || nome; foto = p[0].foto || ""; }
    } catch {}
    try {
      const body = { user_id: userId, de_usuario: nome || "usuário", de_foto: foto, acao, lida: false };
      if (detalhe) body.detalhe = detalhe;
      if (itemUrl) body.item_url = itemUrl;
      await pedir("/rest/v1/notificacoes", {
        method: "POST",
        body: JSON.stringify(body),
        headers: { Prefer: "return=minimal" }
      });
    } catch (e) { console.log("notif error", e); }
  }

  async function carregarFeed() {
    const s = sessao();
    const status = document.getElementById("social-status");
    const feed = document.getElementById("social-feed");
    if (!s) { if (status) status.textContent = "Entre na sua conta para ver o feed de quem você segue."; return; }
    if (status) status.textContent = "Carregando…";
    try {
      let itens = [];
      const uid = s.uid || s.user?.id;
      const rel = await pedir(`/rest/v1/seguidores?seguidor_id=eq.${uid}&select=seguido_id`);
      if (!rel?.length) { if (status) status.textContent = "Você ainda não segue ninguém."; return; }
      const ids = rel.map(x => x.seguido_id).join(",");
      const raw = await pedir(`/rest/v1/curtidas?user_id=in.(${ids})&select=id,user_id,tipo,item_url,item_titulo,item_img,detalhe,criado_em&order=criado_em.desc&limit=30`);
      const perfis = await pedir(`/rest/v1/perfis?id=in.(${ids})&select=id,usuario`);
      const nomes = Object.fromEntries((perfis || []).map(p => [p.id, p.usuario]));
      itens = (raw || []).map(c => ({ ...c, usuario: nomes[c.user_id] || "usuário" }));
      if (feed) feed.textContent = "";
      if (!itens.length) { if (status) status.textContent = "Nenhuma atividade ainda. Quem você segue precisa favoritar, assistir ou curtir um filme."; return; }
      if (status) status.textContent = "";
      itens.forEach((it) => {
        const card = el("article", feed);
        card.className = "n-card n-resenha";
        card.dataset.url = it.item_url || "";
        const mapa = {favorito:"favoritou",avaliacao:"avaliou",assistido:"assistiu",quero:"quer assistir",curtida:"curtiu",filme:"curtiu"};
        const acao = mapa[it.tipo] || "curtiu";
        // Extrai nota do detalhe se houver (ex: "5★ — texto")
        let nota = 0, texto = it.detalhe || "";
        const m = String(texto).match(/^(\d)★/);
        if (m) { nota = +m[1]; texto = texto.replace(/^\d★\s*—?\s*/, ""); }
        const topo = el("div", card); topo.className = "n-topo";
        if (it.item_img) {
          const imgWrap = el("div", topo); imgWrap.className = "n-poster"; imgWrap.style.cursor = "pointer";
          const img = el("img", imgWrap); img.src = it.item_img; img.alt = "";
          imgWrap.onclick = () => abrirFilme(it);
        }
        const info = el("div", topo); info.className = "n-info";
        el("p", info, "@" + it.usuario + " " + acao).className = "n-meta";
        el("h3", info, it.item_titulo);
        if (nota) {
          const stars = el("p", info, "★".repeat(nota) + "☆".repeat(5 - nota));
          stars.className = "n-stars";
        }
        if (texto) el("p", info, texto).className = "n-relato";
        // Debug: mostra tipo se não tiver detalhe
        if (!texto && it.tipo === "avaliacao") el("p", info, "(avaliação sem texto)").className = "n-relato";
        const acoes = el("div", info); acoes.className = "n-cats";
        const curtidos = (typeof get === "function" ? get("mv-curtidos", []) : JSON.parse(localStorage.getItem("mv-curtidos") || "[]"));
        const jaCurtiu = curtidos.includes(it.item_url);
        const curtir = el("button", acoes, jaCurtiu ? "♥ Curtido" : "♡ Curtir"); curtir.className = "n-chip";
        if (jaCurtiu) curtir.style.background = "#9a7dff";
        curtir.onclick = async () => {
          curtir.disabled = true;
          curtir.textContent = "...";
          if (window.myverseCurtir) {
            const ok = await window.myverseCurtir({ title: it.item_titulo, url: it.item_url, img: it.item_img, tipo: "curtida" });
            if (ok) {
              const lista = (typeof get === "function" ? get("mv-curtidos", []) : JSON.parse(localStorage.getItem("mv-curtidos") || "[]"));
              if (!lista.includes(it.item_url)) lista.push(it.item_url);
              if (typeof set === "function") set("mv-curtidos", lista);
              else localStorage.setItem("mv-curtidos", JSON.stringify(lista));
              curtir.textContent = "♥ Curtido";
              curtir.style.background = "#9a7dff";
            } else curtir.textContent = "♡ Curtir";
          }
          curtir.disabled = false;
        };
        const quero = el("button", acoes, "Quero assistir"); quero.className = "n-chip";
        // Verifica se já está na lista
        const listaAtual = JSON.parse(localStorage.getItem("mv-lista") || "[]");
        if (listaAtual.some(x => x.url === it.item_url)) quero.textContent = "Na lista";
        quero.onclick = () => {
          const lista = JSON.parse(localStorage.getItem("mv-lista") || "[]");
          const jaTem = lista.some(x => x.url === it.item_url);
          if (jaTem) {
            localStorage.setItem("mv-lista", JSON.stringify(lista.filter(x => x.url !== it.item_url)));
            quero.textContent = "Quero assistir";
          } else {
            lista.push({ title: it.item_titulo, url: it.item_url, img: it.item_img });
            localStorage.setItem("mv-lista", JSON.stringify(lista));
            if (window.myverseCurtir) window.myverseCurtir({ title: it.item_titulo, url: it.item_url, img: it.item_img, tipo: "quero" });
            quero.textContent = "Na lista";
          }
        };
        const ver = el("a", acoes, "Ver quem curtiu");
        ver.href = "#"; ver.className = "n-chip";
        ver.onclick = (e) => { e.preventDefault(); verQuemCurtiu(it.item_url); };
        // Curtir e comentar atividade
        const reagir = el("div", card); reagir.className = "ativ-reagir";
        const likeBtn = el("button", reagir, "♡ Curtir atividade"); likeBtn.className = "ativ-like"; likeBtn.title = "Curtir atividade";
        const likeCount = el("span", reagir, "0"); likeCount.className = "ativ-count";
        const comBtn = el("button", reagir, "💬 Comentar"); comBtn.className = "ativ-com"; comBtn.title = "Comentar";
        const comCount = el("span", reagir, "0"); comCount.className = "ativ-count";
        const comBox = el("div", card); comBox.className = "ativ-combox"; comBox.hidden = true;
        const comList = el("div", comBox); comList.className = "ativ-coms";
        const comForm = el("div", comBox); comForm.className = "ativ-form";
        const comInp = el("input", comForm); comInp.placeholder = "Comentar..."; comInp.className = "ativ-inp";
        const comSend = el("button", comForm, "Enviar"); comSend.className = "ativ-send";
        const aid = it.id;
        const s = sessao();
        const meuId = s?.uid || s?.user?.id;
        const meuNome = s?.usuario || "você";
        
        const atualizarContagens = async () => {
          try {
            const likes = await pedir("/rest/v1/ativ_likes?atividade_id=eq." + aid + "&select=user_id").catch(() => []);
            const coms = await pedir("/rest/v1/ativ_coms?atividade_id=eq." + aid + "&select=usuario,texto&order=criado_em.asc").catch(() => []);
            likeCount.textContent = likes?.length || 0;
            comCount.textContent = coms?.length || 0;
            if (likes?.some(x => x.user_id === meuId)) {
              likeBtn.textContent = "♥ Atividade curtida";
              likeBtn.classList.add("on");
            } else {
              likeBtn.textContent = "♡ Curtir atividade";
              likeBtn.classList.remove("on");
            }
            comList.textContent = "";
            (coms || []).forEach(c => {
              const p = el("p", comList);
              p.className = "ativ-com-item";
              el("strong", p, "@" + (c.usuario || "alguém") + " ");
              el("span", p, c.texto || "");
            });
          } catch {}
        };
        atualizarContagens();
        
        likeBtn.onclick = async () => {
          if (!meuId) return alert("Entre para curtir");
          likeBtn.disabled = true;
          try {
            const existe = await pedir("/rest/v1/ativ_likes?atividade_id=eq." + aid + "&user_id=eq." + meuId).catch(() => []);
            if (existe?.length) {
              await pedir("/rest/v1/ativ_likes?atividade_id=eq." + aid + "&user_id=eq." + meuId, { method: "DELETE" });
            } else {
              try {
                await pedir("/rest/v1/ativ_likes", { method: "POST", body: JSON.stringify({ atividade_id: aid, user_id: meuId }) });
                if (it.user_id && it.user_id !== meuId) await criarNotif(it.user_id, "curtiu sua atividade", null, it.item_url);
              } catch (err) {
                if (err.message && err.message.includes("409")) {
                  await pedir("/rest/v1/ativ_likes?atividade_id=eq." + aid + "&user_id=eq." + meuId, { method: "DELETE" });
                } else throw err;
              }
            }
            await atualizarContagens();
          } catch (e) { alert("Erro ao curtir: " + (e.message || "tabela não existe")); console.error("like", e); }
          likeBtn.disabled = false;
        };
        
        comBtn.onclick = () => { comBox.hidden = !comBox.hidden; };
        
        comSend.onclick = async () => {
          if (!meuId) return alert("Entre para comentar");
          const txt = comInp.value.trim();
          if (!txt) return;
          comSend.disabled = true;
          try {
            await pedir("/rest/v1/ativ_coms", { method: "POST", body: JSON.stringify({
              atividade_id: aid, user_id: meuId, usuario: meuNome, texto: txt
            }) });
            if (it.user_id && it.user_id !== meuId) await criarNotif(it.user_id, "comentou na sua atividade", txt, it.item_url);
            comInp.value = "";
            await atualizarContagens();
          } catch (e) { alert("Erro ao comentar: " + (e.message || "tabela não existe")); console.error("com", e); }
          comSend.disabled = false;
        };
      });
    } catch (e) {
      if (status) status.textContent = "Não foi possível carregar o feed. " + (e.message || "");
    }
  }

  async function seguir(userId, btn) {
    const s = sessao();
    if (!s) return alert("Entre na sua conta para seguir.");
    btn.disabled = true;
    btn.textContent = "…";
    try {
      await pedir("/rest/v1/seguidores", {
        method: "POST",
        body: JSON.stringify({ seguidor_id: s.uid || s.user?.id, seguido_id: userId }),
        headers: { Prefer: "return=minimal" },
      });
      btn.textContent = "Seguindo";
      carregarFeed();
    } catch (e) {
      const msg = String(e.message || "");
      if (msg.includes("409") || msg.includes("23505") || msg.includes("duplicate")) {
        btn.textContent = "Seguindo";
        carregarFeed();
      } else {
        btn.disabled = false;
        btn.textContent = "Seguir";
        alert("Não foi possível seguir. " + msg);
      }
    }
  }

  function adicionarFavorito(it) {
    const favs = get("mv-favs", {});
    const lista = favs.movie || [];
    if (lista.some((x) => x.url === it.item_url)) {
      popup("Favoritos", "<p>Este filme já está nos seus favoritos.</p>");
      return;
    }
    lista.push({ title: it.item_titulo, img: it.item_img || "", url: it.item_url, sub: "" });
    favs.movie = lista;
    set("mv-favs", favs);
    popup("Adicionado", "<p>Filme adicionado aos favoritos!</p>");
  }

  async function verQuemCurtiu(url) {
    try {
      const lista = await pedir("/rest/v1/rpc/quem_curtiu", { method: "POST", body: JSON.stringify({ p_url: url }) });
      if (!lista?.length) { popup("Quem curtiu", "<p>Ninguém curtiu ainda.</p>"); return; }
      // Busca fotos dos perfis
      const ids = lista.map(x => x.id || x.user_id || x.uid).filter(Boolean);
      let fotos = {};
      if (ids.length) {
        const perfis = await pedir("/rest/v1/perfis?id=in.(" + ids.join(",") + ")&select=id,usuario,foto");
        (perfis || []).forEach(p => { fotos[p.id] = p.foto || ""; });
      }
      const s = sessao();
      const meuId = s?.uid || s?.user?.id;
      // Verifica quem já sigo
      let seguindo = new Set();
      try {
        const rel = await pedir("/rest/v1/seguidores?seguidor_id=eq." + meuId + "&select=seguido_id");
        (rel || []).forEach(r => seguindo.add(r.seguido_id));
      } catch {}
      let html = '<div class="quem-lista">';
      lista.forEach(x => {
        const foto = fotos[x.id] || "";
        const nome = x.usuario || "usuário";
        const userId = x.id || x.user_id || x.uid;
        const jaSigo = seguindo.has(userId);
        html += '<div class="quem-item">';
        html += '<div class="quem-foto" style="background-image:url(' + (foto || "") + ')"></div>';
        html += '<span class="quem-nome">@' + nome + '</span>';
        if (x.id !== meuId) {
          html += '<button class="quem-seguir" data-uid="' + (userId || "") + '" data-seguindo="' + (jaSigo ? "1" : "0") + '">' + (jaSigo ? "Deixar de seguir" : "Seguir") + '</button>';
        }
        html += '</div>';
      });
      html += '</div>';
      popup("Quem curtiu", html);
      setTimeout(() => {
        document.querySelectorAll(".quem-seguir").forEach(btn => {
          btn.onclick = async () => {
            const uid = btn.dataset.uid;
            const seguindo = btn.dataset.seguindo === "1";
            if (seguindo) {
              await pedir("/rest/v1/seguidores?seguidor_id=eq." + meuId + "&seguido_id=eq." + uid, { method: "DELETE" });
              btn.textContent = "Seguir";
              btn.dataset.seguindo = "0";
            } else {
              if (!uid) return;
              await pedir("/rest/v1/seguidores", { method: "POST", body: JSON.stringify({ seguidor_id: meuId, seguido_id: uid }) });
              btn.textContent = "Deixar de seguir";
              btn.dataset.seguindo = "1";
            }
          };
        });
      }, 100);
    } catch { popup("Erro", "<p>Não foi possível carregar.</p>"); }
  }

  // Popup genérico no padrão do app
  function popup(titulo, conteudo) {
    let p = document.getElementById("mv-popup");
    if (!p) {
      p = document.createElement("dialog");
      p.id = "mv-popup";
      p.className = "mv-popup";
      p.innerHTML = '<form method="dialog"><h3></h3><div class="mv-popup-body"></div><div class="mv-popup-acoes"><button value="cancel">Fechar</button></div></form>';
      document.body.appendChild(p);
    }
    p.querySelector("h3").textContent = titulo;
    p.querySelector(".mv-popup-body").innerHTML = conteudo;
    p.showModal();
  }

  // ——— Curtir um filme (chamado de outros lugares) ———
  window.myverseCurtir = async function (item) {
    const s = sessao();
    if (!s) { alert("Entre na sua conta para curtir."); return false; }
    const uid = s.uid || s.user?.id;
    if (!uid) { alert("Sessão sem id. Saia e entre de novo."); return false; }
    try {
      const tipo = item.tipo || "curtida";
      const corpo = {
        user_id: uid,
        tipo,
        item_url: item.url,
        item_titulo: item.title || item.titulo,
        item_img: item.img || "",
      };
      if (item.detalhe) corpo.detalhe = item.detalhe;
      // Remove atividade anterior deste filme (para atualizar o tipo)
      await pedir(`/rest/v1/curtidas?user_id=eq.${uid}&item_url=eq.${encodeURIComponent(item.url)}`, { method: "DELETE" }).catch(() => {});
      try {
        await pedir("/rest/v1/curtidas", {
          method: "POST",
          body: JSON.stringify(corpo),
          headers: { Prefer: "return=minimal" },
        });
      } catch (e) {
        if (String(e.message).includes("detalhe") || String(e.message).includes("PGRST204")) {
          delete corpo.detalhe;
          await pedir("/rest/v1/curtidas", {
            method: "POST",
            body: JSON.stringify(corpo),
            headers: { Prefer: "return=minimal" },
          });
        } else throw e;
      }
      if (window.myverseRefreshFeed) setTimeout(() => window.myverseRefreshFeed(), 500);
      return true;
    } catch (e) {
      const msg = String(e.message || "");
      if (msg.includes("409") || msg.includes("23505") || msg.includes("duplicate")) return true;
      alert("Não salvou a atividade: " + msg);
      return false;
    }
  };

  // Inicializa quando a Home estiver pronta
  function init() {
    if (!document.getElementById("home")) return;
    montarHomeSocial();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  addEventListener("hashchange", () => { if (location.hash === "#home" || location.hash === "") carregarFeed(); });
  // Atualiza feed a cada 30s quando na home
  setInterval(() => { if (location.hash === "#home" || location.hash === "") carregarFeed(); }, 30000);
  // Expõe para outros módulos forçarem refresh
  window.myverseRefreshFeed = carregarFeed;

  // ——— Stats no Profile ———
  async function carregarStatsPerfil() {
    const s = sessao();
    if (!s) return;
    const uid = s.uid || s.user?.id;
    if (!uid) return;
    const ficha = document.getElementById("ficha");
    if (!ficha || ficha.dataset.stats) return;
    ficha.dataset.stats = "1";
    try {
      const [seguindo, seguidores] = await Promise.all([
        pedir(`/rest/v1/seguidores?seguidor_id=eq.${uid}&select=seguido_id`),
        pedir(`/rest/v1/seguidores?seguido_id=eq.${uid}&select=seguidor_id`),
      ]);
      const nSeguindo = seguindo?.length || 0;
      const nSeguidores = seguidores?.length || 0;
      const box = document.createElement("div");
      box.className = "perfil-stats";
      box.innerHTML = `<button type="button" class="stat" id="stat-seguindo"><strong>${nSeguindo}</strong><span>seguindo</span></button><button type="button" class="stat" id="stat-seguidores"><strong>${nSeguidores}</strong><span>seguidores</span></button>`;
      ficha.prepend(box);
      box.querySelector("#stat-seguindo").onclick = () => abrirLista("seguindo", uid);
      box.querySelector("#stat-seguidores").onclick = () => abrirLista("seguidores", uid);
    } catch {}
  }

  async function abrirLista(tipo, uid) {
    let dlg = document.getElementById("lista-social");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "lista-social";
      dlg.innerHTML = `<div class="sb-box"><button type="button" class="sb-fechar">×</button><h3 id="lista-titulo"></h3><div id="lista-conteudo"></div></div>`;
      document.body.append(dlg);
      dlg.querySelector(".sb-fechar").onclick = () => dlg.close();
      dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    }
    const titulo = dlg.querySelector("#lista-titulo");
    const conteudo = dlg.querySelector("#lista-conteudo");
    titulo.textContent = tipo === "seguindo" ? "Seguindo" : "Seguidores";
    conteudo.innerHTML = '<p class="sb-vazio">Carregando…</p>';
    dlg.showModal();
    try {
      const campo = tipo === "seguindo" ? "seguidor_id" : "seguido_id";
      const outro = tipo === "seguindo" ? "seguido_id" : "seguidor_id";
      const rel = await pedir(`/rest/v1/seguidores?${campo}=eq.${uid}&select=${outro}`);
      if (!rel?.length) { conteudo.innerHTML = '<p class="sb-vazio">Ninguém ainda.</p>'; return; }
      const ids = rel.map(x => x[outro]).join(",");
      const perfis = await pedir(`/rest/v1/perfis?id=in.(${ids})&select=id,usuario`);
      conteudo.textContent = "";
      (perfis || []).forEach((p) => {
        const linha = el("div", conteudo); linha.className = "sb-user";
        el("span", linha, "@" + p.usuario).className = "sb-nome";
        if (tipo === "seguindo") {
          const btn = el("button", linha, "Deixar de seguir");
          btn.type = "button"; btn.className = "sb-seguir";
          btn.onclick = async () => {
            btn.disabled = true; btn.textContent = "…";
            try {
              await pedir(`/rest/v1/seguidores?seguidor_id=eq.${uid}&seguido_id=eq.${p.id}`, { method: "DELETE" });
              linha.remove();
            } catch { btn.disabled = false; btn.textContent = "Deixar de seguir"; }
          };
        }
      });
    } catch { conteudo.innerHTML = '<p class="sb-vazio">Erro ao carregar.</p>'; }
  }

  addEventListener("hashchange", () => { if (location.hash === "#profile") carregarStatsPerfil(); });
  if (location.hash === "#profile") carregarStatsPerfil();

  async function abrirFilme(it) {
    let ov = document.getElementById("filme-popup");
    if (!ov) {
      ov = document.createElement("div"); ov.id = "filme-popup"; ov.className = "overlay";
      ov.innerHTML = `<div class="popup" style="max-width:450px;text-align:center;max-height:90vh;overflow-y:auto"><button class="close-btn">×</button><img id="fp-img" style="width:160px;border-radius:12px;margin-bottom:.5rem"><h2 id="fp-title" style="margin:.3rem 0"></h2><div id="fp-stars" class="estrelas"></div><p id="fp-nota" style="color:#9a7dff;font-size:.85rem"></p><p id="fp-sinopse" style="text-align:left;margin:.8rem 0;font-size:.9rem;color:#a7a2bf"></p><p id="fp-relato" style="text-align:left;margin:.5rem 0;font-style:italic"></p><div id="fp-trailer"></div><div id="fp-btns" style="margin-top:1rem"></div></div>`;
      document.body.append(ov);
      ov.querySelector(".close-btn").onclick = () => { ov.classList.remove("open"); document.getElementById("fp-trailer").innerHTML = ""; };
      ov.onclick = (e) => { if (e.target === ov) { ov.classList.remove("open"); document.getElementById("fp-trailer").innerHTML = ""; } };
    }
    document.getElementById("fp-img").src = it.item_img || "";
    document.getElementById("fp-title").textContent = it.item_titulo || "";
    document.getElementById("fp-sinopse").textContent = "Carregando...";
    document.getElementById("fp-nota").textContent = "";
    document.getElementById("fp-trailer").innerHTML = "";
    // Limpa barras e flags anteriores
    ov.querySelectorAll(".rating-bars, .genre-flags").forEach(el => el.remove());
    const det = it.detalhe || "";
    const m = det.match(/^(\d)★/);
    const nota = m ? +m[1] : 0;
    const texto = m ? det.replace(/^\d★\s*—?\s*/, "") : det;
    document.getElementById("fp-stars").textContent = nota ? "★".repeat(nota) + "☆".repeat(5-nota) : "";
    document.getElementById("fp-relato").textContent = texto ? `"${texto}"` : "";
    const btns = document.getElementById("fp-btns");
    btns.innerHTML = "";
    ov.classList.add("open");
    // Busca dados do TMDB
    const tmdbMatch = (it.item_url || "").match(/movie\/(\d+)/);
    if (tmdbMatch) {
      const movieId = tmdbMatch[1];
      try {
        const key = "49cf3897b86c2f44b30e8018c4e2493f";
        const [detalhes, videos] = await Promise.all([
          fetch(`https://api.themoviedb.org/3/movie/${movieId}?api_key=${key}&language=pt-BR`).then(r => r.json()),
          fetch(`https://api.themoviedb.org/3/movie/${movieId}/videos?api_key=${key}&language=pt-BR`).then(r => r.json())
        ]);
        if (detalhes.overview) document.getElementById("fp-sinopse").textContent = detalhes.overview;
        else document.getElementById("fp-sinopse").textContent = "";
        // Gêneros
        if (detalhes.genres && detalhes.genres.length) {
          const flags = document.createElement("div"); flags.className = "genre-flags"; flags.style.cssText = "display:flex;gap:.4rem;flex-wrap:wrap;justify-content:center;margin:.5rem 0";
          detalhes.genres.slice(0, 4).forEach(g => {
            const f = document.createElement("span"); f.textContent = g.name; f.style.cssText = "background:#2c2370;color:#9a7dff;padding:.2rem .6rem;border-radius:99px;font-size:.75rem";
            flags.appendChild(f);
          });
          document.getElementById("fp-sinopse").before(flags);
        }
        // Notas OMDB
        if (detalhes.imdb_id) {
          try {
            const omdb = await fetch(`https://www.omdbapi.com/?i=${detalhes.imdb_id}&apikey=ccbed6fc`).then(r => r.json());
            if (omdb.Ratings) {
              const barras = document.createElement("div"); barras.className = "rating-bars"; barras.style.cssText = "margin:.8rem 0;text-align:left";
              omdb.Ratings.forEach(r => {
                let val = 0;
                if (r.Value.includes("/10")) val = parseFloat(r.Value) * 10;
                else if (r.Value.includes("%")) val = parseFloat(r.Value);
                else if (r.Value.includes("/100")) val = parseFloat(r.Value);
                const row = document.createElement("div"); row.style.cssText = "margin:.3rem 0";
                row.innerHTML = `<span style="font-size:.75rem;color:#a7a2bf">${r.Source}</span><div style="background:#2c2370;border-radius:4px;height:8px;margin-top:.2rem"><div style="background:#9a7dff;width:${val}%;height:100%;border-radius:4px"></div></div><span style="font-size:.7rem;color:#9a7dff">${r.Value}</span>`;
                barras.appendChild(row);
              });
              document.getElementById("fp-trailer").before(barras);
            }
          } catch {}
        }
        const trailer = (videos.results || []).find(v => v.type === "Trailer" && v.site === "YouTube");
        if (trailer) {
          document.getElementById("fp-trailer").innerHTML = `<iframe width="100%" height="200" src="https://www.youtube.com/embed/${trailer.key}" frameborder="0" allowfullscreen style="border-radius:8px;margin-top:.5rem"></iframe>`;
        }
        const a = document.createElement("a"); a.href = "https://www.themoviedb.org/movie/" + movieId; a.target = "_blank"; a.textContent = "TMDB"; a.className = "profile-btn"; a.style.marginRight = ".5rem";
        btns.appendChild(a);
        // Letterboxd
        const lb = document.createElement("a"); lb.href = `https://letterboxd.com/tmdb/${movieId}`; lb.target = "_blank"; lb.textContent = "Letterboxd"; lb.className = "profile-btn";
        btns.appendChild(lb);
      } catch { document.getElementById("fp-sinopse").textContent = ""; }
    }
    const curtir = document.createElement("button"); curtir.textContent = "♡ Curtir"; curtir.className = "profile-btn"; curtir.style.marginRight = ".5rem";
    curtir.onclick = () => { if (window.myverseCurtir) window.myverseCurtir({ title: it.item_titulo, url: it.item_url, img: it.item_img, tipo: "curtida" }); curtir.textContent = "♥ Curtido"; };
    btns.appendChild(curtir);
    const quero = document.createElement("button"); quero.textContent = "Quero assistir"; quero.className = "profile-btn";
    quero.onclick = () => {
      const lista = JSON.parse(localStorage.getItem("mv-lista") || "[]");
      if (!lista.some(x => x.url === it.item_url)) {
        lista.push({ title: it.item_titulo, url: it.item_url, img: it.item_img });
        localStorage.setItem("mv-lista", JSON.stringify(lista));
      }
      if (window.myverseCurtir) window.myverseCurtir({ title: it.item_titulo, url: it.item_url, img: it.item_img, tipo: "quero" });
      quero.textContent = "Na lista";
    };
    btns.appendChild(quero);
  }

})();