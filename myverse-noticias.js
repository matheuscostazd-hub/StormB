// MYVERSE — módulo News (leitura de notícias do Supabase)
// Depende de: myverse-dados.js ($ , get, set), myverse-conta.js (URL_SB / CHAVE se disponíveis)
// A página #news só lista metadados e envia o usuário ao artigo original.

(function () {
  const URL_SB = "https://lzrdggdrvtslkfguxycj.supabase.co";
  const CHAVE = "sb_publishable_dhRi9j2D-uKwzfoxoH2hXg_9IcXxwV0";

  const NOMES_CAT = {
    cinema: "Cinema",
    series: "Séries",
    marvel: "Marvel",
    dc: "DC Comics",
    quadrinhos: "Quadrinhos",
    animes: "Animes e mangás",
    musica: "Música",
    games: "Games",
    tecnologia: "Tecnologia",
    "cultura-pop": "Cultura pop",
    celebridades: "Celebridades",
    livros: "Livros",
  };

  let categoriaAtiva = null;
  let carregando = false;
  let cache = [];

  function el(t, p, txt) {
    const e = document.createElement(t);
    if (txt != null) e.textContent = txt;
    if (p) p.append(e);
    return e;
  }

  function dataFmt(iso) {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "";
    }
  }

  async function buscar(limite = 40, cat = null) {
    // RPC listar_noticias — fallback para REST direto se a função ainda não existir
    const params = new URLSearchParams();
    if (cat) {
      // REST: categorias=cs.{slug}
      params.set("categorias", `cs.{${cat}}`);
    }
    params.set("order", "publicado_em.desc.nullslast");
    params.set("limit", String(limite));
    params.set("select", "id,titulo,resumo,url_original,imagem_url,publicado_em,categorias,palavras_chave,fonte_id,fontes_noticias(nome,idioma)");

    const r = await fetch(`${URL_SB}/rest/v1/noticias?${params}`, {
      headers: {
        apikey: CHAVE,
        Authorization: `Bearer ${CHAVE}`,
        Accept: "application/json",
      },
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const rows = await r.json();
    return (rows || []).map((n) => ({
      id: n.id,
      titulo: n.titulo,
      resumo: n.resumo,
      url: n.url_original,
      img: n.imagem_url,
      data: n.publicado_em,
      categorias: n.categorias || [],
      fonte: n.fontes_noticias?.nome || "Fonte",
    }));
  }

  function scorePersonalizado(noticia) {
    const gostos = get("mv-gostos", {}) || {};
    const favs = get("mv-favs", {}) || {};
    const termos = new Set();

    // Gostos escritos pelo usuário
    Object.values(gostos).forEach((v) => {
      if (typeof v === "string")
        v.split(",").forEach((t) => {
          const s = t.trim().toLowerCase();
          if (s) termos.add(s);
        });
    });

    // Títulos de favoritos (filmes, personagens etc.)
    ["movie", "tv", "char", "book"].forEach((k) => {
      (favs[k] || []).forEach((x) => {
        if (x.title) termos.add(x.title.toLowerCase());
      });
    });

    // Categorias mapeadas a partir dos universos
    const mapaGosto = {
      cinema: ["cinema", "marvel", "dc"],
      geekverse: ["marvel", "dc", "games", "quadrinhos", "animes"],
      music: ["musica"],
      books: ["livros"],
      news: [],
    };
    Object.entries(gostos).forEach(([universo, texto]) => {
      if (texto && mapaGosto[universo]) mapaGosto[universo].forEach((c) => termos.add(c));
    });

    let s = 0;
    const blob = `${noticia.titulo} ${(noticia.categorias || []).join(" ")}`.toLowerCase();
    termos.forEach((t) => {
      if (t.length >= 3 && blob.includes(t)) s += t.length > 8 ? 3 : 2;
    });
    (noticia.categorias || []).forEach((c) => {
      if (termos.has(c)) s += 4;
    });
    return s;
  }

  function limparResumo(txt) {
    if (!txt) return "";
    // Remove tags HTML e entidades que sobraram do RSS
    let s = String(txt)
      .replace(/<[^>]*>/g, " ")
      .replace(/<[^&]*>/g, " ")
      .replace(/&[a-z]+;/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
    // Remove restos de atributos de imagem que vazaram
    s = s.replace(/\b(src|width|height|hspace|vspace|align|alt|border)=["']?[^"\s]*["']?/gi, "");
    s = s.replace(/https?:\/\/\S+\.(jpg|jpeg|png|gif|webp)\S*/gi, "");
    return s.replace(/\s+/g, " ").trim();
  }

  function montarCard(box, n, destaque) {
    const art = el("article", box);
    art.className = "n-card" + (destaque ? " n-destaque" : "");

    if (n.img) {
      const fig = el("a", art);
      fig.href = n.url;
      fig.target = "_blank";
      fig.rel = "noopener noreferrer";
      fig.className = "n-img";
      const img = el("img", fig);
      img.src = n.img;
      img.alt = "";
      img.loading = "lazy";
      img.referrerPolicy = "no-referrer";
      img.onerror = () => { fig.hidden = true; };
    }

    const body = el("div", art);
    body.className = "n-body";

    const meta = el("p", body);
    meta.className = "n-meta";
    el("span", meta, n.fonte);
    if (n.data) {
      el("span", meta, " · ");
      el("span", meta, dataFmt(n.data));
    }

    const h = el("h3", body);
    const link = el("a", h, n.titulo);
    link.href = n.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const resumoLimpo = limparResumo(n.resumo);
    if (resumoLimpo && resumoLimpo.length > 20) {
      const p = el("p", body, resumoLimpo.slice(0, 160) + (resumoLimpo.length > 160 ? "…" : ""));
      p.className = "n-resumo";
    }

    if (n.categorias?.length) {
      const chips = el("div", body);
      chips.className = "n-cats";
      n.categorias.slice(0, 3).forEach((c) => {
        const chip = el("button", chips, NOMES_CAT[c] || c);
        chip.type = "button";
        chip.className = "n-chip";
        chip.onclick = () => {
          categoriaAtiva = c;
          render();
        };
      });
    }

    const acao = el("a", body, "Ler original");
    acao.href = n.url;
    acao.target = "_blank";
    acao.rel = "noopener noreferrer";
    acao.className = "n-ler";
  }

  async function render() {
    const root = document.getElementById("news");
    if (!root) return;

    const filtros = root.querySelector("#n-filtros");
    const destaques = root.querySelector("#n-destaques");
    const feed = root.querySelector("#n-feed");
    const status = root.querySelector("#n-status");

    // Chips de categoria
    if (filtros && !filtros.dataset.pronto) {
      filtros.dataset.pronto = "1";
      const todas = el("button", filtros, "Todas");
      todas.type = "button";
      todas.setAttribute("aria-pressed", "true");
      todas.onclick = () => {
        categoriaAtiva = null;
        [...filtros.children].forEach((b) => b.setAttribute("aria-pressed", b === todas ? "true" : "false"));
        render();
      };
      Object.entries(NOMES_CAT).forEach(([slug, nome]) => {
        const b = el("button", filtros, nome);
        b.type = "button";
        b.onclick = () => {
          categoriaAtiva = slug;
          [...filtros.children].forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
          render();
        };
      });
    }

    if (carregando) return;
    carregando = true;
    if (status) status.textContent = "Carregando notícias…";

    try {
      if (!cache.length) cache = await buscar(50);
      let lista = cache;
      if (categoriaAtiva) {
        lista = lista.filter((n) => (n.categorias || []).includes(categoriaAtiva));
      }

      // Personalização: ordena por score quando não há filtro de categoria
      if (!categoriaAtiva && lista.length) {
        lista = [...lista].sort((a, b) => {
          const ds = scorePersonalizado(b) - scorePersonalizado(a);
          if (ds !== 0) return ds;
          return (b.data || "").localeCompare(a.data || "");
        });
      }

      if (destaques) {
        destaques.textContent = "";
        lista.slice(0, 3).forEach((n) => montarCard(destaques, n, true));
      }
      if (feed) {
        feed.textContent = "";
        lista.slice(3).forEach((n) => montarCard(feed, n, false));
      }

      if (status) {
        status.textContent = lista.length
          ? `${lista.length} notícia${lista.length > 1 ? "s" : ""} · fontes externas · clique para ler no site original`
          : "Ainda não há notícias. Rode o job de ingestão no Supabase (Edge Function ingest-noticias).";
      }
    } catch (e) {
      if (status) {
        status.textContent =
          "Não foi possível carregar as notícias. Confira se a etapa 5 do banco foi aplicada e se a ingestão já rodou.";
      }
      if (destaques) destaques.textContent = "";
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
<div class="hello"><h1>News</h1>
<p class="n-sub">Feed automático de cultura pop e entretenimento, filtrado pelos seus interesses.</p></div>
<div class="chips" id="n-filtros" role="toolbar" aria-label="Categorias"></div>
<p id="n-status" role="status"></p>
<section class="n-grid n-destaques" id="n-destaques" aria-label="Destaques"></section>
<section class="n-grid" id="n-feed" aria-label="Feed"></section>
<p class="n-aviso"><small>O MYVERSE agrega títulos e resumos de fontes externas e direciona você ao artigo original. Não republicamos o conteúdo completo.</small></p>`;
    const page = document.getElementById("page");
    if (page) wrap.insertBefore(main, page);
    else wrap.append(main);
  }

  function integrarRota() {
    // Estende o route() existente sem quebrar music/cinema/profile
    const prev = window.route;
    window.route = function () {
      if (typeof prev === "function") prev();
      const k = location.hash.slice(1);
      const news = document.getElementById("news");
      if (news) {
        news.hidden = k !== "news";
        if (k === "news") {
          // Esconde o placeholder genérico
          const page = document.getElementById("page");
          if (page) page.hidden = true;
          render();
        }
      }
    };
    addEventListener("hashchange", () => {
      if (location.hash === "#news") render();
    });
  }

  garantirPagina();
  integrarRota();
  if (location.hash === "#news") {
    document.getElementById("news").hidden = false;
    const page = document.getElementById("page");
    if (page) page.hidden = true;
    render();
  }
})();
