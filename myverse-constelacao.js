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
    if (!home) return;
    if (home.dataset.const2 && document.querySelector(".constellation")) return;
    const s = sessao(); if (!s) return;
    home.dataset.const2 = "1";

    const sec = document.createElement("section");
    sec.className = "constellation";
    sec.innerHTML = `<canvas id="uni-canvas" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1"></canvas><h2>Constelações</h2><p class="sub">Toque em uma estrela para ver os gostos</p><div class="mini-space" id="mini-space"><svg class="lines" id="lines"></svg></div>`;
    sec.style.cursor = "pointer";
    sec.onclick = (e) => { if (e.target.closest(".star")) return; expandir(); };
    const feed = document.getElementById("social-feed");
    const hello = home.querySelector(".hello");
    if (hello) hello.after(sec);
    else if (feed) feed.before(sec);
    else home.prepend(sec);
    // Recomendações
    const recSec = document.createElement("section");
    recSec.className = "recomendar";
    recSec.innerHTML = `<h2>Descobrir universos</h2><p class="sub">Pessoas que você pode gostar</p><div id="rec-users" class="rec-grid"></div>`;
    sec.after(recSec);
    carregarRecomendacoes();
    sec.style.display = "block";
    sec.style.minHeight = "220px";
    setTimeout(iniciarParticulas, 50);

    try {
      const dados = await pedir("/rest/v1/rpc/constelacao", { method: "POST", body: "{}" }) || [];
      const space = document.getElementById("mini-space");
      const svg = document.getElementById("lines");
      let minhaFoto = "";
      if (typeof get === "function") minhaFoto = get("mv-foto", "");
      if (!minhaFoto) {
        try { const me = await pedir("/rest/v1/perfis?id=eq." + (s.uid||s.user.id) + "&select=foto"); if (me && me[0]) minhaFoto = me[0].foto || ""; } catch {}
      }
      criarEstrela(space, { usuario: "Você", x: 50, y: 50, me: true, afinidade: 1, foto: minhaFoto });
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
    star.style.animationDelay = (Math.random() * 2) + "s";
    const cor = u.me ? "#c5b3ff" : "#9a7dff";
    const tam = u.me ? 58 : 44 + (u.afinidade || 0) * 10;
    const glow = 8 + (u.afinidade || 0) * 16;
    const foto = u.foto || (u.me ? "" : `https://ui-avatars.com/api/?name=${encodeURIComponent(u.usuario||"?")}&background=2c2370&color=c5b3ff&size=96`);
    star.innerHTML = `<div class="glow" style="inset:-${glow}px;background:radial-gradient(circle,${cor}88,transparent 65%)"></div><div class="avatar" style="width:${tam}px;height:${tam}px;border-color:${cor};box-shadow:0 0 ${10+(u.afinidade||0)*14}px ${cor};background-image:url('${foto}')">${u.me ? "★" : ""}</div><span class="star-label">${u.usuario||"?"}</span>`;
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
      ov.innerHTML = `<div class="popup"><button class="close-btn">×</button>
        <div class="popup-header"><div class="avatar" id="pop-av"></div><div><h3 id="pop-nm"></h3><div class="affinity" id="pop-af"></div></div></div>
        <h4>Constelação dela</h4><div class="mini-space" id="pop-mini" style="height:140px;cursor:pointer"></div><h4>Pontos de conexão</h4><div class="connections" id="pop-conn"></div>
        <h4>Gostos em comum</h4><div class="top5" id="pop-comum"></div>
        <h4>Recomendações do universo dela</h4><div class="top5" id="pop-recs"></div>
        <h4>Atividades recentes</h4><div class="activities" id="pop-at"></div>
        <div style="display:flex;gap:.5rem;margin-top:.5rem"><button class="profile-btn" id="pop-seguir">Seguir</button><button class="profile-btn" id="pop-btn">Ver perfil</button></div></div>`;
      document.body.append(ov);
      ov.querySelector(".close-btn").onclick = () => ov.classList.remove("open");
      ov.onclick = (e) => { if (e.target === ov) ov.classList.remove("open"); };
    }
    document.getElementById("pop-nm").textContent = "@" + u.usuario;
    document.getElementById("pop-af").textContent = "O que conecta seus universos";
    document.getElementById("pop-av").textContent = (u.usuario||"?")[0].toUpperCase();
    document.getElementById("pop-conn").innerHTML = `<div class="conn-item">Vocês compartilham <strong>${u.em_comum||0}</strong> interesses.</div><div class="conn-item">Afinidade: <strong>${Math.round((u.afinidade||0)*100)}%</strong></div>`;
    document.getElementById("pop-comum").innerHTML = '<p class="sb-vazio">Carregando…</p>';
    document.getElementById("pop-recs").innerHTML = "";
    document.getElementById("pop-at").innerHTML = '<p class="sb-vazio">Carregando…</p>';
    ov.classList.add("open");
    // Botão seguir
    const s = sessao();
    const meuId = s?.uid || s?.user?.id;
    const seguirBtn = document.getElementById("pop-seguir");
    if (seguirBtn && u.id && meuId) {
      let isSeguindo = false;
      pedir(`/rest/v1/seguidores?seguidor_id=eq.${meuId}&seguido_id=eq.${u.id}&select=id`).then(r => {
        isSeguindo = r && r.length > 0;
        seguirBtn.textContent = isSeguindo ? "Deixar de seguir" : "Seguir";
      }).catch(() => {});
      seguirBtn.onclick = async () => {
        seguirBtn.disabled = true;
        seguirBtn.textContent = "...";
        try {
          if (isSeguindo) {
            await pedir(`/rest/v1/seguidores?seguidor_id=eq.${meuId}&seguido_id=eq.${u.id}`, { method: "DELETE" });
            isSeguindo = false;
            seguirBtn.textContent = "Seguir";
          } else {
            await pedir("/rest/v1/seguidores", { method: "POST", body: JSON.stringify({ seguidor_id: meuId, seguido_id: u.id }) });
            const meuUser = s?.email?.split("@")[0] || "alguém";
            await pedir("/rest/v1/notificacoes", { method: "POST", body: JSON.stringify({ user_id: u.id, de_usuario: meuUser, acao: "começou a te seguir" }) }).catch(()=>{});
            isSeguindo = true;
            seguirBtn.textContent = "Deixar de seguir";
          }
        } catch (e) { console.error(e); seguirBtn.textContent = isSeguindo ? "Deixar de seguir" : "Seguir"; }
        seguirBtn.disabled = false;
        if (window.atualizarConstelacao) setTimeout(window.atualizarConstelacao, 500);
      };
    }
    try {
      // Constelação dela (quem ela segue)
      const mini = document.getElementById("pop-mini");
      mini.innerHTML = '<canvas class="mini-stars" style="position:absolute;inset:0;width:100%;height:100%"></canvas><svg class="lines"></svg>';
      mini.style.position = "relative";
      mini.style.overflow = "hidden";
      const canvas = mini.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = mini.offsetWidth || 300;
      canvas.height = mini.offsetHeight || 140;
      const pts = Array.from({length: 40}, () => ({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        r: Math.random() * 1 + 0.3, s: Math.random() * 0.2 + 0.05, a: Math.random() * 0.4 + 0.2
      }));
      function animMini() {
        if (!ov.classList.contains("open")) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pts.forEach(p => {
          p.y -= p.s; if (p.y < 0) { p.y = canvas.height; p.x = Math.random() * canvas.width; }
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28);
          ctx.fillStyle = `rgba(197,179,255,${p.a})`; ctx.fill();
        });
        requestAnimationFrame(animMini);
      }
      animMini();
      const svg = mini.querySelector("svg");
      criarMini(mini, svg, { usuario: u.usuario, x: 50, y: 50, me: true, id: u.id });
      // Quem ela segue + quem a segue
      const [segue, seguido] = await Promise.all([
        pedir(`/rest/v1/seguidores?seguidor_id=eq.${u.id}&select=seguido_id&limit=6`).catch(() => []),
        pedir(`/rest/v1/seguidores?seguido_id=eq.${u.id}&select=seguidor_id&limit=6`).catch(() => [])
      ]);
      const ids = [...new Set([
        ...(segue || []).map(x => x.seguido_id),
        ...(seguido || []).map(x => x.seguidor_id)
      ])].filter(Boolean).slice(0, 8);
      if (ids.length) {
        const perfis = await pedir(`/rest/v1/perfis?id=in.(${ids.join(",")})&select=id,usuario,foto`) || [];
        const pos = [[22,28],[78,25],[28,75],[74,72],[50,16],[35,40],[65,60],[20,55]];
        perfis.slice(0,7).forEach((p, i) => {
          const [x, y] = pos[i] || [40, 50];
          criarMini(mini, svg, { usuario: p.usuario, x, y, id: p.id, foto: p.foto });
          linha(svg, 50, 50, x, y, 0.35);
        });
      }
      const s = sessao();
      const meuId = s?.uid || s?.user?.id;
      // Meus filmes
      const meus = await pedir(`/rest/v1/curtidas?user_id=eq.${meuId}&select=item_url,item_titulo,item_img`) || [];
      const meusUrls = new Set(meus.map(x => x.item_url));
      // Filmes dela
      const delas = await pedir(`/rest/v1/curtidas?user_id=eq.${u.id}&select=tipo,item_url,item_titulo,item_img,detalhe&order=criado_em.desc&limit=20`) || [];
      // Gostos em comum
      const comum = delas.filter(d => meusUrls.has(d.item_url));
      const comumBox = document.getElementById("pop-comum");
      comumBox.textContent = "";
      if (!comum.length) comumBox.innerHTML = '<p class="sb-vazio">Nenhum em comum ainda.</p>';
      else comum.slice(0,6).forEach(c => {
        const item = el("div", comumBox); item.className = "top-item shared"; item.dataset.url = c.item_url || "";
        if (c.item_img) { const ph = el("div", item); ph.className = "ph"; ph.style.backgroundImage = `url(${c.item_img})`; }
        el("p", item, c.item_titulo); item.onclick = () => abrirDetalhe(c); item.onclick = () => abrirDetalhe(c);
      });
      // Recomendações (ela tem, você não)
      const recs = delas.filter(d => !meusUrls.has(d.item_url));
      const recsBox = document.getElementById("pop-recs");
      recsBox.textContent = "";
      if (!recs.length) recsBox.innerHTML = '<p class="sb-vazio">Nenhuma nova por enquanto.</p>';
      else recs.slice(0,6).forEach(c => {
        const item = el("div", recsBox); item.className = "top-item"; item.dataset.url = c.item_url || "";
        if (c.item_img) { const ph = el("div", item); ph.className = "ph"; ph.style.backgroundImage = `url(${c.item_img})`; }
        el("p", item, c.item_titulo);
      });
      // Atividades
      const at = document.getElementById("pop-at");
      at.textContent = "";
      if (!delas.length) { at.innerHTML = '<p class="sb-vazio">Sem atividades.</p>'; return; }
      delas.slice(0,8).forEach(a => {
        const c = el("div", at); c.className = "activity"; c.dataset.url = a.item_url || "";
        if (a.item_img) { const img = el("div", c); img.className = "cover"; img.style.backgroundImage = `url(${a.item_img})`; }
        const info = el("div", c); info.className = "info";
        const acao = a.tipo==="avaliacao"?"avaliou":a.tipo==="favorito"?"favoritou":a.tipo==="assistido"?"assistiu":"curtiu";
        el("div", info, "@"+u.usuario+" "+acao).className = "who";
        el("div", info, a.item_titulo).className = "title";
        if (a.detalhe) {
          const m = String(a.detalhe).match(/^(\d)★/);
          if (m) el("div", info, "★".repeat(+m[1])+"☆".repeat(5-+m[1])).className = "who";
          const txt = String(a.detalhe).replace(/^\d★\s*—?\s*/, "");
          if (txt) el("div", info, txt).className = "synopsis";
        }
        const btns = el("div", info); btns.className = "actions-mini";
        const det = el("button", btns, "Detalhes"); c.onclick = () => abrirDetalhe(a);
        det.onclick = (e) => { e.stopPropagation(); abrirDetalhe(a); };
      });
    } catch { document.getElementById("pop-at").innerHTML = '<p class="sb-vazio">Erro ao carregar.</p>'; }
    document.getElementById("pop-btn").onclick = () => { ov.classList.remove("open"); location.href = "perfil.html?u=" + encodeURIComponent(u.usuario || ""); };
  }

  function abrirDetalhe(a) {
    let mod = document.getElementById("syn-modal");
    if (!mod) {
      mod = document.createElement("div"); mod.id = "syn-modal"; mod.className = "synopsis-modal";
      mod.innerHTML = `<div class="synopsis-box">
        <div class="preview-cover" id="syn-cover"></div>
        <h4 id="syn-title"></h4>
        <p id="syn-text"></p>
        <div id="syn-genres" class="genre-flags"></div>
        <div id="syn-ratings" class="rating-box"></div>
        <div id="syn-fala" style="margin:.4rem 0;font-size:.8rem;color:var(--dim)"></div>
        <div id="syn-trailer" style="margin:.6rem 0"></div>
        <div class="links">
          <a id="syn-tmdb" target="_blank">TMDB</a>
          <a id="syn-lb" target="_blank">Letterboxd</a>
        </div>
        <button class="add-fav" id="syn-curtir">♡ Curtir</button><button class="add-fav" id="syn-quero">Quero assistir</button>
        <button onclick="document.getElementById('syn-modal').classList.remove('open')" style="margin-top:.6rem;width:100%;background:transparent;border:1px solid #9a7dff40;color:var(--mist);border-radius:99px;padding:.5rem;cursor:pointer">Fechar</button>
      </div>`;
      document.body.append(mod);
      mod.onclick = (e) => { if (e.target === mod) mod.classList.remove("open"); };
    }
    document.getElementById("syn-title").textContent = a.item_titulo;
    document.getElementById("syn-text").textContent = a.detalhe || "Carregando sinopse…";
    if (a.item_img) document.getElementById("syn-cover").style.backgroundImage = `url(${a.item_img})`;
    document.getElementById("syn-tmdb").href = a.item_url || "#";
    document.getElementById("syn-lb").href = "https://letterboxd.com/search/" + encodeURIComponent(a.item_titulo || "");
    document.getElementById("syn-trailer").innerHTML = "";
    document.getElementById("syn-add").onclick = () => { if (window.myverseCurtir) window.myverseCurtir({ title: a.item_titulo, url: a.item_url, img: a.item_img, tipo: "favorito" }); alert("Adicionado!"); };
    mod.classList.add("open");
    // Busca sinopse e trailer
    const m = (a.item_url || "").match(/themoviedb\.org\/(movie|tv)\/(\d+)/);
    const chave = (typeof get === "function" && get("mv-key", "")) || "";
    if (m && chave) {
      fetch(`https://api.themoviedb.org/3/${m[1]}/${m[2]}?api_key=${chave}&language=pt-BR&append_to_response=videos`)
        .then(r => r.json())
        .then(d => {
          if (d.overview) document.getElementById("syn-text").textContent = d.overview;
          const v = (d.videos?.results || []).find(x => x.site === "YouTube" && x.type === "Trailer");
          if (v) document.getElementById("syn-trailer").innerHTML = `<iframe width="100%" height="180" src="https://www.youtube.com/embed/${v.key}" frameborder="0" allowfullscreen style="border-radius:10px"></iframe>`;
          const genres = document.getElementById("syn-genres");
          genres.innerHTML = "";
          (d.genres || []).forEach(g => {
            const f = document.createElement("span");
            f.className = "gflag";
            f.textContent = g.name;
            genres.append(f);
          });
          // OMDb ratings
          const omdbKey = (typeof get === "function" && get("mv-omdb", "")) || "";
          if (omdbKey && d.imdb_id) {
            fetch(`https://www.omdbapi.com/?apikey=${omdbKey}&i=${d.imdb_id}`)
              .then(r => r.json())
              .then(o => {
                if (o.Response === "True") {
                  const box = document.getElementById("syn-ratings");
                  box.innerHTML = "";
                  (o.Ratings || []).forEach(r => {
                    const row = document.createElement("div");
                    row.className = "rate-row";
                    const val = parseFloat(r.Value) || 0;
                    const pct = r.Value.includes("%") ? val : (val / 10) * 100;
                    row.innerHTML = `<span>${r.Source}</span><div class="bar"><div style="width:${pct}%"></div></div><strong>${r.Value}</strong>`;
                    box.append(row);
                  });
                  const imdb = parseFloat(o.imdbRating) || 0;
                  let fala = "";
                  if (imdb >= 8) fala = "O público está adorando. Muita gente chama de imperdível.";
                  else if (imdb >= 7) fala = "Está sendo bem recebido. A maioria recomenda.";
                  else if (imdb >= 6) fala = "Opiniões divididas, mas com pontos positivos.";
                  else if (imdb > 0) fala = "Tem dividido o público. Alguns gostam, outros não tanto.";
                  document.getElementById("syn-fala").textContent = fala;
                }
              }).catch(() => {});
          }
        }).catch(() => {});
    }
  }

  function criarMini(pai, svg, u) {
    const s = el("div", pai); s.className = "star"; s.style.left = u.x+"%"; s.style.top = u.y+"%";
    const tam = u.me ? 36 : 24;
    const foto = u.foto || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.usuario||"?")}&background=2c2370&color=c5b3ff&size=64`;
    s.innerHTML = `<div class="avatar" style="width:${tam}px;height:${tam}px;background-image:url('${foto}');background-size:cover"></div><span class="star-label" style="font-size:.55rem">${u.usuario||""}</span>`;
    if (!u.me && u.id) s.onclick = async (e) => { 
      e.stopPropagation(); 
      const s = sessao();
      const meuId = s?.uid || s?.user?.id;
      let afinidade = 0, em_comum = 0;
      if (meuId && u.id) {
        try {
          const meus = await pedir(`/rest/v1/curtidas?user_id=eq.${meuId}&select=item_url`) || [];
          const deles = await pedir(`/rest/v1/curtidas?user_id=eq.${u.id}&select=item_url`) || [];
          const set = new Set(meus.map(x => x.item_url));
          em_comum = deles.filter(d => set.has(d.item_url)).length;
          afinidade = deles.length ? Math.min(em_comum / deles.length, 1) : 0;
        } catch {}
      }
      popup({ id: u.id, usuario: u.usuario, em_comum, afinidade, foto: u.foto }); 
    };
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

  // Hover nas capas dos filmes
  const dica = document.createElement("div");
  dica.id = "dica-const";
  dica.style.cssText = "position:fixed;z-index:300;background:#15131fee;backdrop-filter:blur(8px);border:1px solid #9a7dff50;border-radius:12px;padding:.7rem .9rem;max-width:280px;font-size:.85rem;color:var(--mist);pointer-events:none;display:none;line-height:1.4";
  document.body.append(dica);
  const sinopses = {};
  document.addEventListener("mouseover", async e => {
    const card = e.target.closest(".top-item, .activity");
    if (!card) { dica.style.display = "none"; return; }
    const titulo = card.querySelector("p, .title")?.textContent || "";
    const url = card.dataset.url || "";
    const m = url.match(/themoviedb\.org\/(movie|tv)\/(\d+)/);
    dica.innerHTML = `<strong>${titulo}</strong><br><span style="color:var(--dim)">Carregando…</span>`;
    dica.style.display = "block";
    const r = card.getBoundingClientRect();
    dica.style.left = Math.min(r.left, innerWidth - 290) + "px";
    dica.style.top = Math.max(8, r.top - 10) + "px";
    if (!m) { dica.innerHTML = `<strong>${titulo}</strong><br><span style="color:var(--dim)">Sem sinopse</span>`; return; }
    const chave = (typeof get === "function" && get("mv-key", "")) || "";
    if (!chave) { dica.innerHTML = `<strong>${titulo}</strong><br><span style="color:var(--dim)">Salve a chave TMDB para ver a sinopse</span>`; return; }
    if (sinopses[url] === undefined) {
      try {
        const r = await fetch(`https://api.themoviedb.org/3/${m[1]}/${m[2]}?api_key=${encodeURIComponent(chave)}&language=pt-BR`);
        const d = await r.json();
        sinopses[url] = d.overview || "";
      } catch { sinopses[url] = ""; }
    }
    const sin = sinopses[url] || "Sem sinopse em português.";
    const lb = `https://letterboxd.com/search/${encodeURIComponent(titulo)}`;
    dica.innerHTML = `<strong>${titulo}</strong><br><span style="color:var(--dim);font-size:.8rem">${sin.slice(0,180)}${sin.length>180?"…":""}</span><br><a href="${url}" target="_blank" style="color:#9a7dff;margin-right:.6rem">TMDB</a><a href="${lb}" target="_blank" style="color:#9a7dff">Letterboxd</a>`;
  });
  document.addEventListener("mouseout", e => {
    if (!e.relatedTarget?.closest?.(".top-item, .activity")) dica.style.display = "none";
  });


  function iniciarParticulas() {
    const c = document.getElementById("uni-canvas");
    if (!c) return;
    const ctx = c.getContext("2d");
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize();
    const pts = Array.from({length: 80}, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: Math.random() * 1.5 + 0.3, s: Math.random() * 0.3 + 0.05,
      a: Math.random() * 0.5 + 0.2
    }));
    function loop() {
      ctx.clearRect(0, 0, c.width, c.height);
      pts.forEach(p => {
        p.y -= p.s; if (p.y < 0) p.y = c.height;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28);
        ctx.fillStyle = `rgba(197,179,255,${p.a})`; ctx.fill();
      });
      requestAnimationFrame(loop);
    }
    loop();
    addEventListener("resize", resize);
  }

  function expandir() {
    let ov = document.getElementById("uni-expand");
    if (!ov) {
      ov = document.createElement("div"); ov.id = "uni-expand";
      ov.style.cssText = "position:fixed;inset:0;background:#05040c;z-index:90;display:none;overflow:hidden";
      ov.innerHTML = `<canvas id="uni-full" style="position:absolute;inset:0;width:100%;height:100%"></canvas><div id="uni-stars" style="position:absolute;inset:0"></div><button style="position:absolute;top:1rem;right:1rem;background:#9a7dff;border:0;border-radius:99px;padding:.5rem 1rem;color:#0c0a17;font-weight:700;cursor:pointer;z-index:2">Fechar</button>`;
      document.body.append(ov);
      ov.querySelector("button").onclick = () => { ov.style.display = "none"; };
      ov.onclick = (e) => { if (e.target === ov || e.target.id === "uni-full") ov.style.display = "none"; };
    }
    ov.style.display = "block";
    const c = document.getElementById("uni-full");
    const ctx = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    const pts = Array.from({length: 200}, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: Math.random() * 1.5 + 0.3, s: Math.random() * 0.3 + 0.05,
      a: Math.random() * 0.5 + 0.2, angle: Math.random() * 6.28
    }));
    const bh = { x: c.width * 0.5, y: c.height * 0.5, r: 40 };
    function loop() {
      if (ov.style.display === "none") return;
      ctx.fillStyle = "rgba(5,4,12,0.15)"; ctx.fillRect(0, 0, c.width, c.height);
      // Buraco negro
      const grd = ctx.createRadialGradient(bh.x, bh.y, 0, bh.x, bh.y, bh.r * 3);
      grd.addColorStop(0, "#000");
      grd.addColorStop(0.3, "#1a0530");
      grd.addColorStop(0.5, "#4a1a7a");
      grd.addColorStop(0.7, "rgba(154,125,255,0.3)");
      grd.addColorStop(1, "transparent");
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(bh.x, bh.y, bh.r * 3, 0, 6.28); ctx.fill();
      // Disco de acreção
      ctx.strokeStyle = "rgba(180,100,255,0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(bh.x, bh.y, bh.r * 2, bh.r * 0.6, 0, 0, 6.28); ctx.stroke();
      // Partículas atraídas
      pts.forEach(p => {
        const dx = bh.x - p.x, dy = bh.y - p.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < bh.r * 4 && dist > bh.r) {
          p.x += dx * 0.01; p.y += dy * 0.01;
          p.angle += 0.05;
          p.x += Math.cos(p.angle) * 0.5;
        } else {
          p.y -= p.s; if (p.y < 0) { p.y = c.height; p.x = Math.random() * c.width; }
        }
        if (dist > bh.r) {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28);
          ctx.fillStyle = `rgba(197,179,255,${p.a})`; ctx.fill();
        }
      });
      requestAnimationFrame(loop);
    }
    loop();
    // Constelação com linhas
    const starsBox = document.getElementById("uni-stars");
    starsBox.innerHTML = "";
    starsBox.style.cssText = "position:absolute;inset:0";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    starsBox.appendChild(svg);
    const origStars = document.querySelectorAll(".constellation .star, #mini-space .star");
    const positions = [];
    const stars = Array.from(origStars);
    const meStar = stars.find(s => s.classList.contains("me"));
    const others = stars.filter(s => !s.classList.contains("me"));
    // Você no centro
    if (meStar) {
      const clone = meStar.cloneNode(true);
      clone.style.cssText = "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(1.6);cursor:pointer;z-index:2";
      starsBox.appendChild(clone);
    }
    // Outros espalhados horizontalmente
    const spread = others.length > 1 ? 60 / (others.length - 1) : 0;
    others.forEach((s, i) => {
      const x = 20 + i * (others.length > 1 ? 60 / (others.length - 1) : 0);
      const y = 50 + (i % 2 === 0 ? -8 : 8);
      const clone = s.cloneNode(true);
      clone.style.cssText = `position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%) scale(1.3);cursor:pointer`;
      const origOnclick = s.onclick;
      if (origOnclick) clone.onclick = (e) => { e.stopPropagation(); origOnclick.call(s, e); };
      starsBox.appendChild(clone);
      positions.push({ x, y });
    });
    // Linhas do centro
    positions.forEach(p => {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", "50%"); line.setAttribute("y1", "50%");
      line.setAttribute("x2", p.x + "%"); line.setAttribute("y2", p.y + "%");
      line.setAttribute("stroke", "rgba(154,125,255,0.4)");
      line.setAttribute("stroke-width", "1");
      line.setAttribute("stroke-dasharray", "4 4");
      svg.appendChild(line);
    });
    // Buracos negros para outros universos
    const bhPos = [[15,20],[85,18],[12,75],[88,78],[50,12],[50,88]];
    bhPos.forEach(([bx, by]) => {
      const bh = document.createElement("div");
      bh.className = "black-hole";
      bh.style.cssText = `position:absolute;left:${bx}%;top:${by}%;transform:translate(-50%,-50%);width:50px;height:50px;border-radius:50%;background:radial-gradient(circle,#000 30%,#4a1a7a 60%,transparent 80%);cursor:pointer;box-shadow:0 0 20px #9a7dff40`;
      bh.title = "Explorar outro universo";
      bh.onclick = async (e) => {
        e.stopPropagation();
        bh.textContent = "...";
        try {
          const s = sessao();
          const meuId = s?.uid || s?.user?.id;
          const todos = await pedir("/rest/v1/perfis?select=id,usuario,foto&order=criado_em.desc&limit=30") || [];
          const seguidos = await pedir(`/rest/v1/seguidores?seguidor_id=eq.${meuId}&select=seguido_id`) || [];
          const seguidosSet = new Set(seguidos.map(x => x.seguido_id));
          seguidosSet.add(meuId);
          const novos = todos.filter(p => !seguidosSet.has(p.id)).slice(0, 5);
          if (!novos.length) { bh.textContent = ""; alert("Você já conhece todos os universos!"); return; }
          // Limpa e mostra novo universo
          starsBox.querySelectorAll(".star, .black-hole").forEach(el => el.remove());
          svg.innerHTML = "";
          novos.forEach((p, i) => {
            const x = 20 + i * 15;
            const y = 40 + (i % 2) * 20;
            const star = document.createElement("div");
            star.className = "star";
            star.style.cssText = `position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%) scale(1.2);cursor:pointer`;
            const foto = p.foto || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.usuario||"?")}&background=2c2370&color=c5b3ff&size=96`;
            star.innerHTML = `<div class="avatar" style="width:50px;height:50px;border-radius:50%;border:2px solid #9a7dff;background:url('${foto}') center/cover"></div><span class="star-label">${p.usuario}</span>`;
            star.onclick = (ev) => { ev.stopPropagation(); popup({ id: p.id, usuario: p.usuario, foto: p.foto }); };
            starsBox.appendChild(star);
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", "50%"); line.setAttribute("y1", "50%");
            line.setAttribute("x2", x + "%"); line.setAttribute("y2", y + "%");
            line.setAttribute("stroke", "rgba(154,125,255,0.3)");
            line.setAttribute("stroke-dasharray", "4 4");
            svg.appendChild(line);
          });
        } catch { bh.textContent = ""; }
      };
      starsBox.appendChild(bh);
    });
  }

})();

  async function carregarRecomendacoes() {
    const box = document.getElementById("rec-users");
    if (!box) return;
    const s = sessao(); if (!s) return;
    const meuId = s.uid || s.user?.id;
    try {
      const todos = await pedir("/rest/v1/perfis?select=id,usuario,foto&limit=20") || [];
      const seguidos = await pedir(`/rest/v1/seguidores?seguidor_id=eq.${meuId}&select=seguido_id`) || [];
      const seguidosSet = new Set(seguidos.map(x => x.seguido_id));
      const recs = todos.filter(p => p.id !== meuId && !seguidosSet.has(p.id)).slice(0, 6);
      if (recs.length) {
        box.innerHTML = '<p style="color:#a7a2bf;margin-bottom:.5rem">Usuários que você ainda não segue:</p>';
      }
      recs.forEach(p => {
        const card = document.createElement("div");
        card.className = "rec-card";
        const foto = p.foto || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.usuario||"?")}&background=2c2370&color=c5b3ff&size=96`;
        card.innerHTML = `<div class="rec-av" style="background-image:url('${foto}')"></div><span>@${p.usuario}</span><button class="rec-btn">Seguir</button>`;
        card.querySelector("button").onclick = async () => {
          await pedir("/rest/v1/seguidores", { method: "POST", body: JSON.stringify({ seguidor_id: meuId, seguido_id: p.id }) });
          const meuUser = s?.email?.split("@")[0] || "alguém";
          await pedir("/rest/v1/notificacoes", { method: "POST", body: JSON.stringify({ user_id: p.id, de_usuario: meuUser, acao: "começou a te seguir" }) }).catch(()=>{});
          card.querySelector("button").textContent = "Seguindo";
          card.querySelector("button").disabled = true;
        };
        box.appendChild(card);
      });
      if (!recs.length) box.innerHTML = '<p class="sb-vazio">Nenhum usuário novo para recomendar. Convide amigos!</p>';
    } catch { box.innerHTML = '<p class="sb-vazio">Erro ao carregar.</p>'; }
  }

  window.atualizarConstelacao = function() {
    const home = document.getElementById("home");
    if (!home) return;
    if (document.querySelector(".constellation")) return;
    delete home.dataset.const2;
    montar();
  };
  window.addEventListener("hashchange", () => {
    setTimeout(() => {
      if (location.hash === "#home" || location.hash === "") window.atualizarConstelacao();
    }, 200);
  });
  // Recarrega ao clicar em Home ou logo
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    const text = link.textContent || "";
    if (href === "#home" || href === "#" || text === "Home" || text === "MYVERSE") {
      setTimeout(() => window.atualizarConstelacao(), 100);
    }
  });
