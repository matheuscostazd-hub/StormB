// MYVERSE — Onboarding de interesses
(function () {
  const INTERESSES = [
    { id: "cinema", nome: "Cinema", icon: "🎬" },
    { id: "series", nome: "Séries", icon: "📺" },
    { id: "musica", nome: "Música", icon: "🎵" },
    { id: "games", nome: "Games", icon: "🎮" },
    { id: "marvel", nome: "Marvel", icon: "🦸" },
    { id: "dc", nome: "DC", icon: "🦇" },
    { id: "anime", nome: "Anime", icon: "⛩️" },
    { id: "livros", nome: "Livros", icon: "📚" },
    { id: "scifi", nome: "Ficção científica", icon: "🚀" },
    { id: "terror", nome: "Terror", icon: "👻" },
    { id: "fantasia", nome: "Fantasia", icon: "🧙" },
    { id: "rock", nome: "Rock", icon: "🎸" }
  ];

  function el(t, p, txt) { const e = document.createElement(t); if (txt) e.textContent = txt; if (p) p.append(e); return e; }

  function jaFez() {
    return localStorage.getItem("mv-onboarding") === "done";
  }

  function mostrar() {
    const sess = typeof get === "function" ? get("mv-sessao", null) : null;
    if (!sess) return;

    const ov = document.createElement("div");
    ov.className = "overlay onb-overlay";
    ov.innerHTML = `<div class="onb-box">
      <h2>O que você gosta?</h2>
      <p class="sub">Selecione seus interesses para personalizar sua experiência</p>
      <div class="onb-grid" id="onb-grid"></div>
      <div class="onb-btns">
        <button class="onb-skip">Pular</button>
        <button class="onb-ok">Continuar</button>
      </div>
    </div>`;
    document.body.append(ov);

    const grid = ov.querySelector("#onb-grid");
    const selecionados = new Set();

    INTERESSES.forEach(i => {
      const chip = el("button", grid, i.icon + " " + i.nome);
      chip.className = "onb-chip";
      chip.onclick = () => {
        if (selecionados.has(i.id)) { selecionados.delete(i.id); chip.classList.remove("on"); }
        else { selecionados.add(i.id); chip.classList.add("on"); }
      };
    });

    ov.querySelector(".onb-skip").onclick = () => { localStorage.setItem("mv-onboarding", "done"); ov.remove(); };
    ov.querySelector(".onb-ok").onclick = () => {
      localStorage.setItem("mv-interesses", JSON.stringify([...selecionados]));
      localStorage.setItem("mv-onboarding", "done");
      ov.remove();
      // Recarrega constelações com os interesses
      if (window.atualizarConstelacoes) window.atualizarConstelacoes();
    };
  }

  // Mostra após login se ainda não fez
  function verificar() {
    const sess = typeof get === "function" ? get("mv-sessao", null) : null;
    const interesses = localStorage.getItem("mv-interesses");
    if (sess && (!interesses || interesses === "[]")) setTimeout(mostrar, 800);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", verificar);
  else setTimeout(verificar, 200);

  window.mostrarOnboarding = mostrar;
})();
