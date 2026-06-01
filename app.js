/* PumphetFun landing page interactivity */
(() => {
  const CYCLE_SECONDS = 120;

  const SAMPLE_MARKETS = [
    { q: "Will Pump.fun launch a token in 2026?",       yes: 72, pool: 18420, ends: 432000 },
    { q: "Will this coin graduate today?",              yes: 84, pool: 6210,  ends: 18420 },
    { q: "Will Bitcoin hit $200k before 2027?",         yes: 43, pool: 41280, ends: 1582400 },
    { q: "Will $PUMP hit $1B mcap before July?",        yes: 62, pool: 23100, ends: 86400 },
    { q: "Will SOL flip ETH by EOY?",                   yes: 28, pool: 9870,  ends: 604800 },
    { q: "Will this dev rug in 24h?",                   yes: 19, pool: 2840,  ends: 86400 },
    { q: "Will the next Fed cut be 50bps?",             yes: 36, pool: 14200, ends: 172800 },
    { q: "Will ETH hit $10k before BTC hits $200k?",    yes: 21, pool: 7600,  ends: 1209600 },
  ];

  // ----- Live odds drift on the "how it works" step 04 ticker -----
  const stepYes  = document.getElementById("step-yes");
  const stepNo   = document.getElementById("step-no");
  const stepPool = document.getElementById("step-pool");
  let curYes = 67, curPool = 12482;
  function driftTicker() {
    const dy = (Math.random() - 0.5) * 4;
    curYes = Math.max(20, Math.min(85, Math.round(curYes + dy)));
    curPool = Math.round(curPool + (Math.random() * 500));
    stepYes.textContent  = curYes + "%";
    stepNo.textContent   = (100 - curYes) + "%";
    stepPool.textContent = "$" + curPool.toLocaleString("en-US");
  }
  setInterval(driftTicker, 1800);

  // ----- Markets grid render + live drift -----
  const grid = document.getElementById("market-grid");
  function fmtCountdown(ms) {
    if (ms <= 0) return "Resolved";
    const s = Math.floor(ms / 1000);
    if (s < 60) return s + "s left";
    const m = Math.floor(s / 60);
    if (m < 60) return m + "m left";
    const h = Math.floor(m / 60);
    if (h < 24) return h + "h left";
    const d = Math.floor(h / 24);
    return d + "d left";
  }
  function buildMarket(m, i) {
    const el = document.createElement("article");
    el.className = "market";
    el.dataset.idx = i;
    el.innerHTML = `
      <div class="market-q">${escapeHtml(m.q)}</div>
      <div class="market-bar"><div class="market-yes" style="width:${m.yes}%"></div></div>
      <div class="market-pcts">
        <span class="yes-pct">YES ${m.yes}%</span>
        <span class="no-pct">NO ${100 - m.yes}%</span>
      </div>
      <div class="side-pick">
        <button class="side yes" type="button" data-side="yes">Bet YES</button>
        <button class="side no"  type="button" data-side="no">Bet NO</button>
      </div>
      <div class="market-foot">
        <span class="market-pool">$${m.pool.toLocaleString("en-US")} pool</span>
        <span class="market-time">${fmtCountdown(m.ends * 1000)}</span>
      </div>
    `;
    el.querySelectorAll(".side").forEach(btn => {
      btn.addEventListener("click", () => {
        const side = btn.dataset.side.toUpperCase();
        const q = m.q.length > 50 ? m.q.slice(0, 47) + "..." : m.q;
        showToast(`${side} backed on "${q}"`);
      });
    });
    return el;
  }
  SAMPLE_MARKETS.forEach((m, i) => grid.appendChild(buildMarket(m, i)));

  function driftMarkets() {
    SAMPLE_MARKETS.forEach((m, i) => {
      const el = grid.children[i];
      if (!el) return;
      // small odds drift
      const dy = (Math.random() - 0.5) * 3;
      m.yes = Math.max(8, Math.min(92, Math.round(m.yes + dy)));
      m.pool = Math.round(m.pool + (Math.random() * 200));
      m.ends = Math.max(0, m.ends - 2);

      el.querySelector(".market-yes").style.width = m.yes + "%";
      el.querySelector(".yes-pct").textContent = "YES " + m.yes + "%";
      el.querySelector(".no-pct").textContent  = "NO " + (100 - m.yes) + "%";
      el.querySelector(".market-pool").textContent = "$" + m.pool.toLocaleString("en-US") + " pool";
      el.querySelector(".market-time").textContent = fmtCountdown(m.ends * 1000);
    });
  }
  setInterval(driftMarkets, 1500);

  // ----- Next-cycle countdown -----
  const nextCycleEl = document.getElementById("next-cycle");
  function updateCountdown() {
    const now = Date.now();
    const remainMs = CYCLE_SECONDS * 1000 - (now % (CYCLE_SECONDS * 1000));
    const sec = Math.floor(remainMs / 1000);
    const mm = String(Math.floor(sec / 60)).padStart(2, "0");
    const ss = String(sec % 60).padStart(2, "0");
    nextCycleEl.textContent = `${mm}:${ss}`;
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ----- Smooth-scroll on hash links -----
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // ----- Toast -----
  const toast = document.getElementById("toast");
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 1800);
  }

  // ----- Helpers -----
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
})();
