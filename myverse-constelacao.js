// MYVERSE — Constelação completa
(function () {
  const URL_SB = "https://lzrdggdrvtslkfguxycj.supabase.co";
  const CHAVE = "sb_publishable_dhRi9j2D-uKwzfoxoH2hXg_9IcXxwV0";

  function sessao() {
    if (typeof get === "function") return get("mv-sessao", null);
    try { return JSON.parse(localStorage.getItem("mv-sessao") || "null"); } catch { return null; }
  }
  async function pedir(path, opts = {}) {
    const s = sessao();
    const token = s?.t || CHAVE;
    const r = await fetch(URL_SB + path, { ...opts, headers: { apikey: CHAVE, Authorization: "Bearer " + token, "Content-Type": "application/json" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  function el(tag, pai, txt) { const e = document.createElement(tag); if (txt) e.textContent = txt; if (pai) pai.append(e); return e; }

  async function montar() {
    const home = document.getElementById("home");
    if (!home || home.dataset.const2) return;
    const s = sessao(); if (!s) return;
    home.dataset.const2 = "1";

    const sec = document.createElement("section");
    sec.className = "constellation";
    sec.innerHTML = `<h2>Constelações</h2><p class="sub">Toque em uma estrela para ver os gostos</p><div class="mini-space" id="mini-space"><svg class="lines" id="lines"></svg></div>`;
    const feed = document.getElementById("social-feed");
    if (feed) feed.before(sec); else home.prepend(sec);

    try {
      const dados = await pedir("/rest/v1/rpc/constelacao", { method: "POST", body: "{}" }) || [];
      const space = document.getElementById("mini-space");
      const svg = document.getElementById("lines");
      criarEstrela(space, { usuario: "Você", x: 50, y: 50, me: true, afinidade: 1 });
      const pos = [[22,28],[78,25],[28,75],[74,72],[50,16],[35,42],[65,58],[18,52],[82,48]];
      dados.slice(0, 8).forEach((u, i) => {
        const [x, y] = pos[i] || [30 + i * 7, 45];
        criarEstrela(space, { ...u, x, y });
        linha(svg, 50, 50, x, y, 0.15 + (u.afinidade || 0) * 0.55);
      });
    } catch { document.getElementById("mini-space").innerHTML = '<p class="sb-vazio">Erro ao carregar.</p>'; }
  }

  function criarEstrela(pai, u) {
    const star = el("div", pai); star.className = "star" + (u.me ? " me" : "");
    star.style.left = u.x + "%"; star.style.top = u.y + "%";
    const cor = u.me ? "#c5b3ff" : "#9a7dff";
    const tam = u.me ? 58 : 44 + (u.afinidade || 0) * 10;
    const glow = 6 + (u.afinidade || 0) * 14;
    star.innerHTML = `<div class="glow" style="inset:-${glow}px;background:radial-gradient(circle,${cor}66,transparent 70%)"></div><div class="avatar" style="width:${tam}px;height:${tam}px;border-color:${cor};box-shadow:0 0 ${8+(u.afinidade||0)*12}px ${cor}">${u.me ? "" : (u.usuario||"?")[0].toUpperCase()}</div><span class="star-label">${u.usuario||"?"}</span>`;
    if (!u.me) star.onclick = () => popup(u);
  }

  function linha(svg, x1, y1, x2, y2, op) {
    const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
    l.setAttribute("x1", x1+"%"); l.setAttribute("y1", y1+"%"); l.setAttribute("x2", x2+"%"); l.setAttribute("y2", y2+"%");
    l.setAttribute("stroke", "#9a7dff"); l.setAttribute("stroke-opacity", op); l.setAttribute("stroke-width", "1");
    svg.append(l);
  }

  async function popup(u) {
    let ov = document.getElementById("ov-const");
    if (!ov) {
      ov = document.createElement("div"); ov.id = "ov-const"; ov.className = "overlay";
      ov.innerHTML = `<div class="popup"><button class="close-btn">×</button><div class="popup-header"><div class="avatar" id="pop-av"></div><div><h3 id="pop-nm"></h3><div class="affinity" id="pop-af"></div></div></div><h4>Constelação dela</h4><div class="mini-space" id="pop-mini" style="height:120px"></div><h4>Pontos de conexão</h4><div class="connections" id="pop-conn"></div><h4>Atividades</h4><div class="activities" id="pop-at"></div><button class="profile-btn" id="pop-btn">Ver perfil completo</button></div>`;
      document.body.append(ov);
      ov.querySelector(".close-btn").onclick = () => ov.classList.remove("open");
      ov.onclick = (e) => { if (e.target === ov) ov.classList.remove("open"); };
    }
    document.getElementById("pop-nm").textContent = "@" + u.usuario;
    document.getElementById("pop-af").textContent = u.em_comum ? u.em_comum + " em comum com você" : "Descubra o universo";
    document.getElementById("pop-av").textContent = (u.usuario||"?")[0].toUpperCase();
    document.getElementById("pop-conn").innerHTML = `<div class="conn-item">Interesses em comum: <strong>${u.em_comum||0}</strong></div><div class="conn-item">Afinidade: <strong>${Math.round((u.afinidade||0)*100)}%</strong></div>`;
    const mini = document.getElementById("pop-mini");
    mini.innerHTML = '<svg class="lines"></svg>';
    const at = document.getElementById("pop-at");
    at.innerHTML = '<p class="sb-vazio">Carregando…</p>';
    ov.classList.add("open");
    try {
      // Mini constelação: quem essa pessoa segue
      const segue = await pedir(`/rest/v1/seguidores?seguidor_id=eq.${u.id}&select=seguido_id&limit=6`) || [];
      const svg = mini.querySelector("svg");
      criarMini(mini, svg, { usuario: u.usuario, x: 50, y: 50, me: true });
      if (segue.length) {
        const ids = segue.map(x => x.seguido_id).join(",");
        const perfis = await pedir(`/rest/v1/perfis?id=in.(${ids})&select=usuario`) || [];
        const pos = [[25,30],[75,28],[30,72],[70,70],[50,18]];
        perfis.slice(0,5).forEach((p, i) => {
          const [x, y] = pos[i] || [40, 50];
          criarMini(mini, svg, { usuario: p.usuario, x, y });
          linha(svg, 50, 50, x, y, 0.4);
        });
      }
      // Atividades com nota e texto
      const ativ = await pedir(`/rest/v1/curtidas?user_id=eq.${u.id}&select=tipo,item_titulo,item_img,detalhe&order=criado_em.desc&limit=10`) || [];
      at.textContent = "";
      if (!ativ.length) { at.innerHTML = '<p class="sb-vazio">Sem atividades.</p>'; return; }
      ativ.forEach(a => {
        const c = el("div", at); c.className = "activity";
        if (a.item_img) { const img = el("div", c); img.className = "cover"; img.style.backgroundImage = `url(${a.item_img})`; }
        const info = el("div", c); info.className = "info";
        const acao = a.tipo==="avaliacao"?"avaliou":a.tipo==="favorito"?"favoritou":a.tipo==="assistido"?"assistiu":"curtiu";
        el("div", info, acao).className = "who";
        el("div", info, a.item_titulo).className = "title";
        if (a.detalhe) {
          const m = String(a.detalhe).match(/^(\d)★/);
          if (m) el("div", info, "★".repeat(+m[1]) + "☆".repeat(5-+m[1])).className = "who";
          const txt = String(a.detalhe).replace(/^\d★\s*—?\s*/, "");
          if (txt) el("div", info, txt).className = "synopsis";
        }
      });
    } catch { at.innerHTML = '<p class="sb-vazio">Erro ao carregar.</p>'; }
    document.getElementById("pop-btn").onclick = () => { ov.classList.remove("open"); location.hash = "#profile"; };
  }

  function criarMini(pai, svg, u) {
    const s = el("div", pai); s.className = "star"; s.style.left = u.x+"%"; s.style.top = u.y+"%";
    const tam = u.me ? 36 : 24;
    s.innerHTML = `<div class="avatar" style="width:${tam}px;height:${tam}px;font-size:.6rem">${(u.usuario||"?")[0].toUpperCase()}</div>`;
  }

  function tentar() {
    if (location.hash === "#home" || !location.hash) {
      if (document.getElementById("home")) montar();
      else setTimeout(tentar, 100);
    }
  }
  addEventListener("hashchange", tentar);
  addEventListener("DOMContentLoaded", tentar);
  setTimeout(tentar, 50);
})();
