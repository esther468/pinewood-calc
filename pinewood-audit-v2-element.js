/* pinewood-audit-v2 — Wix Custom Element (Growth Audit, version 2)
 *
 * Flow: Grow or Cover -> what the money is for -> 2 to 4 tap questions about
 * the move -> 3 business questions (same ids as the calculator pre-screen) ->
 * headline number -> contact details -> a one-page plan -> Apply now, or
 * Just book a call (Calendly, inline).
 *
 * What it sends, once, at the contact step (same channels as the first audit):
 *   - team emails through the Velo function (landing-partial, landing-full)
 *   - the Zapier catch hook (source "audit"), with UTMs and pre-screen fields
 *   - the Meta Lead event when the lead passes the pre-screen rule
 *   - the LinkedIn conversion
 * No Pinewood pricing is shown anywhere. The plan is built only from the
 * merchant's own answers.
 *
 * Anywhere other than pinewoodbusinesscapital.com the page runs in PREVIEW
 * mode and sends nothing.
 */
(function(){
  if (typeof customElements === "undefined") return;
  if (customElements.get("pinewood-audit-v2")) return;

  const TAG = "pinewood-audit-v2";
  const SITE = "https://www.pinewoodbusinesscapital.com";
  const WIX_FUNCTION_URL = SITE + "/_functions/calculatorLead";
  const LEAD_URL = SITE + "/_functions/siteLead"; // backend relay: the Zapier address stays out of public code
  const CALENDLY_URL = "https://calendly.com/admin-pinewoodbusinesscapital";
  const APPLY_URL = SITE + "/new-app";
  /* Live address of the Offer Check page. Empty hides the "Already have an offer?" door on the live site. */
  const OFFER_CHECK_URL = "";
  const OFFER_CHECK_PREVIEW_URL = "https://esther468.github.io/pinewood-calc/offer-check-preview.html";
  const FONT_HREF = "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=Inter+Tight:wght@400;500;600&display=swap";
  const PHONE = "213-410-0410";
  const QUAL_MIN = 50000;
  const LINTRK_ID = 28037452;

  const HOSTNAME = (location.hostname || "").toLowerCase();
  const LIVE = /(^|\.)pinewoodbusinesscapital\.com$/.test(HOSTNAME);
  const PREVIEW = !LIVE;

  const T = TAG;
  const CSS = [
    T + "{--bg:#F5F2EC;--surface:#FFFBF3;--ink:#1A1410;--ink-2:#433A31;--mute:#5C534A;--line:#E4DED1;--field:#CFC6B6;--edge:#D8CFBF;--accent:#1F3A2E;--accent-ink:#0B2418;--accent-soft:#E7EEE8;--warn-bg:#F4EAD1;--warn-ink:#5A3F0A;--warn-line:#D9C9A0;display:block;background:var(--bg);color:var(--ink);font-family:'Inter Tight',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased}",
    T + " *," + T + " *::before," + T + " *::after{box-sizing:border-box}",
    T + " .a2-wrap{max-width:560px;margin:0 auto;padding:28px 24px 64px;display:flex;flex-direction:column;gap:20px}",
    T + " .a2-prog{display:flex;flex-direction:column;gap:10px}",
    T + " .a2-bar{height:4px;background:var(--line);border-radius:99px;overflow:hidden}",
    T + " .a2-bar i{display:block;height:4px;background:var(--accent);border-radius:99px;transition:width .35s cubic-bezier(.22,1,.36,1)}",
    T + " .a2-eye{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}",
    T + " .a2-eye.g{color:var(--accent)}",
    T + " h1," + T + " h2{font-family:'Fraunces','Instrument Serif',Georgia,serif;font-weight:600;letter-spacing:-.015em;color:var(--ink);margin:0;text-wrap:balance}",
    T + " h1{font-size:clamp(1.75rem,6vw,2.2rem);line-height:1.1}",
    T + " h1 em{font-style:italic;font-weight:500;color:var(--accent)}",
    T + " h2.a2-h{font-family:inherit;font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}",
    T + " p{margin:0}",
    T + " .a2-sub{font-size:15px;line-height:1.45;color:var(--ink-2)}",
    T + " .a2-head{display:flex;flex-direction:column;gap:8px}",
    T + " .a2-stack{display:flex;flex-direction:column;gap:8px}",
    T + " .a2-sec{display:flex;flex-direction:column;gap:8px}",
    T + " button," + T + " input{font:inherit}",
    T + " .a2-opt{display:block;width:100%;min-height:48px;padding:12px 14px;text-align:left;font-size:16px;color:var(--ink);background:var(--surface);border:1px solid var(--edge);border-radius:6px;cursor:pointer;transition:border-color .15s,background-color .15s}",
    T + " .a2-opt:hover{border-color:var(--accent)}",
    T + " .a2-opt.on{background:var(--accent);border-color:var(--accent);color:var(--surface);font-weight:600}",
    T + " .a2-big{display:flex;flex-direction:column;gap:4px;width:100%;padding:16px;text-align:left;background:var(--surface);border:1px solid var(--edge);border-radius:6px;cursor:pointer;transition:border-color .15s}",
    T + " .a2-big:hover{border-color:var(--accent)}",
    T + " .a2-big b{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:22px;color:var(--accent)}",
    T + " .a2-big span{font-size:14px;line-height:1.45;color:var(--ink-2)}",
    T + " .a2-door{display:flex;flex-direction:column;gap:4px;padding:14px 16px;border:1px dashed var(--accent);border-radius:6px;text-decoration:none;color:inherit}",
    T + " .a2-door b{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:18px;color:var(--ink)}",
    T + " .a2-door span{font-size:14px;color:var(--ink-2)}",
    T + " .a2-f{display:flex;flex-direction:column;gap:5px}",
    T + " .a2-f label{font-size:13px;font-weight:500;color:var(--ink-2)}",
    T + " .a2-f input{width:100%;padding:11px 14px;font-size:16px;color:var(--ink);background:var(--surface);border:1px solid var(--field);border-radius:6px;outline:none}",
    T + " .a2-f input:focus-visible{border-color:var(--accent);box-shadow:0 0 0 3px rgba(31,58,46,.18)}",
    T + " .a2-f input.bad{border-color:#C23B22}",
    T + " .a2-exact{display:flex;gap:8px;align-items:flex-end}",
    T + " .a2-exact .a2-f{flex:1}",
    T + " .a2-why{padding:12px 14px;background:var(--accent-soft);border-radius:6px;font-size:14px;line-height:1.45}",
    T + " .a2-why b{font-weight:600}",
    T + " .a2-note{font-size:13px;line-height:1.45;color:var(--mute)}",
    T + " .a2-btn{display:inline-flex;align-items:center;justify-content:center;width:100%;min-height:52px;padding:14px 18px;font-size:16px;font-weight:600;color:var(--surface);background:var(--accent);border:1px solid var(--accent);border-radius:6px;cursor:pointer;text-decoration:none;transition:background-color .15s,transform .12s}",
    T + " .a2-btn:hover{background:var(--accent-ink)}",
    T + " .a2-btn:active{transform:scale(.985)}",
    T + " .a2-btn[disabled]{opacity:.55;cursor:default}",
    T + " .a2-btn.sm{width:auto;min-height:46px;padding:10px 18px}",
    T + " .a2-link{display:block;width:100%;min-height:44px;padding:11px;text-align:center;font-size:15px;color:var(--accent);background:none;border:none;text-decoration:underline;cursor:pointer}",
    T + " .a2-card{padding:18px;border-radius:6px;display:flex;flex-direction:column;gap:6px}",
    T + " .a2-card .k{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}",
    T + " .a2-card .v{font-family:'Fraunces',Georgia,serif;font-weight:600;line-height:1.15}",
    T + " .a2-card .t{font-size:15px;line-height:1.45}",
    T + " .a2-card.good{background:var(--accent);color:var(--surface)}",
    T + " .a2-card.good .k{color:#D9E5DC}",
    T + " .a2-card.good .t{color:var(--bg)}",
    T + " .a2-card.warn," + T + " .a2-card.no{background:var(--warn-bg);color:var(--warn-ink);border:1px solid var(--warn-line)}",
    T + " .a2-card.key{background:var(--surface);border:1.5px solid var(--accent);padding:16px}",
    T + " .a2-card.plain{background:var(--surface);border:1px solid var(--edge);padding:16px}",
    T + " .a2-card.key .k," + T + " .a2-card.plain .k{color:var(--accent)}",
    T + " .a2-card.key .v{color:var(--accent)}",
    T + " .a2-card.key .t," + T + " .a2-card.plain .t{font-size:14px;color:var(--ink-2)}",
    T + " .a2-rows{display:flex;flex-direction:column}",
    T + " .a2-row{display:flex;justify-content:space-between;gap:16px;padding:11px 0;border-bottom:1px solid var(--line)}",
    T + " .a2-row span{font-size:14px;color:var(--ink-2)}",
    T + " .a2-row b{font-size:15px;font-weight:600;text-align:right}",
    T + " .a2-fit{padding:12px 14px;background:var(--surface);border:1px solid var(--edge);border-radius:6px;display:flex;flex-direction:column;gap:2px}",
    T + " .a2-fit.on{background:var(--accent-soft);border:1.5px solid var(--accent)}",
    T + " .a2-fit .n{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:15px;font-weight:600}",
    T + " .a2-fit .n i{font-style:normal;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}",
    T + " .a2-fit .d{font-size:13px;line-height:1.4;color:var(--ink-2)}",
    T + " .a2-blank{padding:12px 14px;border:1px dashed #857A6C;border-radius:6px;display:flex;flex-direction:column;gap:2px}",
    T + " .a2-blank b{font-size:15px;font-weight:600}",
    T + " .a2-blank span{font-size:13px;color:var(--mute)}",
    T + " .a2-next{display:flex;flex-direction:column;gap:3px;width:100%;padding:14px 16px;text-align:left;border-radius:6px;cursor:pointer;border:1px solid var(--accent);background:transparent}",
    T + " .a2-next b{font-size:16px;font-weight:600;color:var(--accent)}",
    T + " .a2-next span{font-size:13px;line-height:1.4;color:var(--ink-2)}",
    T + " .a2-next.pri{background:var(--accent)}",
    T + " .a2-next.pri b{color:var(--surface)}",
    T + " .a2-next.pri span{color:var(--bg)}",
    T + " .a2-li{display:flex;gap:12px;padding:12px 14px;background:var(--surface);border:1px solid var(--edge);border-radius:6px;font-size:14px;line-height:1.45}",
    T + " .a2-li b{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:18px;color:var(--accent);min-width:12px}",
    T + " .a2-err{background:#FBEDE9;border:1px solid #E7B9AE;color:#8A2413;border-radius:6px;padding:12px 14px;font-size:15px}",
    T + " .a2-pv{background:var(--warn-bg);border:1px solid var(--warn-line);color:var(--warn-ink);border-radius:6px;padding:10px 14px;font-size:14px}",
    T + " .a2-cal{width:100%;height:720px;border:1px solid var(--edge);border-radius:6px;background:var(--surface)}",
    T + " .a2-fine{font-size:13px;line-height:1.45;color:var(--mute)}",
    T + " [hidden]{display:none !important}",
    "@media (max-width:600px){" + T + " .a2-wrap{padding:20px 18px 48px}}",
    "@media (prefers-reduced-motion:reduce){" + T + " *{transition:none !important}}"
  ].join("\n");

  /* ---------- answer sets ---------- */
  const AMOUNT = [[30000, "Under $50K"], [75000, "$50K to $100K"], [175000, "$100K to $250K"], [375000, "$250K to $500K"], [600000, "Over $500K"]];
  const MONTHLY = [[7500, "Under $10K"], [17500, "$10K to $25K"], [37500, "$25K to $50K"], [75000, "$50K to $100K"], [125000, "Over $100K"]];
  const SALES = [[30000, "Under $50K"], [75000, "$50K to $100K"], [175000, "$100K to $250K"], [375000, "$250K to $500K"], [750000, "$500K to $1M"], [1250000, "Over $1M"]];
  const MARGIN = [[10, "About 10%"], [20, "About 20%"], [30, "About 30%"], [40, "About 40%"], [50, "50% or more"]];
  const WEEKS = [[2, "Within 2 weeks"], [4, "2 to 4 weeks"], [6, "1 to 2 months"], [10, "2 to 3 months"], [18, "3 to 6 months"], [30, "Longer"]];
  const INCOMING = [[0, "Nothing yet"]].concat(AMOUNT);
  const MISS = [[3000, "Under $5K"], [10000, "$5K to $15K"], [30000, "$15K to $50K"], [75000, "$50K to $100K"], [150000, "Over $100K"]];
  /* Same ids as the calculator pre-screen, so the same monday columns fill. */
  const DEPOSITS = [["under_50k", "Under $50,000"], ["50k_100k", "$50,000 to $100,000"], ["100k_250k", "$100,000 to $250,000"], ["over_250k", "Over $250,000"]];
  const DEPOSIT_NUM = { under_50k: 30000, "50k_100k": 75000, "100k_250k": 175000, over_250k: 300000 };

  const MARGIN_Q = "What's your <em>margin</em> on that work?";
  function monthly(label, noun, costQ, revQ, marginQ, appUse){
    return { label: label, noun: noun, model: "monthly", use: appUse, qs: [
      { id: "cost", title: costQ, opts: AMOUNT, exact: "money", why: "Your plan gets sized to the move, not to the most you could take." },
      { id: "addrev", title: revQ, opts: MONTHLY, exact: "money" },
      { id: "margin", title: marginQ || MARGIN_Q, opts: MARGIN, exact: "pct", why: "Profit pays for capital, not sales. Margin is what turns one into the other." }
    ] };
  }
  const GROW = {
    equipment: monthly("Equipment or machinery", "the equipment", "What does the equipment <em>cost</em>?", "How much more could you <em>bill</em> each month with it?", null, "equipment"),
    inventory: { label: "Inventory or a bulk order", noun: "the order", model: "onetime", use: "inventory", qs: [
      { id: "cost", title: "What does the order <em>cost</em>?", opts: AMOUNT, exact: "money", why: "Your plan gets sized to the order, not to the most you could take." },
      { id: "value", title: "What will it <em>sell</em> for?", opts: SALES, exact: "money" },
      { id: "weeks", title: "How long until it is <em>sold</em> and paid for?", opts: WEEKS, why: "When the cash comes back decides which structure fits." }
    ] },
    job: { label: "A new job or contract", noun: "the job", model: "onetime", use: "working_capital", qs: [
      { id: "cost", title: "What do you have to put out <em>up front</em> to take it on?", opts: AMOUNT, exact: "money", why: "Your plan gets sized to the job, not to the most you could take." },
      { id: "value", title: "What is the job <em>worth</em>?", opts: SALES, exact: "money" },
      { id: "margin", title: "What's your <em>margin</em> on it?", opts: MARGIN, exact: "pct", why: "Profit pays for capital, not sales. Margin is what turns one into the other." },
      { id: "weeks", title: "When do you get <em>paid</em> on it?", opts: WEEKS, why: "When the cash comes in decides which structure fits." }
    ] },
    location: monthly("A new location", "the new location", "What will the build-out and launch <em>cost</em>?", "How much could it bring in each month once it is <em>running</em>?", "What's your <em>margin</em> at a location like that?", "expansion"),
    hiring: monthly("Hiring or adding a crew", "the new crew", "What will it cost to hire and get them <em>up to speed</em>?", "How much more could you <em>bill</em> each month with them?", null, "hiring"),
    marketing: monthly("Marketing or advertising", "the marketing", "How much do you want to <em>put into</em> it?", "How much more could it bring in each <em>month</em>?", null, "marketing"),
    vehicles: monthly("Vehicles", "the vehicles", "What do the vehicles <em>cost</em>?", "How much more could you <em>bill</em> each month with them?", null, "equipment"),
    remodel: monthly("A remodel or build-out", "the remodel", "What will the work <em>cost</em>?", "How much more could you bring in each month <em>after</em> it is done?", null, "expansion"),
    buyout: { label: "Buying a business or a partner's share", noun: "the purchase", model: "monthly", use: "expansion", qs: [
      { id: "cost", title: "What is the <em>price</em>?", opts: AMOUNT, exact: "money", why: "Your plan gets sized to the purchase, not to the most you could take." },
      { id: "addprofit", title: "How much <em>profit</em> would it add each month?", opts: MONTHLY, exact: "money" }
    ] },
    other: monthly("Something else", "the move", "How much do you <em>need</em>?", "How much more would it bring in each <em>month</em>?", null, "other")
  };
  function cover(label, gapQ, missHint, appUse){
    return { label: label, model: "cover", use: appUse || "working_capital", qs: [
      { id: "gap", title: gapQ || "How much do you need to <em>cover</em>?", opts: AMOUNT, exact: "money", why: "The plan looks for the smallest amount that covers it, not the most you could take." },
      { id: "incoming", title: "How much is <em>coming in</em> that will pay it back?", opts: INCOMING, exact: "money", note: "A receivable, a contract payment, your busy season." },
      { id: "weeks", title: "When does that money <em>land</em>?", opts: WEEKS, why: "The date it lands is your exit date.", showIf: function(a){ return num(a.incoming) > 0; } },
      { id: "miss", title: "What does it cost you if this does <em>not</em> get covered?", opts: MISS, exact: "money", note: missHint || "Lost staff, penalties, a lost customer. Your best estimate." }
    ] };
  }
  const COVER = {
    payroll: cover("Payroll", "How much payroll do you need to <em>cover</em>?", "Lost staff, a stalled job, late penalties. Your best estimate.", "hiring"),
    slow_customer: cover("A slow-paying customer", "How much do you need to cover while you <em>wait</em>?"),
    slow_season: cover("A slow season", "How much do you need to get <em>through</em> it?", "Lost staff, missed orders, a late start on the busy season."),
    taxes: cover("Taxes", "How much is the tax <em>bill</em>?", "Penalties and interest if it goes unpaid. Your best estimate."),
    repair: cover("A repair or breakdown", "What will the repair <em>cost</em>?", "Work you cannot do and jobs you lose while it is down."),
    rent: cover("Rent or a lease payment", "How much rent do you need to <em>cover</em>?", "Late fees, a default notice, losing the space."),
    supplier: cover("A supplier or materials bill", "How much is the <em>bill</em>?", "Held shipments, lost terms, jobs that cannot start."),
    insurance: cover("Insurance or a bond", "How much is <em>due</em>?", "Lapsed coverage, work you cannot bid or start."),
    other: cover("Something else")
  };
  const BUSINESS = [
    { id: "deposits", title: "What does the business <em>deposit</em> in a typical month?", opts: DEPOSITS, exact: "money", code: true, eyebrow: "The business", why: "Funding gets sized to deposits. This keeps your plan realistic." },
    { id: "positions", title: "How many funding positions are <em>open</em> right now?", opts: [["0", "None"], ["1", "1"], ["2", "2"], ["3plus", "3 or more"]], eyebrow: "The business", why: "A second or third position changes which structure fits. We check that before you take another one.", note: "No answer here rules you out by itself." },
    { id: "defaults", title: "Any defaults, settlements, or bankruptcies in the last few years?", opts: [["no", "No"], ["yes", "Yes"]], eyebrow: "The business", note: "Not a disqualifier. We work with these situations too." }
  ];

  /* ---------- helpers ---------- */
  function esc(s){
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function num(a){ return a && typeof a.n === "number" && isFinite(a.n) ? a.n : 0; }
  function money(n){ n = Math.round(Number(n) || 0); return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US"); }
  function commas(s){ const d = String(s || "").replace(/[^0-9]/g, ""); return d ? parseInt(d, 10).toLocaleString("en-US") : ""; }
  function weeksText(w){ return w <= 10 ? "about " + w + " weeks" : w <= 18 ? "about 4 months" : "6 months or more"; }
  function plain(s){ return String(s || "").replace(/<[^>]+>/g, ""); }
  function utms(){
    try {
      const out = {};
      const q = new URLSearchParams(location.search || "");
      ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid", "li_fat_id"].forEach(function(k){
        const v = q.get(k); if (v) out[k] = v;
      });
      if (Object.keys(out).length) { try { sessionStorage.setItem("__pwUtm", JSON.stringify(out)); } catch (_) {} return out; }
      const s = sessionStorage.getItem("__pwUtm");
      return s ? JSON.parse(s) : {};
    } catch (_) { return {}; }
  }
  function eventId(){
    try {
      let id = sessionStorage.getItem("__pwEid");
      if (!id) { id = "pw-" + Date.now() + "-" + Math.floor(Math.random() * 1000000); sessionStorage.setItem("__pwEid", id); }
      return id;
    } catch (_) { return "pw-" + Date.now(); }
  }

  class PinewoodAuditV2 extends HTMLElement {
    connectedCallback(){
      if (this.__loaded) return;
      this.__loaded = true;
      const host = this;
      const UTM = utms();

      /* Same fix the other Pinewood elements use: Wix sets a huge
       * --custom-element-height on ancestors, which leaves a blank gap. */
      function neutraliseHeightVar(){
        let el = host, depth = 0;
        while (el && depth++ < 20) {
          try { el.style.setProperty("--custom-element-height", "0px", "important"); } catch (_) {}
          el = el.parentElement;
        }
        let p = host.parentElement, d = 0;
        while (p && d++ < 20) {
          try {
            const cs = getComputedStyle(p);
            const ht = parseFloat(cs.height), mh = parseFloat(cs.minHeight), mt = parseFloat(cs.marginTop);
            const rowsHuge = /(\d{6,})px/.test(cs.gridTemplateRows || "");
            if ((ht && Math.abs(ht) > 100000) || (mh && mh > 100000) || rowsHuge || (mt && Math.abs(mt) > 100000)) {
              p.style.setProperty("min-height", "0", "important");
              p.style.setProperty("height", "auto", "important");
              p.style.setProperty("grid-template-rows", "auto", "important");
              p.style.setProperty("margin-top", "0", "important");
              p.style.setProperty("margin-bottom", "0", "important");
            }
          } catch (_) {}
          p = p.parentElement;
        }
      }
      neutraliseHeightVar();
      let ticks = 0;
      const tick = function(){ neutraliseHeightVar(); if (++ticks < 30) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      try {
        const obs = new MutationObserver(neutraliseHeightVar);
        obs.observe(host, { attributes: true, attributeFilter: ["style"] });
        if (host.parentElement) obs.observe(host.parentElement, { attributes: true, attributeFilter: ["style"] });
      } catch (_) {}

      if (!document.head.querySelector('link[href="' + FONT_HREF + '"]')) {
        const l = document.createElement("link");
        l.rel = "stylesheet"; l.href = FONT_HREF;
        document.head.appendChild(l);
      }
      const style = document.createElement("style");
      style.textContent = CSS;
      host.appendChild(style);

      const state = {
        step: "split", track: "", option: "", qid: "", answers: {},
        contact: { name: "", business: "", email: "", phone: "", sms: false },
        sent: false, sending: false, error: "", booked: false
      };
      const root = document.createElement("div");
      root.className = "a2-wrap";
      host.appendChild(root);

      function opt(){ return state.track === "grow" ? GROW[state.option] : state.track === "cover" ? COVER[state.option] : null; }
      function questions(){
        const o = opt(); if (!o) return [];
        return o.qs.filter(function(q){ return !q.showIf || q.showIf(state.answers); }).concat(BUSINESS);
      }
      function qIndex(){ const qs = questions(); for (let i = 0; i < qs.length; i++) if (qs[i].id === state.qid) return i; return 0; }
      function total(){ return 2 + (opt() ? questions().length : 6); }
      function revenue(){ const a = state.answers.deposits; if (!a) return 0; return a.exact ? a.n : (DEPOSIT_NUM[a.v] || 0); }
      function tier(){
        const a = state.answers;
        if (!a.deposits || !a.positions || !a.defaults) return "";
        const ok = a.deposits.v !== "under_50k" && (a.positions.v === "0" || a.positions.v === "1" || a.positions.v === "2") && a.defaults.v === "no";
        return ok ? "qualified" : "standard";
      }
      function isMeta(){ return String(UTM.utm_source || "").toLowerCase() === "meta"; }
      function metaLead(){ return isMeta() ? tier() === "qualified" : revenue() >= QUAL_MIN; }

      /* ---------- the plan (merchant's own numbers only, no Pinewood pricing) ---------- */
      function plan(){
        const o = opt(), a = state.answers, rev = revenue();
        if (!o) return null;
        const p = { model: o.model, label: o.label, rows: [], fit: "term", fitSub: "", second: null };
        const share = function(amt){ return rev > 0 && amt > 0 ? Math.round(amt / rev * 100) + "%" : ""; };
        if (o.model === "monthly") {
          const C = num(a.cost), hasMargin = !!a.margin, m = hasMargin ? num(a.margin) : 100;
          const R = hasMargin ? num(a.addrev) : 0;
          const P = hasMargin ? R * m / 100 : num(a.addprofit);
          const Y = P * 12, months = P > 0 ? C / P : Infinity, mo = Math.max(1, Math.round(months));
          p.amount = C; p.headlineAmount = P; p.ceiling = Y;
          p.headline = { k: "What this adds", v: money(P) + " a month", t: "in added profit, on your numbers. That is " + money(Y) + " in the first year." };
          if (months <= 18) p.verdict = { kind: "good", v: "Yes, on your numbers.", t: "It adds about " + money(P) + " a month in profit and pays for itself in about " + mo + (mo === 1 ? " month." : " months.") };
          else if (months <= 36) p.verdict = { kind: "warn", v: "It pays, but slowly.", t: "It adds about " + money(P) + " a month and takes about " + mo + " months to pay for itself. That is a long time to carry short-term capital. Look hard at the payment before you take it." };
          else p.verdict = { kind: "no", v: "Not on these numbers.", t: "At about " + money(P) + " a month, it takes more than 3 years to pay for itself. Short-term capital is the wrong tool for that. We would not take it." };
          p.q = "Does the move pay?";
          p.rows.push(["Amount needed", money(C)]);
          if (hasMargin) { p.rows.push(["Added revenue each month", money(R)]); p.rows.push(["Your margin on that work", m + "%"]); }
          p.rows.push(["Added profit each month", money(P)], ["Added profit in year 1", money(Y)], ["Pays for itself in", isFinite(months) ? "About " + mo + (mo === 1 ? " month" : " months") : "Never, on these numbers"], ["Each month you wait costs", money(P)]);
          p.ceilingText = "That is what this move earns in its first year. Capital that costs more than that is not worth taking, from us or anyone.";
          p.second = { k: "The payment that keeps pace", v: money(P) + " a month or less", t: "At or under that, the move covers its own payment. Above it, the difference comes out of the business you already have." };
          p.fit = "term"; p.fitSub = "This pays you back month by month, so a fixed schedule fits better than a short bridge.";
          p.stats = [{ n: money(P), l: "Added profit each month" }, { n: money(C), l: "Amount needed" }];
        } else if (o.model === "onetime") {
          const C = num(a.cost), V = num(a.value), hasMargin = !!a.margin, m = num(a.margin), w = num(a.weeks);
          const Pr = hasMargin ? V * m / 100 : V - C, ratio = C > 0 ? Pr / C : 0;
          p.amount = C; p.headlineAmount = Pr; p.ceiling = Math.max(0, Pr);
          p.headline = { k: "What this leaves you", v: money(Math.max(0, Pr)), t: "after your costs, before the cost of capital." };
          if (ratio >= 0.5) p.verdict = { kind: "good", v: "Yes, on your numbers.", t: "It leaves about " + money(Pr) + " after your costs, and the cash comes back in " + weeksText(w) + "." };
          else if (ratio >= 0.2) p.verdict = { kind: "warn", v: "It can work, but it is tight.", t: "It leaves about " + money(Pr) + " on " + money(C) + " of capital. The cost of that capital will take a real share of it. Check any offer against your ceiling below." };
          else p.verdict = { kind: "no", v: "Not on these numbers.", t: "It leaves about " + money(Math.max(0, Pr)) + " on " + money(C) + " of capital. Capital would take most or all of that. We would not take it." };
          p.q = "Does the move pay?";
          p.rows.push(["Amount needed", money(C)], [hasMargin ? "What the job is worth" : "What it sells for", money(V)]);
          if (hasMargin) p.rows.push(["Your margin on it", m + "%"]);
          p.rows.push(["What it leaves you", money(Pr)], ["Cash comes back in", weeksText(w).replace(/^a/, "A")]);
          p.ceilingText = "That is everything this leaves you. Capital that costs more than that is not worth taking, from us or anyone.";
          p.second = { k: "Your exit date", v: weeksText(w).replace(/^a/, "A"), t: "When that cash comes in, the balance gets cleared. Before you sign anything, ask what paying off early saves you." };
          if (w <= 13) { p.fit = "bridge"; p.fitSub = "The cash comes back soon, so a short bridge fits. Take the smallest amount that gets it done, not the most you can get."; }
          else { p.fit = "term"; p.fitSub = "The cash takes a while to come back, so a fixed schedule over months fits better than a short bridge."; }
          p.stats = [{ n: money(Pr), l: "What it leaves you" }, { n: money(C), l: "Amount needed" }];
        } else {
          const G = num(a.gap), I = num(a.incoming), w = num(a.weeks), M = num(a.miss);
          p.amount = G; p.headlineAmount = M; p.ceiling = M;
          p.headline = { k: "The most this should cost you", v: money(M), t: "That is what leaving it uncovered would cost. Capital that costs more is not worth taking." };
          p.q = "Does a bridge work here?";
          if (I <= 0) p.verdict = { kind: "no", v: "Not on these numbers.", t: "Nothing is coming in to clear it. Capital would cover this one and make the next one harder. We would not take it." };
          else if (M < G * 0.15) p.verdict = { kind: "warn", v: "Think hard about this one.", t: "Leaving it uncovered costs about " + money(M) + ". Capital for " + money(G) + " may well cost more than that. Check any offer against your ceiling below." };
          else if (I < G) p.verdict = { kind: "warn", v: "It covers part of it.", t: "The " + money(I) + " coming in clears part of the " + money(G) + " gap. You would still owe about " + money(G - I) + " after it lands. Make sure the payment works until then." };
          else p.verdict = { kind: "good", v: "Yes, on your numbers.", t: "The " + money(I) + " coming in clears the " + money(G) + " gap in " + weeksText(w) + ", with " + money(I - G) + " left before the cost of capital." };
          p.rows.push(["Gap to cover", money(G)], ["Coming in", money(I)]);
          if (I > 0) p.rows.push(["When it lands", weeksText(w).replace(/^a/, "A")]);
          p.rows.push(["Cost of leaving it uncovered", money(M)], ["Smallest amount that covers it", money(G)]);
          p.ceilingText = "That is what leaving it uncovered would cost you. Capital that costs more than that is not worth taking, from us or anyone.";
          if (I > 0) p.second = { k: "Your exit date", v: weeksText(w).replace(/^a/, "A"), t: "When that money lands, the balance gets cleared. Before you sign anything, ask what paying off early saves you." };
          if (state.option === "slow_season") { p.fit = "line"; p.fitSub = "A need that comes back every year fits a line. Draw in the slow months and pay it down in the busy ones."; }
          else if (I > 0 && w > 13) { p.fit = "term"; p.fitSub = "The money takes a while to land, so a fixed schedule over months fits better than a short bridge."; }
          else { p.fit = "bridge"; p.fitSub = "A short gap with money already on the way fits a bridge. Take the smallest amount that covers it, not the most you can get."; }
          p.stats = [{ n: money(G), l: "Gap to cover" }, { n: money(M), l: "Cost of leaving it uncovered" }];
        }
        const sh = share(p.amount);
        if (sh) p.rows.push(["Amount against one month of deposits", sh]);
        return p;
      }

      /* ---------- rendering ---------- */
      function progress(n, label){
        const tot = total(), pct = Math.min(100, Math.round(n / tot * 100));
        return '<div class="a2-prog"><div class="a2-bar"><i style="width:' + pct + '%"></i></div><div class="a2-eye">' + (label || ("Question " + n + " of " + tot)) + "</div></div>";
      }
      function errorBlock(){ return state.error ? '<p class="a2-err" role="alert">' + esc(state.error) + "</p>" : ""; }
      function previewNote(text){ return PREVIEW ? '<p class="a2-pv">' + text + "</p>" : ""; }
      function offerDoor(){
        const url = OFFER_CHECK_URL || (PREVIEW ? OFFER_CHECK_PREVIEW_URL : "");
        return url ? '<a class="a2-door" href="' + esc(url) + '"><b>Already have an offer?</b><span>Check it against your own numbers.</span></a>' : "";
      }
      function rows(list){
        return '<div class="a2-rows">' + list.map(function(r){ return '<div class="a2-row"><span>' + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>"; }).join("") + "</div>";
      }

      function renderSplit(){
        return progress(1, "Free Pinewood Growth Audit \u00b7 Question 1")
          + '<div class="a2-head"><h1>Is this money to <em>grow</em>, or to <em>cover</em> a cost?</h1>'
          + '<p class="a2-sub">Free. A few quick questions, about 90 seconds, no documents.</p></div>'
          + '<button type="button" class="a2-big" data-track="grow"><b>Grow</b><span>Something new that makes you more money. Equipment, inventory, a contract, a location, a hire.</span></button>'
          + '<button type="button" class="a2-big" data-track="cover"><b>Cover</b><span>A cost that is coming up. Payroll, a slow-paying customer, taxes, a slow season, a repair.</span></button>'
          + '<p class="a2-sub">If it is both, pick the one that matters most right now.</p>'
          + offerDoor();
      }
      function renderOption(){
        const set = state.track === "grow" ? GROW : COVER;
        return progress(2, "Question 2 · " + (state.track === "grow" ? "Grow" : "Cover"))
          + '<div class="a2-head"><h1>' + (state.track === "grow" ? "What would the money go <em>toward</em>?" : "What needs to be <em>covered</em>?") + "</h1>"
          + '<p class="a2-sub">Pick the closest one.</p></div>'
          + '<div class="a2-stack">' + Object.keys(set).map(function(k){
              return '<button type="button" class="a2-opt' + (state.option === k ? " on" : "") + '" data-option="' + k + '">' + esc(set[k].label) + "</button>";
            }).join("") + "</div>"
          + '<button type="button" class="a2-link" data-act="back">Back</button>';
      }
      function renderQuestion(){
        const qs = questions(), i = qIndex(), q = qs[i], a = state.answers[q.id];
        let h = progress(3 + i, "Question " + (3 + i) + " of " + total() + " · " + esc(q.eyebrow || opt().label))
          + '<div class="a2-head"><h1>' + q.title + "</h1></div>"
          + '<div class="a2-stack">' + q.opts.map(function(o, k){
              const on = a && !a.exact && String(a.v) === String(o[0]);
              return '<button type="button" class="a2-opt' + (on ? " on" : "") + '" data-pick="' + k + '"' + (on ? ' aria-pressed="true"' : "") + ">" + esc(o[1]) + "</button>";
            }).join("") + "</div>";
        if (q.exact) {
          const pct = q.exact === "pct";
          const val = a && a.exact ? (pct ? String(a.n) : commas(a.n)) : "";
          h += '<div class="a2-exact"><div class="a2-f"><label for="a2-exact">Know the exact number? Type it. (' + (pct ? "%" : "$") + ')</label>'
            + '<input id="a2-exact" type="text" inputmode="' + (pct ? "decimal" : "numeric") + '" autocomplete="off" data-exact="' + q.exact + '" value="' + esc(val) + '"></div>'
            + '<button type="button" class="a2-btn sm" data-act="exact">Next</button></div>';
        }
        if (q.why) h += '<div class="a2-why"><b>Why we ask.</b> ' + esc(q.why) + "</div>";
        if (q.note) h += '<p class="a2-note">' + esc(q.note) + "</p>";
        h += errorBlock() + '<button type="button" class="a2-link" data-act="back">Back</button>';
        return h;
      }
      function renderContact(){
        const p = plan(), c = state.contact;
        return progress(total(), "Your headline number")
          + '<div class="a2-card good"><div class="k">' + esc(p.headline.k) + '</div><div class="v" style="font-size:34px">' + esc(p.headline.v) + '</div><div class="t" style="font-size:14px">' + esc(p.headline.t) + "</div></div>"
          + '<div class="a2-head"><h1 style="font-size:1.5rem">Where should we send the <em>full plan</em>?</h1>'
          + '<p class="a2-sub">It shows whether the money makes sense, the most any offer should cost you, and which structure fits.</p></div>'
          + '<div class="a2-stack" style="gap:10px">'
          + '<div class="a2-f"><label for="a2-name">Your name</label><input id="a2-name" type="text" data-contact="name" autocomplete="name" value="' + esc(c.name) + '"></div>'
          + '<div class="a2-f"><label for="a2-business">Business name</label><input id="a2-business" type="text" data-contact="business" autocomplete="organization" value="' + esc(c.business) + '"></div>'
          + '<div class="a2-f"><label for="a2-email">Work email</label><input id="a2-email" type="email" data-contact="email" autocomplete="email" value="' + esc(c.email) + '"></div>'
          + '<div class="a2-f"><label for="a2-phone">Mobile phone</label><input id="a2-phone" type="tel" data-contact="phone" autocomplete="tel" value="' + esc(c.phone) + '"></div>'
          /* optional SMS consent, same wording as the other Pinewood forms */
          + '<label for="a2-sms" style="display:flex;gap:10px;align-items:flex-start;margin:14px 0 0;font-size:12.5px;line-height:1.5;font-weight:400;letter-spacing:0;text-transform:none;text-align:left;cursor:pointer;color:inherit"><input id="a2-sms" name="sms_consent" type="checkbox" data-sms="1"' + (c.sms ? " checked" : "") + ' style="flex:0 0 18px;width:18px;height:18px;min-width:18px;margin:1px 0 0;padding:0;accent-color:#1F3A2E;cursor:pointer"><span style="min-width:0;font:inherit;color:inherit">I agree to receive informational SMS messages from Pinewood Business Capital about consultation follow-ups and scheduling. Message and data rates may apply. Message frequency varies. Reply STOP to unsubscribe or HELP for help. Privacy Policy: <a href="https://www.pinewoodbusinesscapital.com/privacy-policy" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;overflow-wrap:anywhere">https://www.pinewoodbusinesscapital.com/privacy-policy</a> | Terms: <a href="https://www.pinewoodbusinesscapital.com/terms-and-conditions" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;overflow-wrap:anywhere">https://www.pinewoodbusinesscapital.com/terms-and-conditions</a></span></label>'
          + "</div>" + errorBlock()
          + '<button type="button" class="a2-btn" data-act="send"' + (state.sending ? " disabled" : "") + ">" + (state.sending ? "One moment..." : "Show my plan") + "</button>"
          + '<p class="a2-fine">Your plan opens next. One advisor from Pinewood follows up.</p>'
          + '<button type="button" class="a2-link" data-act="back">Back</button>';
      }
      function renderPlan(){
        const p = plan(), c = state.contact, no = p.verdict.kind === "no";
        const fits = [["bridge", "Bridge", "Short. Paid off when a known payment lands."], ["term", "Term", "Fixed schedule over a set number of months."], ["line", "Line", "Draw what you need. Pay on what you draw."]];
        let h = '<div class="a2-head"><div class="a2-eye g">Growth Audit · ' + esc(p.label) + "</div>"
          + "<h1>" + esc(c.business.trim() || "Your plan") + "</h1>"
          + '<p class="a2-sub" style="font-size:14px">Built from the answers you gave. Estimate, not an offer.</p></div>'
          + previewNote("Preview mode. Nothing was sent. On the live site your details go to the Pinewood team at this step.")
          + '<div class="a2-card ' + p.verdict.kind + '"><div class="k">' + esc(p.q) + '</div><div class="v" style="font-size:24px">' + esc(p.verdict.v) + '</div><div class="t">' + esc(p.verdict.t) + "</div></div>"
          + '<div class="a2-sec"><h2 class="a2-h">Your numbers</h2>' + rows(p.rows) + "</div>";
        if (no) {
          const look = p.model === "cover"
            ? ["A deposit or faster terms from your largest customer.", "Your bank, about the line you already have.", "A smaller amount tied to a signed contract or receivable."]
            : ["A smaller first step that pays back faster.", "Your pricing and margin on this work, before adding capacity.", "Longer-term financing from your bank for a move this size."];
          h += '<div class="a2-sec"><h2 class="a2-h">What we would look at first</h2>' + look.map(function(t){ return '<div class="a2-li"><span>' + t + "</span></div>"; }).join("") + "</div>"
            + '<div class="a2-stack"><button type="button" class="a2-btn" data-act="book">Talk it through with an advisor</button>'
            + '<button type="button" class="a2-link" data-act="change">Change my numbers</button></div>';
        } else {
          h += '<div class="a2-card key"><div class="k">Your ceiling</div><div class="v" style="font-size:30px">' + money(p.ceiling) + '</div><div class="t">' + esc(p.ceilingText) + "</div></div>";
          if (p.second) h += '<div class="a2-card plain"><div class="k">' + esc(p.second.k) + '</div><div class="v" style="font-size:24px">' + esc(p.second.v) + '</div><div class="t">' + esc(p.second.t) + "</div></div>";
          h += '<div class="a2-sec"><h2 class="a2-h">The structure that fits</h2><p class="a2-sub" style="font-size:14px">' + esc(p.fitSub) + "</p>"
            + fits.map(function(f){
                const on = f[0] === p.fit;
                return '<div class="a2-fit' + (on ? " on" : "") + '"><div class="n"><span>' + f[1] + "</span>" + (on ? "<i>Best fit</i>" : "") + '</div><div class="d">' + f[2] + "</div></div>";
              }).join("") + "</div>"
            + '<div class="a2-sec"><h2 class="a2-h">Still blank</h2><p class="a2-sub" style="font-size:14px">These 3 sections need 3 months of bank statements.</p>'
            + '<div class="a2-blank"><b>Deposit rhythm</b><span>When money lands, and how evenly.</span></div>'
            + '<div class="a2-blank"><b>Seasonal pattern</b><span>Your strong and slow months.</span></div>'
            + '<div class="a2-blank"><b>Capacity</b><span>What a lender would size you at.</span></div></div>'
            + '<div class="a2-sec"><h2 class="a2-h">Your next step</h2>'
            + '<button type="button" class="a2-next pri" data-act="apply"><b>Apply now</b><span>About 5 minutes. Your plan fills in most of it, and we review it before we call.</span></button>'
            + '<button type="button" class="a2-next" data-act="book"><b>Just book a call</b><span>10 minutes with one advisor. Apply after, if it makes sense.</span></button>'
            + '<button type="button" class="a2-link" data-act="change">Change my numbers</button></div>'
            + offerDoor();
        }
        return h + '<p class="a2-fine">Estimates from your answers. Not an offer or a commitment to fund. Questions? Call ' + PHONE + ".</p>";
      }
      function calendlySrc(){
        const c = state.contact, q = new URLSearchParams();
        q.set("embed_domain", HOSTNAME || "localhost"); q.set("embed_type", "Inline"); q.set("hide_gdpr_banner", "1");
        q.set("primary_color", "1f3a2e"); q.set("background_color", "fffbf3"); q.set("text_color", "1a1410");
        if (c.name.trim()) q.set("name", c.name.trim());
        if (c.email.trim()) q.set("email", c.email.trim());
        ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function(k){ if (UTM[k]) q.set(k, UTM[k]); });
        return CALENDLY_URL + "?" + q.toString();
      }
      function renderBook(){
        return '<div class="a2-head"><div class="a2-eye g">Just book a call</div><h1>Book your plan <em>review</em></h1>'
          + '<p class="a2-sub">10 minutes with one advisor. Your plan is already open on their screen, so you will not repeat yourself.</p></div>'
          + '<p class="a2-why" id="a2-booked" hidden><b>You are booked.</b> The confirmation is in your email. Want to get ahead of the call? Apply now and we will review it first.</p>'
          + (host.hasAttribute("data-no-embed")
              ? '<div class="a2-card plain"><div class="k">Calendar</div><div class="t">On the live site the Pinewood calendar shows right here, with the name and email already filled in. This preview cannot show another site inside the page.</div><a class="a2-btn" href="' + esc(CALENDLY_URL) + '" target="_blank" rel="noopener">Open the calendar</a></div>'
              : '<iframe class="a2-cal" title="Pick a time for your plan review" src="' + esc(calendlySrc()) + '" loading="lazy"></iframe>')
          + '<div class="a2-sec"><h2 class="a2-h">What happens next</h2>'
          + '<div class="a2-li"><b>1</b><span>We walk through your plan together.</span></div>'
          + '<div class="a2-li"><b>2</b><span>If it makes sense, you apply and send 3 months of statements. We fill in the blank sections of your audit.</span></div>'
          + '<div class="a2-li"><b>3</b><span>Real offers get laid out against your ceiling, all in one format.</span></div>'
          + '<div class="a2-li"><b>4</b><span>90 days after funding, we re-run your audit and look for a better structure.</span></div></div>'
          + '<div class="a2-stack"><button type="button" class="a2-next" data-act="apply"><b>Rather apply now?</b><span>About 5 minutes. Your plan fills in most of it.</span></button>'
          + '<button type="button" class="a2-link" data-act="plan">Back to my plan</button></div>';
      }
      function renderApplyPreview(){
        const d = prefill();
        return '<div class="a2-head"><div class="a2-eye g">Apply now</div><h1>Your <em>application</em> opens here</h1>'
          + '<p class="a2-sub">On the live site this button opens the Pinewood application with these details already filled in.</p></div>'
          + previewNote("Preview mode. The application did not open.")
          + rows([["First name", d.fn], ["Last name", d.ln], ["Email", d.em], ["Phone", d.ph], ["Business", d.biz], ["Monthly deposits", money(d.rev)], ["Amount", money(d.amt)], ["Money for", d.scn]])
          + '<button type="button" class="a2-link" data-act="plan">Back to my plan</button>';
      }
      function render(){
        const s = state.step;
        root.innerHTML = s === "split" ? renderSplit() : s === "option" ? renderOption() : s === "q" ? renderQuestion() : s === "contact" ? renderContact()
          : s === "plan" ? renderPlan() : s === "book" ? renderBook() : renderApplyPreview();
      }
      function go(step){
        state.step = step; state.error = "";
        render();
        try { host.scrollIntoView({ block: "start", behavior: "auto" }); } catch (_) {}
      }

      /* ---------- answers and navigation ---------- */
      function advance(){
        const qs = questions(), i = qIndex();
        if (i + 1 < qs.length) { state.qid = qs[i + 1].id; go("q"); } else go("contact");
      }
      function back(){
        const s = state.step;
        if (s === "option") return go("split");
        if (s === "q") { const qs = questions(), i = qIndex(); if (i > 0) { state.qid = qs[i - 1].id; return go("q"); } return go("option"); }
        if (s === "contact") { const qs = questions(); state.qid = qs[qs.length - 1].id; return go("q"); }
        go("plan");
      }
      function pick(k){
        const q = questions()[qIndex()], o = q.opts[k]; if (!o) return;
        state.answers[q.id] = { v: o[0], n: typeof o[0] === "number" ? o[0] : 0, label: o[1], exact: false };
        advance();
      }
      function exact(){
        const q = questions()[qIndex()], el = document.getElementById("a2-exact");
        const raw = el ? String(el.value).replace(/[^0-9.]/g, "") : "", n = parseFloat(raw);
        if (!raw || !isFinite(n) || (q.exact === "pct" && (n <= 0 || n > 100)) || (q.exact === "money" && q.id !== "incoming" && n <= 0)) {
          state.error = "Tap one of the choices, or type a number first."; render(); return;
        }
        if (q.code) {
          const code = n < 50000 ? "under_50k" : n < 100000 ? "50k_100k" : n <= 250000 ? "100k_250k" : "over_250k";
          state.answers[q.id] = { v: code, n: n, label: money(n), exact: true };
        } else {
          state.answers[q.id] = { v: n, n: n, label: q.exact === "pct" ? n + "%" : money(n), exact: true };
        }
        advance();
      }

      /* ---------- sending (once, at the contact step) ---------- */
      function prefill(){
        const c = state.contact, parts = c.name.trim().split(/\s+/), p = plan();
        return { src: "audit-v2", fn: parts[0] || "", ln: parts.slice(1).join(" "), em: c.email.trim(), ph: c.phone.trim(), biz: c.business.trim(),
          rev: Math.round(revenue()), amt: Math.round(p ? p.amount : 0), use: (opt() || {}).use || "", scn: (opt() || {}).label || "" };
      }
      function inputsList(){
        const out = [{ label: "Grow or cover", value: state.track === "grow" ? "Grow" : "Cover" }, { label: "Money for", value: opt().label }];
        questions().forEach(function(q){ const a = state.answers[q.id]; if (a) out.push({ label: plain(q.title), value: a.label }); });
        return out;
      }
      function utmBlock(){
        return "<hr><p><b>UTM attribution</b><br>" + (Object.keys(UTM).length ? Object.keys(UTM).map(function(k){ return esc(k) + ": " + esc(UTM[k]); }).join("<br>") : "(none, direct visit)") + "</p>";
      }
      function teamBody(full){
        const c = state.contact, p = plan(), a = state.answers;
        let h = "<h2>" + (full ? "Growth Audit — FULL SUBMISSION" : "New Get-Started lead") + " (audit v2)</h2>"
          + "<p><b>Name:</b> " + esc(c.name) + "<br><b>Business:</b> " + esc(c.business || "(not given)") + "<br><b>Email:</b> " + esc(c.email) + "<br><b>Phone:</b> " + esc(c.phone) + "<br><b>SMS consent:</b> " + (c.sms ? "Yes" : "No")
          + "<br><b>Monthly revenue:</b> " + money(revenue()) + (a.deposits && !a.deposits.exact ? " (from range: " + esc(a.deposits.label) + ")" : "") + "</p>"
          + "<p><b>Growth audit scenario:</b> " + esc((state.track === "grow" ? "Grow" : "Cover") + ": " + p.label) + "</p>"
          + "<p><b>Pre-screen:</b> deposits: " + esc(a.deposits.v) + " | positions: " + esc(a.positions.v) + " | defaults: " + esc(a.defaults.v) + " | tier: " + esc(tier()) + "</p>";
        if (full) {
          h += "<p><b>" + esc(p.q) + "</b> " + esc(p.verdict.v) + " " + esc(p.verdict.t) + "</p>"
            + "<p><b>" + esc(p.headline.k) + ":</b> " + esc(p.headline.v) + "<br><b>Ceiling shown:</b> " + money(p.ceiling) + "<br><b>Structure shown as best fit:</b> " + esc(p.fit) + "</p>"
            + "<table style=\"border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px\">" + p.rows.map(function(r){ return "<tr><td style=\"padding:4px 10px;border:1px solid #E4DED1\">" + esc(r[0]) + "</td><td style=\"padding:4px 10px;border:1px solid #E4DED1;text-align:right\">" + esc(r[1]) + "</td></tr>"; }).join("") + "</table>";
        }
        h += "<hr><pre style='font-family:monospace;background:#f5f2ec;padding:12px;border-radius:6px;white-space:pre-wrap'>" + esc(inputsList().map(function(x){ return "  • " + x.label + ": " + x.value; }).join("\n")) + "</pre>"
          + "<p style='color:#857a6c;font-size:.85em'>Source: Growth Audit v2 (" + esc(location.pathname) + ")</p>";
        return h + utmBlock();
      }
      function post(leadType, subject, html){
        return fetch(WIX_FUNCTION_URL, { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lead_type: leadType, subject: subject, html_body: html, reply_to: state.contact.email.trim(), fields: Object.assign({}, UTM), attachments: [] }) });
      }
      function sendAll(){
        const c = state.contact, p = plan(), a = state.answers, rev = Math.round(revenue());
        const scenario = p.label, name = c.name.trim();
        const who = name + " — " + scenario;
        /* 1. team emails, same lead types and subject prefixes as the first audit */
        const mails = post("landing-partial", "[Get-Started] " + who, teamBody(false))
          .then(function(){ return post("landing-full", "[Get-Started — Full Submission] " + who + " (" + p.headline.v + ")", teamBody(true)); })
          .catch(function(e){ console.warn("[" + TAG + "] team email failed:", e); });
        /* 2. Zapier hook, same shape as the first audit plus the calculator's pre-screen fields */
        try {
          let audit = JSON.stringify({ version: "v2", track: state.track, scenario: scenario, scenario_title: (state.track === "grow" ? "Grow: " : "Cover: ") + scenario,
            headline_title: p.headline.k, headline_sub: p.headline.t, amount: Math.round(p.headlineAmount || 0), capital: Math.round(p.amount || 0),
            stats: p.stats, narrative: [p.verdict.v + " " + p.verdict.t, p.ceilingText, p.fitSub], inputs: inputsList(),
            verdict: p.verdict.kind, ceiling: Math.round(p.ceiling || 0), structure: p.fit });
          audit = btoa(unescape(encodeURIComponent(audit)));
          const parts = name.split(/\s+/);
          const payload = { source: "audit", audit_version: "v2", lead_type: "Full", qualified: rev >= QUAL_MIN, revenue: rev,
            prescreen_tier: tier(), meta_lead: metaLead(),
            fields: { prescreen_deposits: a.deposits.v, prescreen_positions: a.positions.v, prescreen_weekly_pull: "", prescreen_defaults: a.defaults.v, prescreen_tier: tier(),
              audit_track: state.track, audit_option: scenario, audit_amount: Math.round(p.amount || 0), audit_headline: p.headline.v, audit_ceiling: Math.round(p.ceiling || 0), audit_verdict: p.verdict.kind, audit_structure: p.fit },
            first_name: parts[0] || "", last_name: parts.slice(1).join(" "), email: c.email.trim(), phone: c.phone.trim(), sms_consent: c.sms ? "Yes" : "No", company: c.business.trim(),
            scenario: scenario, event_id: eventId(), page: location.pathname, utms: UTM, audit_data: audit };
          const opts = { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(payload) };
          if (opts.body.length < 60000) opts.keepalive = true;
          const go = function(){ return fetch(LEAD_URL, opts); };
          go().then(function(r){ if (r.status === 502) return go(); }).catch(function(){});
        } catch (e) { console.warn("[" + TAG + "] hook failed:", e); }
        /* 3. Meta Lead event, same gate as the calculator */
        try {
          if (!window.__pwMetaLeadFired && metaLead()) {
            window.__pwMetaLeadFired = true;
            if (typeof window.fbq === "function") window.fbq("track", "Lead", { content_name: "qualified_lead", content_category: "audit", value: rev, currency: "USD" }, { eventID: eventId() });
          }
        } catch (_) {}
        /* 4. LinkedIn conversion */
        try { if (typeof window.lintrk === "function") window.lintrk("track", { conversion_id: LINTRK_ID }); } catch (_) {}
        return mails;
      }
      function submit(){
        if (state.sending) return;
        const c = state.contact, bad = [];
        if (c.name.trim().length < 2) bad.push("name");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) bad.push("email");
        if (c.phone.replace(/[^0-9]/g, "").length < 10) bad.push("phone");
        if (bad.length) {
          state.error = "Please add your name, a valid email and a mobile number so your plan has somewhere to go.";
          render();
          bad.forEach(function(k){ const f = document.getElementById("a2-" + k); if (f) f.classList.add("bad"); });
          const first = document.getElementById("a2-" + bad[0]); if (first) first.focus();
          return;
        }
        try { sessionStorage.setItem("__pwLanding", JSON.stringify({ name: c.name.trim(), email: c.email.trim(), scenario: opt().label })); } catch (_) {}
        if (PREVIEW || state.sent || window.__PW_AUDIT2_SENT) { state.sent = true; go("plan"); return; }
        state.sending = true; state.sent = true; window.__PW_AUDIT2_SENT = true; render();
        /* Best effort, like the first audit: never block the merchant from seeing the plan. */
        const done = function(){ state.sending = false; go("plan"); };
        const timer = setTimeout(done, 2500);
        sendAll().then(function(){ clearTimeout(timer); if (state.sending) done(); });
      }
      function apply(){
        const d = prefill();
        try { sessionStorage.setItem("__pwPrefill", JSON.stringify(d)); } catch (_) {}
        if (PREVIEW) { go("apply"); return; }
        location.href = APPLY_URL;
      }
      function onBooked(){
        if (state.booked) return;
        state.booked = true;
        const n = document.getElementById("a2-booked"); if (n) n.hidden = false;
        if (PREVIEW) return;
        const c = state.contact;
        post("landing-booked", "[Get-Started] Call booked — " + c.name.trim() + (c.business.trim() ? " (" + c.business.trim() + ")" : ""),
          "<h2>Plan review booked (audit v2)</h2><p><b>Name:</b> " + esc(c.name) + "<br><b>Business:</b> " + esc(c.business || "(not given)") + "<br><b>Email:</b> " + esc(c.email) + "<br><b>Phone:</b> " + esc(c.phone) + "</p><p>The time is on the Calendly calendar.</p>" + utmBlock())
          .catch(function(){});
      }
      window.addEventListener("message", function(ev){
        try {
          if (!/^https:\/\/([a-z0-9-]+\.)?calendly\.com$/.test(ev.origin || "")) return;
          if (ev.data && ev.data.event === "calendly.event_scheduled") onBooked();
        } catch (_) {}
      });

      /* ---------- events ---------- */
      let lastTap = 0;
      host.addEventListener("click", function(ev){
        const t = ev.target && ev.target.closest ? ev.target.closest("[data-track],[data-option],[data-pick],[data-act]") : null;
        if (!t || !host.contains(t)) return;
        /* The Wix wrapper can deliver one tap 2 or 3 times. Take the first only. */
        const now = Date.now(); if (now - lastTap < 350) return; lastTap = now;
        if (t.hasAttribute("data-track")) { state.track = t.getAttribute("data-track"); state.option = ""; return go("option"); }
        if (t.hasAttribute("data-option")) {
          const k = t.getAttribute("data-option");
          if (k !== state.option) { const keep = {}; ["deposits", "positions", "defaults"].forEach(function(id){ if (state.answers[id]) keep[id] = state.answers[id]; }); state.answers = keep; }
          state.option = k; state.qid = questions()[0].id; return go("q");
        }
        if (t.hasAttribute("data-pick")) return pick(parseInt(t.getAttribute("data-pick"), 10));
        const act = t.getAttribute("data-act");
        if (act === "back") back();
        else if (act === "exact") exact();
        else if (act === "send") submit();
        else if (act === "apply") apply();
        else if (act === "book") go("book");
        else if (act === "plan") go("plan");
        else if (act === "change") { state.qid = questions()[0].id; go("q"); }
      });
      host.addEventListener("input", function(ev){
        const t = ev.target; if (!t || !t.getAttribute) return;
        const ck = t.getAttribute("data-contact");
        if (ck) { state.contact[ck] = t.value; t.classList.remove("bad"); return; }
        if (t.getAttribute("data-sms")) { state.contact.sms = !!t.checked; return; }
        if (t.getAttribute("data-exact") === "money") t.value = commas(t.value);
      });
      host.addEventListener("keydown", function(ev){
        if (ev.key !== "Enter" || !ev.target || !ev.target.getAttribute) return;
        if (ev.target.getAttribute("data-exact")) { ev.preventDefault(); exact(); }
        else if (ev.target.getAttribute("data-contact")) { ev.preventDefault(); submit(); }
      });

      render();
      console.log("[" + TAG + "] mounted" + (PREVIEW ? " (preview mode)" : ""));
    }
  }

  customElements.define(TAG, PinewoodAuditV2);
})();
