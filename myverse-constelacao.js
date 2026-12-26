// MYVERSE — Constelações de Conexões e Interesses
(function () {
  const INTERESSES = {
    cinema: { nome: "Cinema", subs: ["Ficção científica", "Terror", "Ação", "Drama", "Fantasia", "Suspense"] },
    musica: { nome: "Música", subs: ["Rock", "Pop", "Metal", "Eletrônica", "Hip-Hop", "Indie"] },
    games: { nome: "Games", subs: ["RPG", "FPS", "Estratégia", "Aventura", "Indie", "Simulação"] },
    geek: { nome: "Cultura geek", subs: ["Marvel", "DC", "Anime", "Quadrinhos", "Sci-Fi", "Fantasia"] },
    livros: { nome: "Literatura", subs: ["Fantasia", "Suspense", "Ficção científica", "Romance", "Terror", "Biografia"] }
  };

  function el(t, p, txt) { const e = document.createElement(t); if (txt) e.textContent = txt; if (p) p.append(e); return e; }

  function montar() {
    const home = document.getElementById("home");
    if (!home || home.dataset.constInter) return;
    home.dataset.constInter = "1";

    // Seção de interesses
    const sec = document.createElement("section");
    sec.className = "const-interesses";
    sec.innerHTML = `<h2>Explore outras constelações</h2><p class="sub">Descubra pessoas e conteúdos por interesse</p><div class="int-grid" id="int-grid"></div>`;
    
    const constSec = document.querySelector(".constellation");
    if (constSec) constSec.after(sec); else home.append(sec);

    const grid = document.getElementById("int-grid");
    const meus = JSON.parse(localStorage.getItem("mv-interesses") || "[]");
    const ordem = [...Object.entries(INTERESSES)].sort((a, b) => {
      const aSel = meus.includes(a[0]) ? 0 : 1;
      const bSel = meus.includes(b[0]) ? 0 : 1;
      return aSel - bSel;
    });
    ordem.forEach(([k, v]) => {
      const card = el("div", grid); card.className = "int-card" + (meus.includes(k) ? " selecionado" : "");
      el("h3", card, v.nome);
      const subs = el("div", card); subs.className = "int-subs";
      v.subs.slice(0, 4).forEach(s => {
        const chip = el("span", subs, s); chip.className = "int-chip";
        chip.onclick = () => abrirInteresse(k, s);
      });
      card.onclick = (e) => { if (!e.target.classList.contains("int-chip")) abrirInteresse(k); };
    });
  }

  function abrirInteresse(cat, sub) {
    const ov = document.createElement("div"); ov.className = "overlay"; ov.id = "ov-int";
    ov.innerHTML = `<div class="popup int-popup">
      <button class="close-btn">×</button>
      <h3>${INTERESSES[cat]?.nome || cat}${sub ? " — " + sub : ""}</h3>
      <p class="sub">Pessoas e conteúdos relacionados</p>
      <div class="int-pessoas" id="int-pessoas"><p class="sb-vazio">Carregando...</p></div>
      <h4>Atividades recentes</h4>
      <div class="int-ativ" id="int-ativ"></div>
    </div>`;
    document.body.append(ov);
    ov.querySelector(".close-btn").onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    carregarInteresse(cat, sub);
  }

  async function carregarInteresse(cat, sub) {
    const box = document.getElementById("int-pessoas");
    const ativ = document.getElementById("int-ativ");
    const tema = sub || INTERESSES[cat]?.nome || cat;
    box.innerHTML = '<p class="sb-vazio">Buscando pessoas que gostam de ' + tema + '...</p>';
    
    try {
      const URL_SB = "https://lzrdggdrvtslkfguxycj.supabase.co";
      const CHAVE = "sb_publishable_dhRi9j2D-uKwzfoxoH2hXg_9IcXxwV0";
      const r = await fetch(URL_SB + "/rest/v1/perfis?select=id,usuario,vitrine&limit=20", {
        headers: { apikey: CHAVE, Authorization: "Bearer " + CHAVE }
      });
      const perfis = await r.json();
      
      // Filtra por interesse (busca no vitrine ou mostra todos por enquanto)
      const filtrados = perfis.filter(p => p.usuario).slice(0, 6);
      
      box.innerHTML = "";
      if (!filtrados.length) { box.innerHTML = '<p class="sb-vazio">Ninguém encontrado ainda.</p>'; return; }
      
      filtrados.forEach(p => {
        const card = document.createElement("div");
        card.className = "int-pessoa";
        card.innerHTML = '<span class="int-av">' + (p.usuario[0] || "?").toUpperCase() + '</span><span>@' + p.usuario + '</span>';
        card.onclick = () => { location.href = "perfil.html?u=" + p.usuario; };
        box.append(card);
      });
      
      ativ.innerHTML = '<p class="sb-vazio">Atividades de ' + tema + ' aparecerão conforme as pessoas interagirem.</p>';
    } catch (e) {
      box.innerHTML = '<p class="sb-vazio">Erro ao buscar. Tente novamente.</p>';
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar);
  else setTimeout(montar, 100);
  window.addEventListener("hashchange", () => { if (!document.getElementById("home")?.hidden) setTimeout(montar, 50); });
  window.atualizarConstelacoes = () => { const h = document.getElementById("home"); if (h) { delete h.dataset.constInter; document.querySelector(".const-interesses")?.remove(); montar(); } };
})();
