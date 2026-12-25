// MYVERSE — Constelação na Home
(function () {
  const URL_SB = "https://lzrdggdrvtslkfguxycj.supabase.co";
  const CHAVE = "sb_publishable_dhRi9j2D-uKwzfoxoH2hXg_9IcXxwV0";

  function sessao() {
    if (typeof get === "function") return get("mv-sessao", null);
    try { return JSON.parse(localStorage.getItem("mv-sessao") || "null"); } catch { return null; }
  }

  async function pedir(path, opts = {}) {
    const s = sessao();
    const token = s?.t || s?.access_token || CHAVE;
    const r = await fetch(URL_SB + path, {
      ...opts,
      headers: { apikey: CHAVE, Authorization: "Bearer " + token, "Content-Type": "application/json", ...(opts.headers || {}) },
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const txt = await r.text();
    return txt ? JSON.parse(txt) : null;
  }

  function el(tag, pai, texto) {
    const e = document.createElement(tag);
    if (texto) e.textContent = texto;
    if (pai) pai.append(e);
    return e;
  }

  async function montarConstelacao() {
    const home = document.getElementById("home");
    if (!home || home.dataset.const) return;
    const s = sessao();
    if (!s) return;
    home.dataset.const = "1";

    const sec = document.createElement("section");
    sec.className = "constellation";
    sec.innerHTML = `<h2>Constelações</h2><p class="sub">Toque em uma estrela para ver os gostos</p><div class="mini-space" id="mini-space"><svg class="lines" id="lines"></svg></div>`;
    const feed = document.getElementById("social-feed");
    if (feed) feed.before(sec);
    else home.prepend(sec);

    try {
      const dados = await pedir("/rest/v1/rpc/constelacao", { method: "POST", body: "{}" }) || [];
      const space = document.getElementById("mini-space");
      const svg = document.getElementById("lines");
      // Você no centro
      criarEstrela(space, svg, { usuario: "Você", x: 50, y: 50, me: true, afinidade: 1 });
      // Outros ao redor
      const posicoes = [[22,28],[78,25],[28,75],[74,72],[50,16],[35,40],[65,60],[20,55],[80,45]];
      dados.slice(0, 8).forEach((u, i) => {
        const [x, y] = posicoes[i] || [30 + i * 8, 40];
        criarEstrela(space, svg, { ...u, x, y });
        desenharLinha(svg, 50, 50, x, y, 0.2 + (u.afinidade || 0) * 0.5);
      });
    } catch (e) {
      document.getElementById("mini-space").innerHTML = '<p class="sb-vazio">Não foi possível carregar a constelação.</p>';
    }
  }

  function criarEstrela(pai, svg, u) {
    const star = el("div", pai);
    star.className = "star" + (u.me ? " me" : "");
    star.style.left = u.x + "%";
    star.style.top = u.y + "%";
    const cor = u.me ? "#c5b3ff" : "#9a7dff";
    const tamanho = u.me ? 58 : 48;
    star.innerHTML = `<div class="avatar" style="width:${tamanho}px;height:${tamanho}px;border-color:${cor};box-shadow:0 0 12px ${cor}">${u.me ? "" : (u.usuario || "?")[0].toUpperCase()}</div><span class="star-label">${u.usuario || "?"}</span>`;
    if (!u.me) star.onclick = () => abrirPopup(u);
  }

  function desenharLinha(svg, x1, y1, x2, y2, op) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x1 + "%"); line.setAttribute("y1", y1 + "%");
    line.setAttribute("x2", x2 + "%"); line.setAttribute("y2", y2 + "%");
    line.setAttribute("stroke", "#9a7dff"); line.setAttribute("stroke-opacity", op);
    line.setAttribute("stroke-width", "1");
    svg.append(line);
  }

  async function abrirPopup(u) {
    let dlg = document.getElementById("popup-const");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "popup-const";
      dlg.innerHTML = `<div class="sb-box" style="max-width:400px"><button type="button" class="sb-fechar">×</button><h3 id="pop-nome"></h3><p id="pop-afin" class="sb-sub"></p><div id="pop-ativ"></div></div>`;
      document.body.append(dlg);
      dlg.querySelector(".sb-fechar").onclick = () => dlg.close();
      dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    }
    dlg.querySelector("#pop-nome").textContent = "@" + u.usuario;
    dlg.querySelector("#pop-afin").textContent = u.em_comum ? `${u.em_comum} interesses em comum` : "Descubra o universo";
    const box = dlg.querySelector("#pop-ativ");
    box.innerHTML = '<p class="sb-vazio">Carregando…</p>';
    dlg.showModal();
    try {
      const ativ = await pedir(`/rest/v1/curtidas?user_id=eq.${u.id}&select=tipo,item_titulo,item_img,detalhe&order=criado_em.desc&limit=5`);
      box.textContent = "";
      if (!ativ?.length) { box.innerHTML = '<p class="sb-vazio">Sem atividades ainda.</p>'; return; }
      ativ.forEach((a) => {
        const card = el("div", box); card.className = "sb-user";
        el("span", card, (a.tipo === "avaliacao" ? "avaliou" : a.tipo === "favorito" ? "favoritou" : "curtiu") + " " + a.item_titulo);
      });
    } catch { box.innerHTML = '<p class="sb-vazio">Erro ao carregar.</p>'; }
  }

  addEventListener("hashchange", () => { if (location.hash === "#home" || location.hash === "") montarConstelacao(); });
  if (location.hash === "#home" || location.hash === "") montarConstelacao();
})();
