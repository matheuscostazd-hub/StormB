// MYVERSE — Geekverse Multi-API
(function () {
  const FONTES = {
    tmdb: { nome: "TMDB", key: () => { try { return JSON.parse(localStorage.getItem("mv-key") || '""') || "49cf3897b86c2f44b30e8018c4e2493f"; } catch { return "49cf3897b86c2f44b30e8018c4e2493f"; } } },
    superhero: { nome: "SuperHero", key: "b35b3224e579d69a0fb6fdd3e2689d5b" },
    jikan: { nome: "Jikan/MAL", url: "https://api.jikan.moe/v4" },
    anilist: { nome: "AniList", url: "https://graphql.anilist.co" }
  };

  function el(t, p, txt) { const e = document.createElement(t); if (txt) e.textContent = txt; if (p) p.append(e); return e; }
  function getFavs() { try { return JSON.parse(localStorage.getItem("mv-chars") || "[]"); } catch { return []; } }
  function setFavs(arr) { localStorage.setItem("mv-chars", JSON.stringify(arr)); }

  let resultados = [];
  let buscando = false;

  async function buscarTMDB(q) {
    const key = FONTES.tmdb.key();
    if (!key) return [];
    try {
      const r = await fetch(`https://api.themoviedb.org/3/search/person?api_key=${key}&language=pt-BR&query=${encodeURIComponent(q)}`);
      const d = await r.json();
      return (d.results || []).slice(0, 5).map(p => ({
        id: "tmdb-" + p.id,
        nome: p.name,
        fonte: "TMDB",
        img: p.profile_path ? "https://image.tmdb.org/t/p/w300" + p.profile_path : "",
        tipo: "pessoa",
        obras: (p.known_for || []).slice(0, 3).map(f => f.title || f.name)
      }));
    } catch { return []; }
  }

  async function buscarSuperhero(q) {
    try {
      const r = await fetch(`https://www.superheroapi.com/api.php/${FONTES.superhero.key}/search/${encodeURIComponent(q)}`);
      const d = await r.json();
      if (d.response !== "success") return [];
      return (d.results || []).slice(0, 5).map(p => ({
        id: "sh-" + p.id,
        nome: p.name,
        fonte: "SuperHero",
        img: p.image?.url || "",
        tipo: "heroi",
        universo: p.biography?.publisher || "",
        poderes: Object.entries(p.powerstats || {}).filter(([k,v]) => v !== "null").slice(0, 4).map(([k,v]) => k + ": " + v)
      }));
    } catch { return []; }
  }

  async function buscarJikan(q) {
    try {
      const r = await fetch(`${FONTES.jikan.url}/characters?q=${encodeURIComponent(q)}&limit=5`);
      const d = await r.json();
      return (d.data || []).map(p => ({
        id: "jikan-" + p.mal_id,
        nome: p.name,
        fonte: "Anime",
        img: p.images?.jpg?.image_url || "",
        tipo: "anime",
        obras: (p.anime || []).slice(0, 3).map(a => a.anime?.title).filter(Boolean)
      }));
    } catch { return []; }
  }

  async function buscarWikidata(q) {
    try {
      const sparql = 'SELECT ?item ?itemLabel ?itemDesc ?img WHERE { ?item rdfs:label ?itemLabel. FILTER(LANG(?itemLabel) = "en" || LANG(?itemLabel) = "pt") FILTER(CONTAINS(LCASE(?itemLabel), "' + q.toLowerCase() + '")) OPTIONAL { ?item schema:description ?itemDesc. FILTER(LANG(?itemDesc) = "pt" || LANG(?itemDesc) = "en") } OPTIONAL { ?item wdt:P18 ?img } ?item wdt:P31 wd:Q95074. } LIMIT 5';
      const r = await fetch("https://query.wikidata.org/sparql?query=" + encodeURIComponent(sparql), {
        headers: { Accept: "application/json" }
      });
      const d = await r.json();
      return (d.results?.bindings || []).map(b => ({
        id: "wd-" + (b.item?.value || "").split("/").pop(),
        nome: b.itemLabel?.value || "",
        fonte: "Wikidata",
        img: b.img?.value || "",
        tipo: "wiki",
        bio: b.itemDesc?.value || ""
      }));
    } catch { return []; }
  }

  async function buscarComicVine(q) {
    // Comic Vine requer API key - placeholder para quando o usuário configurar
    const key = localStorage.getItem("mv-cv-key");
    if (!key) return [];
    try {
      const r = await fetch("https://comicvine.gamespot.com/api/characters/?api_key=" + key + "&format=json&filter=name:" + encodeURIComponent(q) + "&limit=5");
      const d = await r.json();
      return (d.results || []).map(p => ({
        id: "cv-" + p.id,
        nome: p.name,
        fonte: "Comic Vine",
        img: p.image?.medium_url || "",
        tipo: "quadrinho",
        universo: p.publisher?.name || "",
        bio: (p.deck || "").slice(0, 200)
      }));
    } catch { return []; }
  }

  async function buscarAniList(q) {
    try {
      const query = `query($s:String){Character(search:$s){id name{full} image{large} description media(perPage:3){nodes{title{romaji}}}}}`;
      const r = await fetch(FONTES.anilist.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables: { s: q } })
      });
      const d = await r.json();
      const c = d.data?.Character;
      if (!c) return [];
      return [{
        id: "al-" + c.id,
        nome: c.name?.full || "",
        fonte: "AniList",
        img: c.image?.large || "",
        tipo: "anime",
        bio: (c.description || "").replace(/<[^>]*>/g, "").slice(0, 200),
        obras: (c.media?.nodes || []).map(m => m.title?.romaji).filter(Boolean)
      }];
    } catch { return []; }
  }

  function correlacionar(listas, termo) {
    const todos = listas.flat();
    const termoLower = termo.toLowerCase();
    
    // Prioriza resultados que contêm o termo exato
    const relevantes = todos.filter(p => 
      p.nome.toLowerCase().includes(termoLower) ||
      p.tipo === "heroi" || p.tipo === "anime" || p.tipo === "quadrinho"
    );
    
    const grupos = new Map();
    relevantes.forEach(p => {
      const chave = p.nome.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (!grupos.has(chave)) grupos.set(chave, []);
      grupos.get(chave).push(p);
    });

    // Ordena por relevância (termo exato primeiro, depois heróis/personagens)
    const resultado = [...grupos.values()].map(grupo => {
      const principal = grupo.find(p => p.img) || grupo[0];
      return {
        ...principal,
        fontes: [...new Set(grupo.map(p => p.fonte))],
        todasObras: [...new Set(grupo.flatMap(p => p.obras || []))].slice(0, 5),
        bio: grupo.find(p => p.bio)?.bio || "",
        poderes: grupo.find(p => p.poderes)?.poderes || [],
        universo: grupo.find(p => p.universo)?.universo || "",
        relevancia: p.nome.toLowerCase() === termoLower ? 100 : (p.nome.toLowerCase().includes(termoLower) ? 50 : 10) + (p.tipo === "heroi" ? 30 : 0)
      };
    });
    
    return resultado.sort((a, b) => b.relevancia - a.relevancia).slice(0, 12);
  }

  async function buscar(q) {
    if (buscando || q.length < 2) return;
    buscando = true;
    const grid = document.getElementById("gk-grid");
    if (grid) grid.innerHTML = '<p class="gk-loading">Buscando em múltiplas fontes...</p>';

    try {
      const [tmdb, sh, jikan, al, wd, cv] = await Promise.all([
        buscarTMDB(q),
        buscarSuperhero(q),
        buscarJikan(q),
        buscarAniList(q),
        buscarWikidata(q),
        buscarComicVine(q)
      ]);
      resultados = correlacionar([tmdb, sh, jikan, al, wd, cv], q);
    } catch (e) { console.error(e); resultados = []; }
    
    buscando = false;
    render();
  }

  function montar() {
    const page = document.getElementById("page");
    if (!page || location.hash !== "#geekverse") return;
    page.innerHTML = "";
    page.hidden = false;
    document.getElementById("home").hidden = true;

    const header = el("div", page); header.className = "gk-header";
    el("h1", header, "Geekverse");
    el("p", header, "Busque personagens de quadrinhos, anime, filmes e mais").className = "sub";

    const busca = el("input", page); busca.type = "search"; busca.placeholder = "Buscar personagem..."; busca.className = "gk-busca";
    let timer;
    busca.oninput = () => { clearTimeout(timer); timer = setTimeout(() => buscar(busca.value.trim()), 500); };

    const grid = el("div", page); grid.id = "gk-grid"; grid.className = "gk-grid";
    
    // Recomendações do onboarding
    const interesses = JSON.parse(localStorage.getItem("mv-interesses") || "[]");
    const recs = { marvel: "Spider-Man", dc: "Batman", anime: "Naruto", cinema: "Darth Vader", games: "Mario" };
    const rec = interesses.map(i => recs[i]).filter(Boolean)[0];
    if (rec) buscar(rec);
    else grid.innerHTML = '<p class="gk-loading">Digite o nome de um personagem</p>';
  }

  function render() {
    const grid = document.getElementById("gk-grid");
    if (!grid) return;
    grid.innerHTML = "";
    if (!resultados.length) { grid.innerHTML = '<p class="gk-loading">Nenhum personagem encontrado</p>'; return; }

    const favs = getFavs();
    resultados.forEach(p => {
      const card = el("div", grid); card.className = "gk-card";
      const imgWrap = el("div", card); imgWrap.className = "gk-img";
      if (p.img) { const img = el("img", imgWrap); img.src = p.img; img.alt = p.nome; img.onerror = () => imgWrap.style.background = "#2c2370"; }
      else imgWrap.style.background = "#2c2370";
      const info = el("div", card); info.className = "gk-info";
      el("h3", info, p.nome);
      el("span", info, p.fontes.join(" · ")).className = "gk-uni";
      const fav = el("button", info, favs.find(f => f.id === p.id) ? "♥" : "♡");
      fav.className = "gk-fav" + (favs.find(f => f.id === p.id) ? " on" : "");
      fav.onclick = (e) => { e.stopPropagation(); toggleFav(p, fav); };
      card.onclick = () => abrirDetalhe(p);
    });
  }

  function toggleFav(p, btn) {
    let favs = getFavs();
    const idx = favs.findIndex(f => f.id === p.id);
    if (idx >= 0) { favs.splice(idx, 1); btn.textContent = "♡"; btn.classList.remove("on"); }
    else { favs.push({ id: p.id, nome: p.nome, img: p.img, fonte: p.fontes[0] }); btn.textContent = "♥"; btn.classList.add("on"); }
    setFavs(favs);
  }

  function abrirDetalhe(p) {
    const ov = document.createElement("div");
    ov.className = "overlay";
    ov.style.cssText = "position:fixed;inset:0;background:#000c;z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem";
    
    const obras = (p.todasObras || []).map(o => `<li>${o}</li>`).join("");
    const poderes = (p.poderes || []).map(x => `<li>${x}</li>`).join("");

    ov.innerHTML = `<div class="popup gk-popup" style="background:#181624;padding:1.5rem;border-radius:16px;max-width:380px;max-height:80vh;overflow-y:auto">
      <button class="close-btn" style="position:absolute;top:.5rem;right:.5rem;background:none;border:none;color:#fff;font-size:1.5rem;cursor:pointer">×</button>
      <img src="${p.img || ''}" alt="${p.nome}" style="width:100px;height:100px;object-fit:cover;border-radius:50%;margin:0 auto .8rem;display:block;background:#2c2370" onerror="this.style.background='#2c2370'">
      <h2 style="margin:0;text-align:center;color:#eeebfa">${p.nome}</h2>
      <p style="text-align:center;color:#9a7dff;font-size:.8rem;margin:.2rem 0 .6rem">${p.fontes.join(" · ")}${p.universo ? " · " + p.universo : ""}</p>
      ${p.bio ? '<p style="color:#a7a2bf;font-size:.85rem;line-height:1.4">' + p.bio + '</p>' : ''}
      ${obras ? '<h4 style="margin:.8rem 0 .3rem;font-size:.85rem;color:#9a7dff">Aparições</h4><ul class="gk-filmes">' + obras + '</ul>' : ''}
      ${poderes ? '<h4 style="margin:.8rem 0 .3rem;font-size:.85rem;color:#9a7dff">Atributos</h4><ul class="gk-filmes">' + poderes + '</ul>' : ''}
      <button class="gk-fav-btn" id="gk-fav-det" style="width:100%;margin-top:1rem">${getFavs().find(f => f.id === p.id) ? "♥ Favoritado" : "♡ Favoritar"}</button>
    </div>`;
    document.body.append(ov);
    ov.querySelector(".close-btn").onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    ov.querySelector("#gk-fav-det").onclick = function() { toggleFav(p, this); this.textContent = getFavs().find(f => f.id === p.id) ? "♥ Favoritado" : "♡ Favoritar"; };
  }

  window.addEventListener("hashchange", () => { if (location.hash === "#geekverse") montar(); });
  if (location.hash === "#geekverse") setTimeout(montar, 100);
  window.getCharFavs = () => getFavs();
})();
