// MYVERSE — módulo News (leitura de notícias do Supabase)
// Carrega automaticamente ao abrir a aba, mostra mais itens, prévia e não vaza para outras abas.

(function () {
  const URL_SB = "https://lzrdggdrvtslkfguxycj.supabase.co";
  const CHAVE = "sb_publishable_dhRi9j2D-uKwzfoxoH2hXg_9IcXxwV0";

  const NOMES_CAT = {
    cinema: "Cinema", series: "Séries", marvel: "Marvel", dc: "DC Comics",
    quadrinhos: "Quadrinhos", animes: "Animes e mangás", musica: "Música",
    games: "Games", tecnologia: "Tecnologia", "cultura-pop": "Cultura pop",
    celebridades: "Celebridades", livros: "Livros",
  };

  let categoriaAtiva = null;
  let carregando = false;
  let cache = [];
  let pagina = 0;
  const POR_PAGINA = 24;

  function el(t, p, txt) {
    const e = document.createElement(t);
    if (txt != null) e.textContent = txt;
    if (p) p.append(e);
    return e;
  }

  function dataFmt(iso) {
    if (!iso) return "";
    try { return new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short" }); }
    catch { return ""; }
  }

  function limparResumo(txt) {
    if (!txt) return "";
    let s = String(txt)
      .replace(/<[^>]*>/g, " ")
      .replace(/<[^&]*>/g, " ")
      .replace(/&[a-z]+;/gi, " ")
      .replace(/\b(src|width|height|hspace|vspace|align|alt|border)=["']?[^"\s]*["']?/gi, "")
      .replace(/https?:\/\/\S+\.(jpg|jpeg|png|gif|webp)\S*/gi, "")
      .replace(/\s+/g, " ")
      .trim();
    return s;
  }

  async function buscar(offset = 0, limite = POR_PAGINA) {
    const params = new URLSearchParams();
    params.set("order", "publicado_em.desc.nullslast");
    params.set("limit", String(limite));
    params.set("offset", String(offset));
    params.set("select", "id,titulo,resumo,url_original,imagem_url,publicado_em,categorias,palavras_chave,fonte_id,fontes_noticias(nome,idioma)");
    if (categoriaAtiva) params.set("categorias", `cs.{${categoriaAtiva}}`);

    const r = await fetch(`${URL_SB}/rest/v1/noticias?${params}`, {
      headers: { apikey: CHAVE, Authorization: `Bearer ${CHAVE}`, Accept: "application/json", Prefer: "count=exact" },
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const rows = await r.json();
    return (rows || []).map((n) => ({
      id: n.id, titulo: n.titulo, resumo: limparResumo(n.resumo),
      url: n.url_original, img: n.imagem_url, data: n.publicado_em,
      categorias: n.categorias || [], fonte: n.fontes_noticias?.nome || "Fonte",
    }));
  }

  function scorePersonalizado(noticia) {
    const gostos = get("mv-gostos", {}) || {};
    const favs = get("mv-favs", {}) || {};
    const termos = new Set();
    Object.values(gostos).forEach((v) => {
      if (typeof v === "string") v.split(",").forEach((t) => { const s = t.trim().toLowerCase(); if (s) termos.add(s); });
    });
    ["movie", "tv", "char", "book"].forEach((k) => {
      (favs[k] || []).forEach((x) => { if (x.title) termos.add(x.title.toLowerCase()); });
    });
    let s = 0;
    const blob = `${noticia.titulo} ${(noticia.categorias || []).join(" ")}`.toLowerCase();
    termos.forEach((t) => { if (t.length >= 3 && blob.includes(t)) s += 2; });
    return s;
  }

  function abrirPrevia(n) {
    let dlg = document.getElementById("n-previa");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "n-previa";
      dlg.innerHTML = `<div class="n-previa-box"><button type="button" class="n-previa-fechar">×</button><div class="n-previa-img"></div><div class="n-previa-body"></div></div>`;
      document.body.append(dlg);
      dlg.querySelector(".n-previa-fechar").onclick = () => dlg.close();
      dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    }
    const imgBox = dlg.querySelector(".n-previa-img");
    const body = dlg.querySelector(".n-previa-body");
    imgBox.innerHTML = n.img ? `<img src="${n.img}" alt="">` : "";
    body.innerHTML = `
      <p class="n-meta">${n.fonte}${n.data ? " · " + dataFmt(n.data) : ""}</p>
      <h2>${n.titulo}</h2>
      <p class="n-resumo-full">${n.resumo || "Sem resumo disponível."}</p>
      <a class="n-ler" href="${n.url}" target="_blank" rel="noopener noreferrer">Ler no site original</a>`;
    dlg.showModal();
  }

  function montarCard(box, n) {
    const art = el("article", box);
    art.className = "n-card";
    art.tabIndex = 0;
    art.setAttribute("role", "button");
    art.setAttribute("aria-label", n.titulo);

    if (n.img) {
      const fig = el("div", art);
      fig.className = "n-img";
      const img = el("img", fig);
      img.src = n.img; img.alt = ""; img.loading = "lazy"; img.referrerPolicy = "no-referrer";
      img.onerror = () => { fig.hidden = true; };
    }

    const body = el("div", art);
    body.className = "n-body";
    const meta = el("p", body); meta.className = "n-meta";
    el("span", meta, n.fonte);
    if (n.data) { el("span", meta, " · "); el("span", meta, dataFmt(n.data)); }

    const h = el("h3", body, n.titulo);
    if (n.resumo) {
      const p = el("p", body, n.resumo.slice(0, 140) + (n.resumo.length > 140 ? "…" : ""));
      p.className = "n-resumo";
    }
    if (n.categorias?.length) {
      const chips = el("div", body); chips.className = "n-cats";
      n.categorias.slice(0, 2).forEach((c) => {
        const chip = el("button", chips, NOMES_CAT[c] || c);
        chip.type = "button"; chip.className = "n-chip";
        chip.onclick = (e) => { e.stopPropagation(); categoriaAtiva = c; pagina = 0; cache = []; render(); };
      });
    }
    const acao = el("span", body, "Ver prévia");
    acao.className = "n-ler";

    art.onclick = () => abrirPrevia(n);
    art.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrirPrevia(n); } };
  }

  async function render() {
    const root = document.getElementById("news");
    if (!root) return;
    // Garante que só aparece na aba News
    root.hidden = location.hash !== "#news";

    const filtros = root.querySelector("#n-filtros");
    const feed = root.querySelector("#n-feed");
    const status = root.querySelector("#n-status");
    const mais = root.querySelector("#n-mais");

    if (filtros && !filtros.dataset.pronto) {
      filtros.dataset.pronto = "1";
      const todas = el("button", filtros, "Todas");
      todas.type = "button"; todas.setAttribute("aria-pressed", "true");
      todas.onclick = () => { categoriaAtiva = null; pagina = 0; cache = []; [...filtros.children].forEach((b) => b.setAttribute("aria-pressed", b === todas ? "true" : "false")); render(); };
      Object.entries(NOMES_CAT).forEach(([slug, nome]) => {
        const b = el("button", filtros, nome); b.type = "button";
        b.onclick = () => { categoriaAtiva = slug; pagina = 0; cache = []; [...filtros.children].forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false")); render(); };
      });
    }

    if (carregando) return;
    carregando = true;
    if (status) status.textContent = "Carregando…";

    try {
      const novos = await buscar(pagina * POR_PAGINA, POR_PAGINA);
      if (pagina === 0) cache = novos; else cache = cache.concat(novos);

      let lista = cache;
      if (!categoriaAtiva && lista.length) {
        lista = [...lista].sort((a, b) => scorePersonalizado(b) - scorePersonalizado(a) || (b.data || "").localeCompare(a.data || ""));
      }

      if (feed) { feed.textContent = ""; lista.forEach((n) => montarCard(feed, n)); }

      if (status) status.textContent = lista.length ? `${lista.length} notícia${lista.length > 1 ? "s" : ""}` : "Nenhuma notícia encontrada.";
      if (mais) mais.hidden = novos.length < POR_PAGINA;
    } catch (e) {
      if (status) status.textContent = "Não foi possível carregar as notícias.";
      if (feed) feed.textContent = "";
    } finally {
      carregando = false;
    }
  }

  function garantirPagina() {
    if (document.getElementById("news")) return;
    const wrap = document.querySelector(".wrap");
    if (!wrap) return;
    const main = document.createElement("main");
    main.id = "news";
    main.hidden = true;
    main.innerHTML = `
<div class="hello"><h1>News</h1><p class="n-sub">Feed automático filtrado pelos seus interesses.</p></div>
<div class="chips" id="n-filtros" role="toolbar" aria-label="Categorias"></div>
<p id="n-status" role="status"></p>
<section class="n-grid" id="n-feed" aria-label="Feed"></section>
<p style="text-align:center;margin:1rem 0"><button type="button" id="n-mais" hidden>Carregar mais</button></p>
<p class="n-aviso"><small>O MYVERSE agrega títulos e resumos e direciona ao artigo original.</small></p>`;
    const page = document.getElementById("page");
    if (page) wrap.insertBefore(main, page); else wrap.append(main);
    main.querySelector("#n-mais").onclick = () => { pagina++; render(); };
  }

  function sincronizarVisibilidade() {
    const news = document.getElementById("news");
    const k = location.hash.slice(1);
    if (news) news.hidden = k !== "news";
    // Esconde placeholder genérico quando estiver em News
    const page = document.getElementById("page");
    if (page && k === "news") page.hidden = true;
    if (k === "news") render();
  }

  garantirPagina();

  // Escuta navegação e carrega automaticamente
  addEventListener("hashchange", sincronizarVisibilidade);
  // Também roda no carregamento inicial
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sincronizarVisibilidade);
  } else {
    sincronizarVisibilidade();
  }
  // Garante após outros scripts
  setTimeout(sincronizarVisibilidade, 100);
})();
