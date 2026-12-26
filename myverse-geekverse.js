// MYVERSE — Geekverse com API real (SuperHero API)
(function () {
  const API_URL = "https://www.superheroapi.com/api.php";
  const API_KEY = "b35b3224e579d69a0fb6fdd3e2689d5b";

  function el(t, p, txt) { const e = document.createElement(t); if (txt) e.textContent = txt; if (p) p.append(e); return e; }
  function getFavs() { try { return JSON.parse(localStorage.getItem("mv-chars") || "[]"); } catch { return []; } }
  function setFavs(arr) { localStorage.setItem("mv-chars", JSON.stringify(arr)); }

  let personagens = [];
  let carregando = false;

  async function buscarImagemTMDB(nome) {
    try {
      const key = localStorage.getItem("mv-key")?.replace(/"/g, "") || "";
      if (!key) return "";
      const r = await fetch("https://api.themoviedb.org/3/search/person?api_key=" + key + "&query=" + encodeURIComponent(nome));
      const d = await r.json();
      if (d.results?.[0]?.profile_path) return "https://image.tmdb.org/t/p/w300" + d.results[0].profile_path;
    } catch {}
    return "";
  }

  async function buscarPersonagens(nome = "") {
    if (carregando) return;
    carregando = true;
    const grid = document.getElementById("gk-grid");
    if (grid) grid.innerHTML = '<p class="gk-loading">Buscando personagens...</p>';

    try {
      const url = nome 
        ? `${API_URL}/${API_KEY}/search/${encodeURIComponent(nome)}`
        : `${API_URL}/${API_KEY}/search/a`;
      const r = await fetch(url);
      const data = await r.json();
      
      if (data.response === "success" && data.results) {
        const results = data.results.slice(0, 12);
        personagens = await Promise.all(results.map(async p => ({
          id: p.id,
          nome: p.name,
          universo: p.biography?.publisher || "Desconhecido",
          img: await buscarImagemTMDB(p.name) || "",
          sinopse: `${p.name} é um personagem ${p.biography?.alignment === "good" ? "herói" : p.biography?.alignment === "bad" ? "vilão" : ""} publicado pela ${p.biography?.publisher || "editora desconhecida"}. Primeira aparição: ${p.biography?.["first-appearance"] || "desconhecida"}.`,
          poderes: Object.entries(p.powerstats || {}).filter(([k,v]) => v !== "null").map(([k,v]) => `${k}: ${v}`),
          aparencia: p.appearance
        })));
      } else {
        personagens = [];
      }
    } catch (e) {
      console.error("Erro API:", e);
      personagens = [];
    }
    carregando = false;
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
    el("p", header, "Personagens da cultura pop").className = "sub";

    const busca = el("input", page); busca.type = "search"; busca.placeholder = "Buscar personagem (ex: Spider-Man, Batman)..."; busca.className = "gk-busca";
    let timer;
    busca.oninput = () => { clearTimeout(timer); timer = setTimeout(() => buscarPersonagens(busca.value), 500); };

    const filtros = el("div", page); filtros.className = "gk-filtros";
    ["Todos", "Marvel Comics", "DC Comics"].forEach(f => {
      const btn = el("button", filtros, f.replace(" Comics", "")); btn.className = "gk-filtro";
      btn.onclick = () => { 
        document.querySelectorAll(".gk-filtro").forEach(b => b.classList.remove("on")); 
        btn.classList.add("on"); 
        filtrar(f);
      };
    });
    filtros.firstChild.classList.add("on");

    const grid = el("div", page); grid.id = "gk-grid"; grid.className = "gk-grid";
    buscarPersonagens("spider");
  }

  function filtrar(pub) {
    const grid = document.getElementById("gk-grid");
    if (!grid) return;
    const lista = pub === "Todos" ? personagens : personagens.filter(p => p.universo.includes(pub.replace(" Comics", "")));
    renderLista(lista);
  }

  function render() { renderLista(personagens); }

  function renderLista(lista) {
    const grid = document.getElementById("gk-grid");
    if (!grid) return;
    grid.innerHTML = "";
    if (!lista.length) { grid.innerHTML = '<p class="gk-loading">Nenhum personagem encontrado. Tente outra busca.</p>'; return; }
    
    const favs = getFavs();
    lista.forEach(p => {
      const card = el("div", grid); card.className = "gk-card";
      const imgWrap = el("div", card); imgWrap.className = "gk-img";
      if (p.img) { const img = el("img", imgWrap); img.src = p.img; img.alt = p.nome; img.onerror = () => { img.style.display = "none"; imgWrap.style.background = "#2c2370"; }; }
      else imgWrap.style.background = "#2c2370";
      const info = el("div", card); info.className = "gk-info";
      el("h3", info, p.nome);
      el("span", info, p.universo).className = "gk-uni";
      const fav = el("button", info, favs.includes(p.id) ? "♥" : "♡");
      fav.className = "gk-fav" + (favs.includes(p.id) ? " on" : "");
      fav.onclick = (e) => { e.stopPropagation(); toggleFav(p, fav); };
      card.onclick = () => abrirDetalhe(p);
    });
  }

  function toggleFav(p, btn) {
    let favs = getFavs();
    const idx = favs.findIndex(f => f.id === p.id);
    if (idx >= 0) { favs.splice(idx, 1); btn.textContent = "♡"; btn.classList.remove("on"); }
    else { favs.push({ id: p.id, nome: p.nome, img: p.img, universo: p.universo }); btn.textContent = "♥"; btn.classList.add("on"); }
    setFavs(favs);
  }

  function abrirDetalhe(p) {
    const ov = document.createElement("div"); ov.className = "overlay"; ov.style.cssText = "position:fixed;inset:0;background:#000c;z-index:9999;display:flex;align-items:center;justify-content:center";
    const poderes = (p.poderes || []).slice(0, 6).map(x => "<li>" + x + "</li>").join("");
    ov.innerHTML = `<div class="popup gk-popup" style="display:block;background:#181624;padding:1.5rem;border-radius:16px;max-width:360px">
      <button class="close-btn" style="position:absolute;top:.5rem;right:.5rem;background:none;border:none;color:#fff;font-size:1.5rem;cursor:pointer">×</button>
      <img src="${p.img || ''}" alt="${p.nome}" style="width:100%;height:200px;object-fit:cover;border-radius:12px;background:#2c2370" onerror="this.style.display='none'">
      <h2 style="margin:.5rem 0 0;color:#eeebfa">${p.nome}</h2>
      <span class="gk-uni" style="color:#9a7dff;font-size:.85rem">${p.universo}</span>
      <p class="gk-sinopse" style="color:#a7a2bf;font-size:.9rem;line-height:1.4;margin:.5rem 0">${p.sinopse || "Sem descrição disponível."}</p>
      ${poderes ? '<h4 style="margin:.8rem 0 .3rem;font-size:.9rem;color:#9a7dff">Atributos</h4><ul class="gk-filmes">' + poderes + '</ul>' : ''}
      <button class="gk-fav-btn" id="gk-fav-det">${getFavs().find(f => f.id === p.id) ? "♥ Favoritado" : "♡ Favoritar"}</button>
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
