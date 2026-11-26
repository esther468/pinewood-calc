/* pinewood-offer-check — Wix Custom Element (Offer Check intake page)
 *
 * A merchant enters every funding offer they already have. Nothing is
 * calculated or shown to them. On submit the offers are emailed to the
 * Pinewood team through the same Velo function the calculator uses, and
 * the merchant sees a plain confirmation screen.
 *
 * Self-contained: no images, no dependencies. Fonts come from Google Fonts.
 * On github.io / localhost the page runs in PREVIEW mode and sends nothing.
 */
(function(){
  if (typeof customElements === "undefined") return;
  if (customElements.get("pinewood-offer-check")) return;

  const TAG = "pinewood-offer-check";
  const WIX_FUNCTION_URL = "https://www.pinewoodbusinesscapital.com/_functions/calculatorLead";
  const FONT_HREF = "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=Inter+Tight:wght@400;500;600&display=swap";
  const MAX_OFFERS = 10;
  const PHONE = "213-410-0410";

  const HOSTNAME = (location.hostname || "").toLowerCase();
  const PREVIEW = !HOSTNAME || /(^|\.)github\.io$/.test(HOSTNAME) || HOSTNAME === "localhost" || HOSTNAME === "127.0.0.1";

  const T = TAG;
  const CSS = [
    T + "{--bg:#F5F2EC;--surface:#FFFBF3;--ink:#1A1410;--ink-2:#433A31;--mute:#6B6156;--line:#E4DED1;--field:#D8D1C2;--accent:#1F3A2E;--accent-ink:#0B2418;--accent-soft:#E7EEE8;--err:#C23B22;--warn-bg:#F4EAD1;--warn-ink:#5A3F0A;--warn-line:#D9C9A0;display:block;background:var(--bg);color:var(--ink);font-family:'Inter Tight',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.5;-webkit-font-smoothing:antialiased}",
    T + " *," + T + " *::before," + T + " *::after{box-sizing:border-box}",
    T + " .oc-wrap{max-width:760px;margin:0 auto;padding:40px 28px 72px;display:flex;flex-direction:column;gap:28px}",
    T + " .oc-prog{display:flex;flex-direction:column;gap:8px}",
    T + " .oc-prog-top{display:flex;justify-content:space-between;gap:12px;font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}",
    T + " .oc-bar{height:4px;background:var(--line);border-radius:99px;overflow:hidden}",
    T + " .oc-bar i{display:block;height:4px;background:var(--accent);border-radius:99px;transition:width .35s cubic-bezier(.22,1,.36,1)}",
    T + " .oc-step{display:flex;flex-direction:column;gap:24px}",
    T + " .oc-head{display:flex;flex-direction:column;gap:12px}",
    T + " h1," + T + " h2{font-family:'Fraunces','Instrument Serif',Georgia,serif;font-weight:600;letter-spacing:-.015em;color:var(--ink);margin:0}",
    T + " h1{font-size:clamp(2rem,6vw,2.9rem);line-height:1.06}",
    T + " h2{font-size:1.4rem;line-height:1.15}",
    T + " h1 em{font-style:italic;font-weight:500;color:var(--accent)}",
    T + " .oc-sub{margin:0;font-size:1.1rem;color:var(--ink-2);max-width:56ch}",
    T + " .oc-list{display:flex;flex-direction:column;gap:20px}",
    T + " .oc-card{background:var(--surface);border:1px solid var(--line);border-radius:6px;padding:22px;display:flex;flex-direction:column;gap:16px;box-shadow:0 1px 0 rgba(26,20,16,.02),0 12px 32px -16px rgba(26,20,16,.16)}",
    T + " .oc-card-top{display:flex;justify-content:space-between;align-items:center;gap:12px}",
    T + " .oc-row{display:flex;flex-wrap:wrap;gap:16px}",
    T + " .oc-f{flex:1 1 200px;min-width:0;display:flex;flex-direction:column;gap:6px}",
    T + " .oc-f.wide{flex:1 1 280px}",
    T + " label{font-size:14px;font-weight:500;color:var(--ink-2)}",
    T + " .oc-in{position:relative}",
    T + " .oc-in.money::before{content:'$';position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--mute);pointer-events:none}",
    T + " .oc-in.money input{padding-left:26px}",
    T + " input," + T + " select," + T + " textarea{font:inherit;font-size:16px;color:var(--ink);background:#FFFFFF;border:1px solid var(--field);border-radius:6px;padding:11px 12px;width:100%;min-height:46px;margin:0;font-variant-numeric:tabular-nums;-webkit-appearance:none;appearance:none}",
    T + " select{background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5 6 6.5 11 1.5' fill='none' stroke='%23433A31' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:right 12px center;padding-right:34px}",
    T + " textarea{min-height:76px;resize:vertical}",
    T + " input::placeholder," + T + " textarea::placeholder{color:#8A8074;opacity:1}",
    T + " input:focus," + T + " select:focus," + T + " textarea:focus{outline:2px solid var(--accent);outline-offset:1px;border-color:var(--accent)}",
    T + " input.oc-bad{border-color:var(--err)}",
    T + " button{font:inherit;cursor:pointer;margin:0}",
    T + " button:focus-visible," + T + " a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}",
    T + " .oc-btn{display:inline-flex;align-items:center;justify-content:center;background:var(--accent);color:#FFFFFF;border:1px solid var(--accent);border-radius:6px;padding:14px 26px;font-weight:600;font-size:1.05rem;min-height:50px;text-decoration:none;transition:background .15s}",
    T + " .oc-btn:hover{background:var(--accent-ink)}",
    T + " .oc-btn[disabled]{opacity:.6;cursor:default}",
    T + " .oc-btn.ghost{background:transparent;color:var(--accent)}",
    T + " .oc-btn.ghost:hover{background:var(--accent-soft)}",
    T + " .oc-add{background:transparent;border:1px dashed var(--accent);color:var(--accent);border-radius:6px;padding:14px;font-weight:600;min-height:50px;width:100%}",
    T + " .oc-add:hover{background:var(--accent-soft)}",
    T + " .oc-link{background:none;border:none;color:var(--mute);text-decoration:underline;font-size:14px;min-height:44px;padding:0 8px}",
    T + " .oc-nav{display:flex;flex-wrap:wrap;align-items:center;gap:16px}",
    T + " .oc-micro{font-size:14px;color:var(--mute)}",
    T + " .oc-err{margin:0;background:#FBEDE9;border:1px solid #E7B9AE;color:#8A2413;border-radius:6px;padding:12px 14px;font-size:15px}",
    T + " .oc-note{margin:0;background:var(--warn-bg);border:1px solid var(--warn-line);color:var(--warn-ink);border-radius:6px;padding:12px 14px;font-size:15px}",
    T + " .oc-next{display:flex;gap:14px}",
    T + " .oc-next b{font-family:'Fraunces',Georgia,serif;font-weight:600;color:var(--accent);min-width:14px}",
    T + " .oc-fine{margin:0;font-size:13px;color:var(--mute);max-width:70ch}",
    T + " [hidden]{display:none !important}",
    "@media (max-width:600px){" + T + " .oc-wrap{padding:28px 18px 56px;gap:22px}" + T + " .oc-card{padding:18px}" + T + " .oc-nav{flex-direction:column-reverse;align-items:stretch}" + T + " .oc-btn{width:100%}}",
    "@media (prefers-reduced-motion:reduce){" + T + " .oc-bar i{transition:none}}"
  ].join("\n");

  const FREQS = ["Daily", "Weekly", "Every 2 weeks", "Monthly"];
  const UNITS = ["Days", "Weeks", "Months"];
  const OFFER_KEYS = ["lender", "amount", "fees", "payback", "payment", "term", "prepay", "other"];

  function esc(s){
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function num(s){
    const v = parseFloat(String(s == null ? "" : s).replace(/[^0-9.]/g, ""));
    return isFinite(v) ? v : 0;
  }
  function money(n){ return "$" + Math.round(n).toLocaleString("en-US"); }
  function commas(s){
    const d = String(s || "").replace(/[^0-9]/g, "");
    return d ? parseInt(d, 10).toLocaleString("en-US") : "";
  }
  function utms(){
    try {
      const out = {};
      const q = new URLSearchParams(location.search || "");
      ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid", "li_fat_id"].forEach(function(k){
        const v = q.get(k); if (v) out[k] = v;
      });
      if (Object.keys(out).length) return out;
      const s = sessionStorage.getItem("__pwUtm");
      return s ? JSON.parse(s) : {};
    } catch (_) { return {}; }
  }

  class PinewoodOfferCheck extends HTMLElement {
    connectedCallback(){
      if (this.__loaded) return;
      this.__loaded = true;
      const host = this;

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

      let seq = 0;
      function blank(){
        return { id: ++seq, lender: "", amount: "", fees: "", payback: "", payment: "", freq: "Weekly", term: "", unit: "Weeks", prepay: "", other: "" };
      }
      const state = { step: 1, offers: [blank()], contact: { name: "", business: "", email: "", phone: "" }, sending: false, error: "" };

      const root = document.createElement("div");
      root.className = "oc-wrap";
      host.appendChild(root);

      function field(o, key, label, opts){
        opts = opts || {};
        const id = "oc-" + key + "-" + o.id;
        const cls = "oc-f" + (opts.wide ? " wide" : "");
        const attrs = ' id="' + id + '" data-oid="' + o.id + '" data-key="' + key + '" autocomplete="off"';
        let control;
        if (opts.area) {
          control = "<textarea" + attrs + ' rows="2" placeholder="' + esc(opts.ph || "") + '">' + esc(o[key]) + "</textarea>";
        } else if (opts.money) {
          control = '<div class="oc-in money"><input type="text" inputmode="numeric" data-money="1"' + attrs + ' value="' + esc(o[key]) + '" placeholder="' + esc(opts.ph || "") + '"></div>';
        } else {
          control = '<input type="text"' + (opts.numeric ? ' inputmode="decimal"' : "") + attrs + ' value="' + esc(o[key]) + '" placeholder="' + esc(opts.ph || "") + '">';
        }
        return '<div class="' + cls + '"><label for="' + id + '">' + label + "</label>" + control + "</div>";
      }
      function select(o, key, label, list){
        const id = "oc-" + key + "-" + o.id;
        return '<div class="oc-f"><label for="' + id + '">' + label + '</label><select id="' + id + '" data-oid="' + o.id + '" data-key="' + key + '">'
          + list.map(function(x){ return "<option" + (o[key] === x ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></div>";
      }
      function offerCard(o, i){
        return '<div class="oc-card" data-card="' + o.id + '">'
          + '<div class="oc-card-top"><h2>Offer ' + (i + 1) + "</h2>"
          + (state.offers.length > 1 ? '<button type="button" class="oc-link" data-remove="' + o.id + '" aria-label="Remove offer ' + (i + 1) + '">Remove</button>' : "")
          + "</div>"
          + '<div class="oc-row">' + field(o, "lender", "Lender or funder name", { ph: "Who is this offer from? Or just Offer " + (i + 1), wide: true }) + "</div>"
          + '<div class="oc-row">'
          + field(o, "amount", "Funding amount", { money: true, ph: "100,000" })
          + field(o, "fees", "Fees taken out upfront", { money: true, ph: "2,000" })
          + field(o, "payback", "Total payback", { money: true, ph: "135,000" })
          + "</div>"
          + '<div class="oc-row">'
          + field(o, "payment", "Payment amount", { money: true, ph: "2,600" })
          + select(o, "freq", "How often", FREQS)
          + "</div>"
          + '<div class="oc-row">'
          + field(o, "term", "Term (how long)", { numeric: true, ph: "52" })
          + select(o, "unit", "Term is in", UNITS)
          + "</div>"
          + '<div class="oc-row">' + field(o, "prepay", "Prepay discounts", { ph: "Any discount for paying off early", wide: true }) + "</div>"
          + '<div class="oc-row">' + field(o, "other", "Any other benefits or options", { area: true, ph: "Renewal terms, more capital later, different payment choices", wide: true }) + "</div>"
          + "</div>";
      }
      function progress(label, pct){
        return '<div class="oc-prog"><div class="oc-prog-top"><span>' + label + "</span><span>" + pct + '% complete</span></div><div class="oc-bar"><i style="width:' + pct + '%"></i></div></div>';
      }
      function errorBlock(){
        return state.error ? '<p class="oc-err" role="alert">' + esc(state.error) + "</p>" : "";
      }

      function render(){
        let h = "";
        if (state.step === 1) {
          h += progress("Step 1 · Your offers", 33)
            + '<div class="oc-step"><div class="oc-head"><h1>See what your offers <em>really cost</em></h1>'
            + '<p class="oc-sub">Enter each funding offer you have on the table. Fill in what you know and leave the rest blank. An advisor reviews the numbers and sends you a side by side breakdown.</p></div>'
            + '<div class="oc-list">' + state.offers.map(offerCard).join("") + "</div>"
            + (state.offers.length < MAX_OFFERS ? '<button type="button" class="oc-add" data-act="add">+ Add another offer</button>' : "")
            + errorBlock()
            + '<div class="oc-nav"><button type="button" class="oc-btn" data-act="next">Continue</button>'
            + '<span class="oc-micro">No sign-up, no credit pull. Your offers go to an advisor, not a lender.</span></div></div>';
        } else if (state.step === 2) {
          const c = state.contact;
          h += progress("Step 2 · Your details", 66)
            + '<div class="oc-step"><div class="oc-head"><h1>Where should we send your <em>comparison</em>?</h1>'
            + '<p class="oc-sub">We use your details only to send your breakdown and so an advisor can follow up if you want a deeper look.</p></div>'
            + '<div class="oc-card"><div class="oc-row">'
            + '<div class="oc-f wide"><label for="oc-c-name">Your name</label><input type="text" id="oc-c-name" data-contact="name" autocomplete="name" value="' + esc(c.name) + '"></div>'
            + '<div class="oc-f wide"><label for="oc-c-business">Business name</label><input type="text" id="oc-c-business" data-contact="business" autocomplete="organization" value="' + esc(c.business) + '"></div>'
            + '</div><div class="oc-row">'
            + '<div class="oc-f wide"><label for="oc-c-email">Work email</label><input type="email" id="oc-c-email" data-contact="email" autocomplete="email" value="' + esc(c.email) + '"></div>'
            + '<div class="oc-f wide"><label for="oc-c-phone">Mobile phone</label><input type="tel" id="oc-c-phone" data-contact="phone" autocomplete="tel" value="' + esc(c.phone) + '"></div>'
            + "</div></div>"
            + errorBlock()
            + '<div class="oc-nav"><button type="button" class="oc-btn ghost" data-act="back"' + (state.sending ? " disabled" : "") + ">Back</button>"
            + '<button type="button" class="oc-btn" data-act="send"' + (state.sending ? " disabled" : "") + ">" + (state.sending ? "Sending..." : "Send my offers") + "</button></div></div>";
        } else {
          const n = filledOffers().length;
          h += progress("Done", 100)
            + '<div class="oc-step"><div class="oc-head"><h1>Offers <em>received</em></h1>'
            + '<p class="oc-sub">We have your ' + n + (n === 1 ? " offer" : " offers") + ". Your breakdown arrives by email as a PDF once an advisor has reviewed the numbers.</p></div>"
            + (PREVIEW ? '<p class="oc-note">Preview mode. Nothing was sent. On the live site this step emails the offers to the Pinewood team.</p>' : "")
            + '<div class="oc-card"><h2>What happens next</h2>'
            + '<div class="oc-next"><b>1</b><span>An advisor checks each offer for total cost, cash flow load, and terms worth a second look.</span></div>'
            + '<div class="oc-next"><b>2</b><span>You receive a side by side PDF with every term laid out.</span></div>'
            + '<div class="oc-next"><b>3</b><span>If we can do better than what you have, we will show you that offer next to the others.</span></div></div>'
            + '<div class="oc-nav"><a class="oc-btn" href="https://www.pinewoodbusinesscapital.com/new-calc">Open the calculator</a>'
            + '<span class="oc-micro">Questions? Call ' + PHONE + ".</span></div></div>";
        }
        h += '<p class="oc-fine">Your comparison is an estimate based on the figures you enter. It is not an offer of credit. Always confirm final terms against the actual contract.</p>';
        root.innerHTML = h;
      }

      function go(step){
        state.step = step; state.error = "";
        render();
        try { host.scrollIntoView({ block: "start", behavior: "auto" }); } catch (_) {}
      }
      function findOffer(id){
        for (let i = 0; i < state.offers.length; i++) if (String(state.offers[i].id) === String(id)) return state.offers[i];
        return null;
      }
      function isFilled(o){
        return OFFER_KEYS.some(function(k){ return String(o[k]).trim() !== ""; });
      }
      function filledOffers(){ return state.offers.filter(isFilled); }

      host.addEventListener("input", function(ev){
        const t = ev.target;
        if (!t || !t.getAttribute) return;
        const ck = t.getAttribute("data-contact");
        if (ck) { state.contact[ck] = t.value; t.classList.remove("oc-bad"); return; }
        const o = findOffer(t.getAttribute("data-oid")), key = t.getAttribute("data-key");
        if (!o || !key) return;
        if (t.getAttribute("data-money")) t.value = commas(t.value);
        o[key] = t.value;
      });
      host.addEventListener("change", function(ev){
        const t = ev.target;
        if (!t || !t.getAttribute) return;
        const o = findOffer(t.getAttribute("data-oid")), key = t.getAttribute("data-key");
        if (o && key) o[key] = t.value;
      });
      host.addEventListener("click", function(ev){
        const t = ev.target && ev.target.closest ? ev.target.closest("[data-act],[data-remove]") : null;
        if (!t || !host.contains(t)) return;
        const rid = t.getAttribute("data-remove");
        if (rid) {
          state.offers = state.offers.filter(function(o){ return String(o.id) !== String(rid); });
          state.error = ""; render(); return;
        }
        const act = t.getAttribute("data-act");
        if (act === "add") {
          if (state.offers.length < MAX_OFFERS) {
            const o = blank(); state.offers.push(o); state.error = ""; render();
            const f = document.getElementById("oc-lender-" + o.id); if (f) f.focus();
          }
        } else if (act === "next") {
          if (!filledOffers().length) { state.error = "Add at least one offer before continuing."; render(); return; }
          go(2);
        } else if (act === "back") {
          if (!state.sending) go(1);
        } else if (act === "send") {
          submit();
        }
      });

      function validContact(){
        const c = state.contact;
        const bad = [];
        if (!c.name.trim()) bad.push("name");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) bad.push("email");
        return bad;
      }

      function teamEmailHtml(list){
        const c = state.contact, u = utms();
        const td = 'style="padding:6px 10px;border:1px solid #E4DED1;text-align:right;white-space:nowrap"';
        const th = 'style="padding:6px 10px;border:1px solid #E4DED1;text-align:left;background:#F5F2EC"';
        function row(label, fn){
          return "<tr><th " + th + ">" + label + "</th>" + list.map(function(o, i){ return "<td " + td + ">" + fn(o, i) + "</td>"; }).join("") + "</tr>";
        }
        function given(v, pre){ v = String(v).trim(); return v ? esc((pre || "") + v) : "(not given)"; }
        function calc(o){
          const amount = num(o.amount), fees = num(o.fees), payback = num(o.payback), payment = num(o.payment);
          const net = amount > 0 ? amount - fees : 0;
          return { amount: amount, fees: fees, payback: payback, payment: payment, net: net,
            cost: (payback > 0 && net > 0) ? payback - net : 0 };
        }
        let h = "<h2>Offer Check submission</h2>"
          + "<p><b>Name:</b> " + esc(c.name) + "<br><b>Business:</b> " + given(c.business) + "<br><b>Email:</b> " + esc(c.email) + "<br><b>Phone:</b> " + given(c.phone) + "<br><b>Offers entered:</b> " + list.length + "</p>"
          + "<h3>What the client entered</h3>"
          + '<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">'
          + row("", function(o, i){ return "<b>Offer " + (i + 1) + "</b>"; })
          + row("Lender / label", function(o){ return given(o.lender); })
          + row("Funding amount", function(o){ return given(o.amount, "$"); })
          + row("Upfront fees", function(o){ return given(o.fees, "$"); })
          + row("Total payback", function(o){ return given(o.payback, "$"); })
          + row("Payment", function(o){ return String(o.payment).trim() ? esc("$" + o.payment + " " + o.freq.toLowerCase()) : "(not given)"; })
          + row("Term", function(o){ return String(o.term).trim() ? esc(o.term + " " + o.unit.toLowerCase()) : "(not given)"; })
          + row("Prepay discounts", function(o){ return given(o.prepay); })
          + row("Other benefits or options", function(o){ return given(o.other); })
          + "</table>"
          + "<h3>Quick math (internal, not shown to the client)</h3>"
          + '<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">'
          + row("", function(o, i){ return "<b>Offer " + (i + 1) + "</b>"; })
          + row("Cash received after fees", function(o){ const k = calc(o); return k.net > 0 ? money(k.net) : "n/a"; })
          + row("Total cost", function(o){ const k = calc(o); return k.cost > 0 ? money(k.cost) : "n/a"; })
          + row("Cost per $1 received", function(o){ const k = calc(o); return k.cost > 0 ? Math.round(k.cost / k.net * 100) + " cents" : "n/a"; })
          + row("Factor rate", function(o){ const k = calc(o); return (k.payback > 0 && k.amount > 0) ? (k.payback / k.amount).toFixed(2) : "n/a"; })
          + row("Number of payments", function(o){ const k = calc(o); return (k.payback > 0 && k.payment > 0) ? String(Math.round(k.payback / k.payment)) : "n/a"; })
          + "</table>"
          + "<p>The client saw a confirmation screen only. No report was shown.</p>"
          + "<hr><p><b>Source:</b> Offer Check page (" + esc(location.pathname) + ")<br><b>UTM attribution</b><br>"
          + (Object.keys(u).length ? Object.keys(u).map(function(k){ return esc(k) + ": " + esc(u[k]); }).join("<br>") : "(none, direct visit)") + "</p>";
        return h;
      }

      async function submit(){
        if (state.sending) return;
        const bad = validContact();
        if (bad.length) {
          state.error = "Please add your name and a valid email so we know where to send your comparison.";
          render();
          bad.forEach(function(k){ const f = document.getElementById("oc-c-" + k); if (f) f.classList.add("oc-bad"); });
          const first = document.getElementById("oc-c-" + bad[0]); if (first) first.focus();
          return;
        }
        const list = filledOffers();
        if (!list.length) { go(1); return; }
        if (PREVIEW) { go(3); return; }
        state.sending = true; state.error = ""; render();
        let ok = false;
        try {
          const c = state.contact;
          const who = c.business.trim() || c.name.trim();
          const resp = await fetch(WIX_FUNCTION_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              lead_type: "offer-check",
              subject: "[Offer Check] " + who + " (" + list.length + (list.length === 1 ? " offer)" : " offers)"),
              html_body: teamEmailHtml(list),
              reply_to: c.email.trim(),
              fields: Object.assign({ source: "offer-check", name: c.name.trim(), business: c.business.trim(), email: c.email.trim(), phone: c.phone.trim(), offer_count: String(list.length) }, utms()),
              attachments: []
            })
          });
          ok = !!resp.ok;
        } catch (e) {
          console.error("[" + TAG + "] send failed:", e);
        }
        state.sending = false;
        if (ok) { go(3); }
        else {
          state.error = "We could not send your offers. Please try again, or call " + PHONE + " and we will take them by phone.";
          render();
        }
      }

      render();
      console.log("[" + TAG + "] mounted" + (PREVIEW ? " (preview mode)" : ""));
    }
  }

  customElements.define(TAG, PinewoodOfferCheck);
})();
