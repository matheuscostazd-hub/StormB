// MYVERSE — Geekverse com TMDB
(function () {
  function getKey() {
    try { 
      const saved = JSON.parse(localStorage.getItem("mv-key") || '""');
      return saved || "49cf3897b86c2f44b30e8018c4e2493f";
    } catch { return "49cf3897b86c2f44b30e8018c4e2493f"; }
  }

  function el(t, p, txt) { const e = document.createElement(t); if (txt) e.textContent = txt; if (p) p.append(e); return e; }
  function getFavs() { try { return JSON.parse(localStorage.getItem("mv-chars") || "[]"); } catch { return []; } }
  function setFavs(arr) { localStorage.setItem("mv-chars", JSON.stringify(arr)); }

  let personagens = [];

  async function buscar(nome) {
    const key = getKey();
    if (!key) { alert("Configure sua chave do TMDB no Profile"); return; }
    const grid = document.getElementById("gk-grid");
    if (grid) grid.innerHTML = '<p class="gk-loading">Buscando personagens...</p>';

    try {
      // Busca personagens (não atores)
      const r = await fetch("https://api.themoviedb.org/3/search/person?api_key=" + key + "&language=pt-BR&query=" + encodeURIComponent(nome));
      const data = await r.json();
      
      if (!data.results?.length) { 
        // Tenta buscar como filme e pegar personagens
        const fR = await fetch("https://api.themoviedb.org/3/search/movie?api_key=" + key + "&language=pt-BR&query=" + encodeURIComponent(nome));
        const fData = await fR.json();
        if (fData.results?.[0]) {
          const credR = await fetch("https://api.themoviedb.org/3/movie/" + fData.results[0].id + "/credits?api_key=" + key);
          const cred = await credR.json();
          personagens = (cred.cast || []).slice(0, 12).map(c => ({
            id: c.id,
            nome: c.character || c.name,
            ator: c.name,
            img: c.profile_path ? "https://image.tmdb.org/t/p/w300" + c.profile_path : "",
            bio: "Personagem de " + fData.results[0].title,
            filmes: []
          }));
          render();
          return;
        }
        personagens = []; render(); return; 
      }

      // Mostra as pessoas encontradas (atores que interpretam personagens)
      personagens = data.results.slice(0, 12).map(p => ({
        id: p.id,
        nome: p.name,
        ator: p.known_for_department || "Ator",
        img: p.profile_path ? "https://image.tmdb.org/t/p/w300" + p.profile_path : "",
        bio: "",
        filmes: (p.known_for || []).slice(0, 4).map(f => ({ titulo: f.title || f.name, poster: f.poster_path ? "https://image.tmdb.org/t/p/w200" + f.poster_path : "" }))
      }));
      render();
      return;

      // Código antigo abaixo (não executado)
      const chars = [];

      // Busca detalhes de cada ator/personagem
      personagens = await Promise.all(chars.map(async c => {
        let bio = "", filmes = [];
        try {
          const pR = await fetch(`https://api.themoviedb.org/3/person/${c.id}?api_key=${key}&language=pt-BR`);
          const p = await pR.json();
          bio = p.biography || "";
          const mR = await fetch(`https://api.themoviedb.org/3/person/${c.id}/movie_credits?api_key=${key}&language=pt-BR`);
          const m = await mR.json();
          filmes = (m.cast || []).filter(f => f.character).slice(0, 8).map(f => ({
            titulo: f.title,
            personagem: f.character,
            poster: f.poster_path ? "https://image.tmdb.org/t/p/w200" + f.poster_path : "",
            sinopse: f.overview || ""
          }));
        } catch {}
        return {
          id: c.id,
          nome: c.character || c.name,
          ator: c.name,
          img: c.profile_path ? "https://image.tmdb.org/t/p/w300" + c.profile_path : "",
          bio: bio.slice(0, 300) + (bio.length > 300 ? "..." : ""),
          filmes
        };
      }));
    } catch (e) { console.error(e); personagens = []; }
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
    el("p", header, "Busque personagens e veja suas aparições").className = "sub";

    const busca = el("input", page); busca.type = "search"; busca.placeholder = "Buscar personagem (ex: Batman, Spider-Man)..."; busca.className = "gk-busca";
    let timer;
    busca.oninput = () => { 
      clearTimeout(timer); 
      const q = busca.value.trim();
      const sug = document.getElementById("gk-sug");
      if (q.length < 2) { sug.hidden = true; return; }
      timer = setTimeout(async () => {
        const key = getKey();
        if (!key) return;
        try {
          const r = await fetch("https://api.themoviedb.org/3/search/movie?api_key=" + key + "&language=pt-BR&query=" + encodeURIComponent(q));
          const d = await r.json();
          sug.innerHTML = "";
          (d.results || []).slice(0, 5).forEach(f => {
            const item = el("div", sug, f.title); item.className = "gk-sug-item";
            item.onclick = () => { busca.value = f.title; sug.hidden = true; buscar(f.title); };
          });
          sug.hidden = !d.results?.length;
        } catch { sug.hidden = true; }
      }, 300);
    };
    busca.onblur = () => setTimeout(() => document.getElementById("gk-sug").hidden = true, 200);

    const sugestoes = el("div", page); sugestoes.id = "gk-sug"; sugestoes.className = "gk-sug"; sugestoes.hidden = true;
    const grid = el("div", page); grid.id = "gk-grid"; grid.className = "gk-grid";
    
    // Recomendações baseadas no onboarding
    const interesses = JSON.parse(localStorage.getItem("mv-interesses") || "[]");
    const mapa = { marvel: "Marvel", dc: "Batman", anime: "Goku", cinema: "Star Wars", games: "Mario", scifi: "Alien", terror: "Freddy", fantasia: "Gandalf" };
    const recs = interesses.map(i => mapa[i]).filter(Boolean);
    if (recs.length) {
      grid.innerHTML = '<p class="gk-loading">Carregando recomendações...</p>';
      buscar(recs[0]);
    } else {
      grid.innerHTML = '<p class="gk-loading">Digite o nome de um personagem para buscar</p>';
    }
  }

  function render() {
    const grid = document.getElementById("gk-grid");
    if (!grid) return;
    grid.innerHTML = "";
    if (!personagens.length) { grid.innerHTML = '<p class="gk-loading">Nenhum personagem encontrado</p>'; return; }

    const favs = getFavs();
    personagens.forEach(p => {
      const card = el("div", grid); card.className = "gk-card";
      const imgWrap = el("div", card); imgWrap.className = "gk-img";
      if (p.img) { const img = el("img", imgWrap); img.src = p.img; img.alt = p.nome; }
      else imgWrap.style.background = "#2c2370";
      const info = el("div", card); info.className = "gk-info";
      el("h3", info, p.nome);
      el("span", info, p.ator).className = "gk-uni";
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
    else { favs.push({ id: p.id, nome: p.nome, img: p.img, ator: p.ator }); btn.textContent = "♥"; btn.classList.add("on"); }
    setFavs(favs);
  }

  function abrirDetalhe(p) {
    const ov = document.createElement("div");
    ov.className = "overlay";
    ov.style.cssText = "position:fixed;inset:0;background:#000c;z-index:9999;display:flex;align-items:center;justify-content:center;overflow-y:auto;padding:1rem";
    
    const filmes = (p.filmes || []).map(f => 
      `<div class="gk-filme"><img src="${f.poster || ''}" alt="" onerror="this.style.display='none'"><div><strong>${f.titulo}</strong><br><small>como ${f.personagem}</small></div></div>`
    ).join("");

    ov.innerHTML = `<div class="popup gk-popup" style="background:#181624;padding:1.5rem;border-radius:16px;max-width:400px;max-height:80vh;overflow-y:auto">
      <button class="close-btn" style="position:absolute;top:.5rem;right:.5rem;background:none;border:none;color:#fff;font-size:1.5rem;cursor:pointer">×</button>
      <img src="${p.img || ''}" alt="${p.nome}" style="width:120px;height:120px;object-fit:cover;border-radius:50%;margin:0 auto 1rem;display:block;background:#2c2370" onerror="this.style.background='#2c2370'">
      <h2 style="margin:0;text-align:center;color:#eeebfa">${p.nome}</h2>
      <p style="text-align:center;color:#9a7dff;font-size:.85rem;margin:.2rem 0 .8rem">Interpretado por ${p.ator}</p>
      <p style="color:#a7a2bf;font-size:.85rem;line-height:1.4">${p.bio || "Sem biografia disponível."}</p>
      ${filmes ? '<h4 style="margin:1rem 0 .5rem;font-size:.9rem;color:#9a7dff">Aparições</h4>' + filmes : ''}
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
