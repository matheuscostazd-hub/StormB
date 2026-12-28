// MYVERSE — Geekverse: personagens da cultura pop
(function () {
  const PERSONAGENS = [
    { id: "spider-man", nome: "Homem-Aranha", universo: "Marvel", img: "https://ui-avatars.com/api/?name=SM&background=e23636&color=fff&size=200", sinopse: "Peter Parker, um jovem que ganhou poderes de aranha após ser picado por uma aranha radioativa." },
    { id: "batman", nome: "Batman", universo: "DC", img: "https://ui-avatars.com/api/?name=BM&background=1a1a2e&color=ffd700&size=200", sinopse: "Bruce Wayne, bilionário que combate o crime em Gotham City como o Cavaleiro das Trevas." },
    { id: "iron-man", nome: "Homem de Ferro", universo: "Marvel", img: "https://ui-avatars.com/api/?name=IM&background=b8860b&color=fff&size=200", sinopse: "Tony Stark, gênio inventor que usa uma armadura tecnológica para proteger o mundo." },
    { id: "wonder-woman", nome: "Mulher-Maravilha", universo: "DC", img: "https://ui-avatars.com/api/?name=WW&background=c41e3a&color=ffd700&size=200", sinopse: "Diana Prince, princesa amazona com poderes divinos que luta pela justiça." },
    { id: "thor", nome: "Thor", universo: "Marvel", img: "https://ui-avatars.com/api/?name=TH&background=1e3a5f&color=fff&size=200", sinopse: "Deus do Trovão de Asgard, protetor dos Nove Reinos." },
    { id: "superman", nome: "Superman", universo: "DC", img: "https://ui-avatars.com/api/?name=SU&background=0d47a1&color=ffd700&size=200", sinopse: "Clark Kent, alienígena de Krypton com superpoderes que protege a Terra." },
    { id: "captain-america", nome: "Capitão América", universo: "Marvel", img: "https://ui-avatars.com/api/?name=CA&background=1565c0&color=fff&size=200", sinopse: "Steve Rogers, soldado aprimorado que representa os ideais americanos." },
    { id: "joker", nome: "Coringa", universo: "DC", img: "https://ui-avatars.com/api/?name=JK&background=4a148c&color=76ff03&size=200", sinopse: "O maior vilão de Gotham, agente do caos e nêmesis do Batman." },
    { id: "black-widow", nome: "Viúva Negra", universo: "Marvel", img: "https://ui-avatars.com/api/?name=BW&background=212121&color=ff5252&size=200", sinopse: "Natasha Romanoff, espiã e assassina treinada que se tornou Vingadora." },
    { id: "flash", nome: "Flash", universo: "DC", img: "https://ui-avatars.com/api/?name=FL&background=d32f2f&color=ffeb3b&size=200", sinopse: "Barry Allen, o homem mais rápido do mundo." },
    { id: "hulk", nome: "Hulk", universo: "Marvel", img: "https://ui-avatars.com/api/?name=HK&background=2e7d32&color=fff&size=200", sinopse: "Bruce Banner, cientista que se transforma em um monstro verde quando irritado." },
    { id: "aquaman", nome: "Aquaman", universo: "DC", img: "https://ui-avatars.com/api/?name=AQ&background=00695c&color=ffd54f&size=200", sinopse: "Arthur Curry, rei de Atlântida e protetor dos oceanos." },
    { id: "wolverine", nome: "Wolverine", universo: "Marvel", img: "https://ui-avatars.com/api/?name=WV&background=f9a825&color=212121&size=200", sinopse: "Logan, mutante com garras de adamantium e fator de cura." },
    { id: "harley-quinn", nome: "Arlequina", universo: "DC", img: "https://ui-avatars.com/api/?name=HQ&background=e91e63&color=fff&size=200", sinopse: "Harleen Quinzel, psiquiatra que se tornou parceira do Coringa." },
    { id: "deadpool", nome: "Deadpool", universo: "Marvel", img: "https://ui-avatars.com/api/?name=DP&background=c62828&color=fff&size=200", sinopse: "Wade Wilson, mercenário com fator de cura e humor ácido." },
    { id: "catwoman", nome: "Mulher-Gato", universo: "DC", img: "https://ui-avatars.com/api/?name=CW&background=37474f&color=fff&size=200", sinopse: "Selina Kyle, ladra habilidosa e interesse romântico do Batman." }
  ];

  function el(t, p, txt) { const e = document.createElement(t); if (txt) e.textContent = txt; if (p) p.append(e); return e; }
  function getFavs() { try { return JSON.parse(localStorage.getItem("mv-chars") || "[]"); } catch { return []; } }
  function setFavs(arr) { localStorage.setItem("mv-chars", JSON.stringify(arr)); }

  const TMDB_KEY = "49cf3897b86c2f44b30e8018c4e2493f";

  async function buscarTMDB(q) {
    if (!q || q.length < 2) return [];
    try {
      const r = await fetch(`https://api.themoviedb.org/3/search/person?api_key=${TMDB_KEY}&language=pt-BR&query=${encodeURIComponent(q)}`);
      const d = await r.json();
      return (d.results || []).slice(0, 8).map(p => ({
        id: "tmdb-" + p.id,
        nome: p.name,
        universo: "Ator",
        img: p.profile_path ? "https://image.tmdb.org/t/p/w185" + p.profile_path : "",
        sinopse: p.known_for?.map(k => k.title || k.name).slice(0, 3).join(", ") || "Ator",
        tmdbId: p.id
      }));
    } catch { return []; }
  }

  async function detalhesAtor(id) {
    try {
      const r = await fetch(`https://api.themoviedb.org/3/person/${id}/combined_credits?api_key=${TMDB_KEY}&language=pt-BR`);
      const d = await r.json();
      return (d.cast || []).slice(0, 10).map(c => ({
        filme: c.title || c.name,
        personagem: c.character || "—",
        img: c.poster_path ? "https://image.tmdb.org/t/p/w185" + c.poster_path : "",
        ano: (c.release_date || c.first_air_date || "").slice(0, 4)
      }));
    } catch { return []; }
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

    const busca = el("input", page); busca.type = "search"; busca.placeholder = "Buscar personagem..."; busca.className = "gk-busca";
    busca.oninput = () => render(busca.value);

    const filtros = el("div", page); filtros.className = "gk-filtros";
    ["Todos", "Marvel", "DC"].forEach(f => {
      const btn = el("button", filtros, f); btn.className = "gk-filtro";
      btn.onclick = () => { document.querySelectorAll(".gk-filtro").forEach(b => b.classList.remove("on")); btn.classList.add("on"); render(busca.value, f); };
    });
    filtros.firstChild.classList.add("on");

    const grid = el("div", page); grid.id = "gk-grid"; grid.className = "gk-grid";
    render();
  }

  async function render(q = "", filtro = "Todos") {
    const grid = document.getElementById("gk-grid");
    if (!grid) return;
    grid.innerHTML = "";
    const favs = getFavs();
    let lista = [...PERSONAGENS];
    if (filtro !== "Todos") lista = lista.filter(p => p.universo === filtro);
    if (q) lista = lista.filter(p => p.nome.toLowerCase().includes(q.toLowerCase()));
    // Busca no TMDB
    if (q && q.length >= 2) {
      const tmdb = await buscarTMDB(q);
      lista = [...tmdb, ...lista];
    }

    lista.forEach(p => {
      const card = el("div", grid); card.className = "gk-card";
      const img = el("div", card); img.className = "gk-img";
      img.style.backgroundImage = "url(" + p.img + ")";
      const info = el("div", card); info.className = "gk-info";
      el("h3", info, p.nome);
      el("span", info, p.universo).className = "gk-uni";
      const fav = el("button", info, favs.includes(p.id) ? "♥" : "♡");
      fav.className = "gk-fav" + (favs.includes(p.id) ? " on" : "");
      fav.onclick = (e) => { e.stopPropagation(); toggleFav(p.id, fav); };
      card.onclick = () => abrirDetalhe(p);
    });
  }

  function toggleFav(id, btn) {
    let favs = getFavs();
    if (favs.includes(id)) { favs = favs.filter(x => x !== id); btn.textContent = "♡"; btn.classList.remove("on"); }
    else { favs.push(id); btn.textContent = "♥"; btn.classList.add("on"); }
    setFavs(favs);
  }

  async function abrirDetalhe(p) {
    const ov = document.createElement("div"); ov.className = "overlay open";
    ov.innerHTML = '<div class="popup gk-popup" style="max-height:90vh;overflow-y:auto"><button class="close-btn">×</button><div class="gk-det-img" style="background-image:url(' + p.img + ')"></div><h2>' + p.nome + '</h2><span class="gk-uni">' + p.universo + '</span><p class="gk-sinopse">' + p.sinopse + '</p><div id="gk-filmes"></div><button class="gk-fav-btn" id="gk-fav-det">' + (getFavs().includes(p.id) ? "♥ Favoritado" : "♡ Favoritar") + '</button></div>';
    document.body.append(ov);
    ov.querySelector(".close-btn").onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    ov.querySelector("#gk-fav-det").onclick = function() { toggleFav(p.id, this); this.textContent = getFavs().includes(p.id) ? "♥ Favoritado" : "♡ Favoritar"; };
    // Carrega filmografia se for ator do TMDB
    if (p.tmdbId) {
      const filmes = document.getElementById("gk-filmes");
      filmes.innerHTML = '<p style="color:#a7a2bf">Carregando filmografia...</p>';
      const creditos = await detalhesAtor(p.tmdbId);
      if (creditos.length) {
        filmes.innerHTML = '<h3 style="margin:1rem 0 .5rem;color:#9a7dff">Personagens</h3>';
        const favChars = JSON.parse(localStorage.getItem("mv-char-favs") || "[]");
        creditos.forEach(c => {
          const charId = p.tmdbId + "-" + c.filme + "-" + c.personagem;
          const isFav = favChars.some(f => f.id === charId);
          const row = document.createElement("div");
          row.style.cssText = "display:flex;gap:.8rem;align-items:center;margin:.5rem 0;text-align:left";
          row.innerHTML = '<div style="width:40px;height:60px;background:#2c2370 center/cover;border-radius:4px;background-image:url(' + c.img + ')"></div><div style="flex:1"><strong>' + c.personagem + '</strong><br><small style="color:#a7a2bf">' + c.filme + ' (' + c.ano + ')</small></div><button class="char-fav" style="background:none;border:none;font-size:1.2rem;cursor:pointer;color:' + (isFav ? "#ff6b9d" : "#a7a2bf") + '">' + (isFav ? "♥" : "♡") + '</button>';
          row.querySelector(".char-fav").onclick = (e) => {
            e.stopPropagation();
            let favs = JSON.parse(localStorage.getItem("mv-char-favs") || "[]");
            const idx = favs.findIndex(f => f.id === charId);
            if (idx >= 0) {
              favs.splice(idx, 1);
              e.target.textContent = "♡";
              e.target.style.color = "#a7a2bf";
            } else {
              favs.push({ id: charId, ator: p.nome, atorImg: p.img, personagem: c.personagem, filme: c.filme, filmeImg: c.img, ano: c.ano });
              e.target.textContent = "♥";
              e.target.style.color = "#ff6b9d";
            }
            localStorage.setItem("mv-char-favs", JSON.stringify(favs));
          };
          filmes.appendChild(row);
        });
      } else filmes.innerHTML = "";
    }
  }

  window.addEventListener("hashchange", () => { if (location.hash === "#geekverse") montar(); });
  if (location.hash === "#geekverse") setTimeout(montar, 100);
  window.getCharFavs = () => getFavs().map(id => PERSONAGENS.find(p => p.id === id)).filter(Boolean);
})();
