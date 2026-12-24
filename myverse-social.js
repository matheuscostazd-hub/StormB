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
    try { return JSON.parse(localStorage.getItem("mv-sessao") || "null"); } catch { return null; }
  }

  async function pedir(path, opts = {}) {
    const s = sessao();
    const r = await fetch(URL_SB + path, {
      ...opts,
      headers: {
        apikey: CHAVE,
        Authorization: "Bearer " + (s?.access_token || CHAVE),
        "Content-Type": "application/json",
        ...(opts.headers || {}),
      },
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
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
<dialog id="social-busca"><form method="dialog"><h3>Buscar usuário</h3><input id="social-q" placeholder="@usuario" autocomplete="off"><button value="ok">Buscar</button><div id="social-result"></div><button value="no">Fechar</button></form></dialog>`;
    // Move conteúdo antigo para profile
    const profile = document.getElementById("profile");
    if (profile) {
      const box = document.createElement("div");
      box.id = "meu-universo";
      box.innerHTML = "<h2>Meu universo</h2>" + antigo;
      profile.prepend(box);
    }
    carregarFeed();
    document.getElementById("social-buscar").onclick = () => document.getElementById("social-busca").showModal();
    document.getElementById("social-busca").onclose = async () => {
      if (document.getElementById("social-busca").returnValue !== "ok") return;
      const q = document.getElementById("social-q").value.trim().toLowerCase().replace(/^@/, "");
      if (!q) return;
      const box = document.getElementById("social-result");
      box.textContent = "Buscando…";
      try {
        const users = await pedir(`/rest/v1/perfis?usuario=ilike.*${encodeURIComponent(q)}*&select=id,usuario&limit=10`);
        box.textContent = "";
        if (!users.length) { box.textContent = "Ninguém encontrado."; return; }
        users.forEach((u) => {
          const linha = el("div", box);
          el("strong", linha, "@" + u.usuario);
          const btn = el("button", linha, "Seguir");
          btn.type = "button";
          btn.onclick = () => seguir(u.id, btn);
        });
      } catch { box.textContent = "Erro na busca."; }
    };
  }

  async function carregarFeed() {
    const s = sessao();
    const status = document.getElementById("social-status");
    const feed = document.getElementById("social-feed");
    if (!s) { if (status) status.textContent = "Entre na sua conta para ver o feed de quem você segue."; return; }
    if (status) status.textContent = "Carregando…";
    try {
      const itens = await pedir("/rest/v1/rpc/feed_seguindo", { method: "POST", body: JSON.stringify({ p_limite: 30 }) });
      if (feed) feed.textContent = "";
      if (!itens.length) { if (status) status.textContent = "Você ainda não segue ninguém. Busque pessoas para começar."; return; }
      if (status) status.textContent = "";
      itens.forEach((it) => {
        const card = el("article", feed);
        card.className = "n-card";
        if (it.item_img) {
          const img = el("img", el("div", card));
          img.src = it.item_img; img.alt = ""; img.className = "n-img";
        }
        const body = el("div", card); body.className = "n-body";
        el("p", body, "@" + it.usuario + " curtiu").className = "n-meta";
        el("h3", body, it.item_titulo);
        const acoes = el("div", body); acoes.className = "n-cats";
        const fav = el("button", acoes, "Adicionar aos favoritos");
        fav.type = "button"; fav.className = "n-chip";
        fav.onclick = () => adicionarFavorito(it);
        const ver = el("a", acoes, "Ver quem curtiu");
        ver.href = "#"; ver.className = "n-chip";
        ver.onclick = (e) => { e.preventDefault(); verQuemCurtiu(it.item_url); };
      });
    } catch (e) {
      if (status) status.textContent = "Não foi possível carregar o feed.";
    }
  }

  async function seguir(userId, btn) {
    const s = sessao();
    if (!s) return alert("Entre na sua conta para seguir.");
    try {
      await pedir("/rest/v1/seguidores", {
        method: "POST",
        body: JSON.stringify({ seguidor_id: s.user.id, seguido_id: userId }),
        headers: { Prefer: "return=minimal" },
      });
      btn.textContent = "Seguindo";
      btn.disabled = true;
      carregarFeed();
    } catch { alert("Não foi possível seguir."); }
  }

  function adicionarFavorito(it) {
    const favs = get("mv-favs", {});
    const lista = favs.movie || [];
    if (lista.some((x) => x.url === it.item_url)) { alert("Já está nos seus favoritos."); return; }
    lista.push({ title: it.item_titulo, img: it.item_img || "", url: it.item_url, sub: "" });
    favs.movie = lista;
    set("mv-favs", favs);
    alert("Adicionado aos favoritos!");
  }

  async function verQuemCurtiu(url) {
    try {
      const lista = await pedir("/rest/v1/rpc/quem_curtiu", { method: "POST", body: JSON.stringify({ p_url: url }) });
      alert(lista.length ? "Curtiram: " + lista.map((x) => "@" + x.usuario).join(", ") : "Ninguém curtiu ainda.");
    } catch { alert("Não foi possível carregar."); }
  }

  // ——— Curtir um filme (chamado de outros lugares) ———
  window.myverseCurtir = async function (item) {
    const s = sessao();
    if (!s) return alert("Entre na sua conta para curtir.");
    try {
      await pedir("/rest/v1/curtidas", {
        method: "POST",
        body: JSON.stringify({
          user_id: s.user.id,
          tipo: item.tipo || "filme",
          item_url: item.url,
          item_titulo: item.title || item.titulo,
          item_img: item.img || "",
        }),
        headers: { Prefer: "return=minimal" },
      });
      return true;
    } catch { return false; }
  };

  // Inicializa quando a Home estiver pronta
  function init() {
    if (!document.getElementById("home")) return;
    montarHomeSocial();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  addEventListener("hashchange", () => { if (location.hash === "#home" || location.hash === "") carregarFeed(); });
})();
