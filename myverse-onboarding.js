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

  function getSessao() {
    try {
      if (typeof get === "function") return get("mv-sessao", null);
      const raw = localStorage.getItem("mv-sessao");
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function mostrar() {
    if (document.getElementById("onb-overlay")) return;
    const ov = document.createElement("div");
    ov.id = "onb-overlay";
    ov.className = "overlay onb-overlay";
    ov.style.cssText = "position:fixed;inset:0;background:#000a;z-index:99999;display:flex;align-items:center;justify-content:center";
    ov.innerHTML = `<div class="onb-box" style="background:#181624;border:1px solid #9a7dff;border-radius:20px;padding:1.5rem;max-width:420px;width:90%;text-align:center">
      <h2 style="margin:0 0 .3rem;color:#eeebfa">O que você gosta?</h2>
      <p style="color:#a7a2bf;font-size:.9rem;margin:0 0 1rem">Selecione seus interesses</p>
      <div id="onb-grid" style="display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin:1rem 0"></div>
      <div style="display:flex;gap:.5rem;justify-content:center">
        <button id="onb-skip" style="background:transparent;border:1px solid #9a7dff40;color:#a7a2bf;border-radius:99px;padding:.5rem 1rem;cursor:pointer">Pular</button>
        <button id="onb-ok" style="background:#9a7dff;border:none;color:#0c0a17;border-radius:99px;padding:.5rem 1.2rem;font-weight:600;cursor:pointer">Continuar</button>
      </div>
    </div>`;
    document.body.append(ov);

    const grid = ov.querySelector("#onb-grid");
    const selecionados = new Set();

    INTERESSES.forEach(i => {
      const chip = document.createElement("button");
      chip.textContent = i.icon + " " + i.nome;
      chip.style.cssText = "background:#2c2370;border:1px solid #9a7dff30;color:#eeebfa;border-radius:99px;padding:.4rem .8rem;font-size:.85rem;cursor:pointer";
      chip.onclick = () => {
        if (selecionados.has(i.id)) { selecionados.delete(i.id); chip.style.background = "#2c2370"; chip.style.color = "#eeebfa"; }
        else { selecionados.add(i.id); chip.style.background = "#9a7dff"; chip.style.color = "#0c0a17"; }
      };
      grid.append(chip);
    });

    ov.querySelector("#onb-skip").onclick = () => { localStorage.setItem("mv-onboarding", "done"); ov.remove(); };
    ov.querySelector("#onb-ok").onclick = () => {
      localStorage.setItem("mv-interesses", JSON.stringify([...selecionados]));
      localStorage.setItem("mv-onboarding", "done");
      ov.remove();
      if (window.atualizarConstelacoes) window.atualizarConstelacoes();
    };
  }

  function verificar() {
    const sess = getSessao();
    const interesses = localStorage.getItem("mv-interesses");
    const fez = localStorage.getItem("mv-onboarding");
    console.log("Onboarding check:", { sess: !!sess, interesses, fez });
    if (sess && fez !== "done") {
      setTimeout(mostrar, 1000);
    }
  }

  // Múltiplas tentativas
  setTimeout(verificar, 500);
  setTimeout(verificar, 1500);
  setTimeout(verificar, 3000);
  window.addEventListener("hashchange", () => setTimeout(verificar, 300));
  window.mostrarOnboarding = mostrar;
  window.forcarOnboarding = () => { localStorage.removeItem("mv-onboarding"); mostrar(); };
})();
