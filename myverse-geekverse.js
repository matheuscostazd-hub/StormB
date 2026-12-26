// MYVERSE — Geekverse: personagens da cultura pop
(function () {
  const PERSONAGENS = [
    { id: "spider-man", nome: "Homem-Aranha", universo: "Marvel", img: "https://image.tmdb.org/t/p/w300/8qBylBsQf4llkGrWR3qAsOtOU8O.jpg", sinopse: "Peter Parker é um estudante do ensino médio que ganhou poderes de aranha após ser picado por uma aranha geneticamente modificada. Com grande poder vem grande responsabilidade.", filmes: ["Homem-Aranha (2002)", "Homem-Aranha 2", "Espetacular Homem-Aranha", "Capitão América: Guerra Civil", "Homem-Aranha: De Volta ao Lar", "Vingadores: Guerra Infinita", "Homem-Aranha: Sem Volta Para Casa"] },
    { id: "batman", nome: "Batman", universo: "DC", img: "https://image.tmdb.org/t/p/w300/cij4dd21v2Rk2YtU8C5f5C3K3K3.jpg", filmes: ["Batman (1989)", "Batman Begins", "O Cavaleiro das Trevas", "Batman v Superman", "Liga da Justiça", "The Batman (2022)"], sinopse: "Bruce Wayne, bilionário que combate o crime em Gotham City como o Cavaleiro das Trevas." },
    { id: "iron-man", nome: "Homem de Ferro", universo: "Marvel", img: "https://image.tmdb.org/t/p/w300/4ssDuvEDkSArWEdyBl2X5EHvYKU.jpg", filmes: ["Homem de Ferro", "Homem de Ferro 2", "Vingadores", "Homem de Ferro 3", "Vingadores: Era de Ultron", "Capitão América: Guerra Civil", "Vingadores: Ultimato"], sinopse: "Tony Stark, gênio inventor que usa uma armadura tecnológica para proteger o mundo." },
    { id: "wonder-woman", nome: "Mulher-Maravilha", universo: "DC", img: "https://image.tmdb.org/t/p/w300/imekS7f1OuHyUP2LAiTEM0zBzUz.jpg", filmes: ["Mulher-Maravilha", "Batman v Superman", "Liga da Justiça", "Mulher-Maravilha 1984", "Liga da Justiça de Zack Snyder"], sinopse: "Diana Prince, princesa amazona com poderes divinos que luta pela justiça." },
    { id: "thor", nome: "Thor", universo: "Marvel", img: "https://image.tmdb.org/t/p/w300/prSfAi1xGrhLQNxVSUFh61xQ4Qy.jpg", filmes: ["Thor", "Vingadores", "Thor: O Mundo Sombrio", "Vingadores: Era de Ultron", "Thor: Ragnarok", "Vingadores: Guerra Infinita", "Vingadores: Ultimato", "Thor: Amor e Trovão"], sinopse: "Deus do Trovão de Asgard, protetor dos Nove Reinos." },
    { id: "superman", nome: "Superman", universo: "DC", img: "https://image.tmdb.org/t/p/w300/dXBl8K3qK3Y3K3Y3K3Y3K3Y3K3Y.jpg", filmes: ["Superman (1978)", "Superman II", "Superman Returns", "O Homem de Aço", "Batman v Superman", "Liga da Justiça"], sinopse: "Clark Kent, alienígena de Krypton com superpoderes que protege a Terra." },
    { id: "captain-america", nome: "Capitão América", universo: "Marvel", img: "https://image.tmdb.org/t/p/w300/vSNxAJTlD0r02V9sPYpOjqDZXUK.jpg", filmes: ["Capitão América: O Primeiro Vingador", "Vingadores", "Capitão América: O Soldado Invernal", "Vingadores: Era de Ultron", "Capitão América: Guerra Civil", "Vingadores: Guerra Infinita", "Vingadores: Ultimato"], sinopse: "Steve Rogers, soldado aprimorado que representa os ideais americanos." },
    { id: "joker", nome: "Coringa", universo: "DC", img: "https://image.tmdb.org/t/p/w300/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg", filmes: ["Batman (1989)", "O Cavaleiro das Trevas", "Esquadrão Suicida", "Coringa", "Coringa: Delírio a Dois"], sinopse: "O maior vilão de Gotham, agente do caos e nêmesis do Batman." },
    { id: "black-widow", nome: "Viúva Negra", universo: "Marvel", img: "https://image.tmdb.org/t/p/w300/rT6jJb1nK3Y3K3Y3K3Y3K3Y3K3Y.jpg", filmes: ["Homem de Ferro 2", "Vingadores", "Capitão América: O Soldado Invernal", "Vingadores: Era de Ultron", "Capitão América: Guerra Civil", "Vingadores: Guerra Infinita", "Vingadores: Ultimato", "Viúva Negra"], sinopse: "Natasha Romanoff, espiã e assassina treinada que se tornou Vingadora." },
    { id: "flash", nome: "Flash", universo: "DC", img: "https://image.tmdb.org/t/p/w300/lJA2RCMfsWoskqlQhXPSLFQGXEJ.jpg", filmes: ["Batman v Superman", "Liga da Justiça", "Liga da Justiça de Zack Snyder", "The Flash"], sinopse: "Barry Allen, o homem mais rápido do mundo." },
    { id: "hulk", nome: "Hulk", universo: "Marvel", img: "https://image.tmdb.org/t/p/w300/gB9Pn68X8Ci6c0G0K3Y3K3Y3K3Y.jpg", filmes: ["O Incrível Hulk", "Vingadores", "Vingadores: Era de Ultron", "Thor: Ragnarok", "Vingadores: Guerra Infinita", "Vingadores: Ultimato", "She-Hulk"], sinopse: "Bruce Banner, cientista que se transforma em um monstro verde quando irritado." },
    { id: "aquaman", nome: "Aquaman", universo: "DC", img: "https://image.tmdb.org/t/p/w300/5Kg76ldv7VxeX9YlcQXiowHgdX6.jpg", filmes: ["Batman v Superman", "Liga da Justiça", "Aquaman", "Liga da Justiça de Zack Snyder", "Aquaman 2"], sinopse: "Arthur Curry, rei de Atlântida e protetor dos oceanos." },
    { id: "wolverine", nome: "Wolverine", universo: "Marvel", img: "https://image.tmdb.org/t/p/w300/k3Y3K3Y3K3Y3K3Y3K3Y3K3Y3K3Y.jpg", filmes: ["X-Men", "X-Men 2", "X-Men: O Confronto Final", "X-Men Origens: Wolverine", "Wolverine: Imortal", "Logan", "Deadpool & Wolverine"], sinopse: "Logan, mutante com garras de adamantium e fator de cura." },
    { id: "harley-quinn", nome: "Arlequina", universo: "DC", img: "https://image.tmdb.org/t/p/w300/k3Y3K3Y3K3Y3K3Y3K3Y3K3Y3K3Y.jpg", filmes: ["Esquadrão Suicida", "Aves de Rapina", "O Esquadrão Suicida"], sinopse: "Harleen Quinzel, psiquiatra que se tornou parceira do Coringa." },
    { id: "deadpool", nome: "Deadpool", universo: "Marvel", img: "https://image.tmdb.org/t/p/w300/fSRb7vyIP8rQpL0I47P3qUsEKX3.jpg", filmes: ["Deadpool", "Deadpool 2", "Deadpool & Wolverine"], sinopse: "Wade Wilson, mercenário com fator de cura e humor ácido." },
    { id: "catwoman", nome: "Mulher-Gato", universo: "DC", img: "https://image.tmdb.org/t/p/w300/k3Y3K3Y3K3Y3K3Y3K3Y3K3Y3K3Y.jpg", filmes: ["Batman: O Retorno", "Mulher-Gato", "O Cavaleiro das Trevas Ressurge", "The Batman"], sinopse: "Selina Kyle, ladra habilidosa e interesse romântico do Batman." }
  ];

  function el(t, p, txt) { const e = document.createElement(t); if (txt) e.textContent = txt; if (p) p.append(e); return e; }
  function getFavs() { try { return JSON.parse(localStorage.getItem("mv-chars") || "[]"); } catch { return []; } }
  function setFavs(arr) { localStorage.setItem("mv-chars", JSON.stringify(arr)); }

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

  function render(q = "", filtro = "Todos") {
    const grid = document.getElementById("gk-grid");
    if (!grid) return;
    grid.innerHTML = "";
    const favs = getFavs();
    let lista = PERSONAGENS;
    if (filtro !== "Todos") lista = lista.filter(p => p.universo === filtro);
    if (q) lista = lista.filter(p => p.nome.toLowerCase().includes(q.toLowerCase()));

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

  function abrirDetalhe(p) {
    const ov = document.createElement("div"); ov.className = "overlay";
    const filmes = (p.filmes || []).map(f => "<li>" + f + "</li>").join("");
    ov.innerHTML = '<div class="popup gk-popup"><button class="close-btn">×</button><div class="gk-det-img" style="background-image:url(' + p.img + ')"></div><h2>' + p.nome + '</h2><span class="gk-uni">' + p.universo + '</span><p class="gk-sinopse">' + p.sinopse + '</p>' + (filmes ? '<h4 style="margin:.8rem 0 .3rem;font-size:.9rem;color:#9a7dff">Aparições</h4><ul class="gk-filmes">' + filmes + '</ul>' : '') + '<button class="gk-fav-btn" id="gk-fav-det">' + (getFavs().includes(p.id) ? "♥ Favoritado" : "♡ Favoritar") + '</button></div>';
    document.body.append(ov);
    ov.querySelector(".close-btn").onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    ov.querySelector("#gk-fav-det").onclick = function() { toggleFav(p.id, this); this.textContent = getFavs().includes(p.id) ? "♥ Favoritado" : "♡ Favoritar"; };
  }

  window.addEventListener("hashchange", () => { if (location.hash === "#geekverse") montar(); });
  if (location.hash === "#geekverse") setTimeout(montar, 100);
  window.getCharFavs = () => getFavs().map(id => PERSONAGENS.find(p => p.id === id)).filter(Boolean);
})();
