/* pinewood-landing — Wix Custom Element (/get-started landing page) */
(function(){
  if (typeof customElements === "undefined") return;
  if (customElements.get("pinewood-landing")) return;

  /* ============================================================
   * Top-level helpers — LinkedIn conversion + applicant auto-report.
   * Live in outer JS scope (NOT inside the embedded `const code`
   * string) so nested single quotes in font-family etc. don't
   * clash with the outer string's quoting.
   * ============================================================ */
  const PW_LINTRK_LANDING = 28037452;
  window.pwFireLinkedInLanding = function(){
    try {
      if (typeof window.lintrk === "function") {
        window.lintrk("track", { conversion_id: PW_LINTRK_LANDING });
        console.log("[pinewood-landing] LinkedIn conversion fired:", PW_LINTRK_LANDING);
        return;
      }
      let t = 0;
      const iv = setInterval(function(){
        t++;
        if (typeof window.lintrk === "function") {
          window.lintrk("track", { conversion_id: PW_LINTRK_LANDING });
          console.log("[pinewood-landing] LinkedIn conversion fired (delayed):", PW_LINTRK_LANDING);
          clearInterval(iv);
        } else if (t > 40) {
          console.warn("[pinewood-landing] window.lintrk never loaded");
          clearInterval(iv);
        }
      }, 250);
    } catch (e) { console.error("[pinewood-landing] lintrk error:", e); }
  };
  window.pwCaptureUtmsLanding = function(){
    try {
      const q = new URLSearchParams(window.location.search || "");
      const out = {};
      ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","gclid","fbclid","li_fat_id"].forEach(function(k){
        const v = q.get(k); if (v) out[k] = v;
      });
      if (Object.keys(out).length) { try { sessionStorage.setItem("__pwUtm", JSON.stringify(out)); } catch(_){} return out; }
      try { const s = sessionStorage.getItem("__pwUtm"); if (s) return JSON.parse(s); } catch(_){}
      return out;
    } catch (_) { return {}; }
  };
  function _pwEsc(s){ return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function _pwFmt(n){ n = Number(n||0); if(!isFinite(n)) return ""; return "$" + Math.round(n).toLocaleString("en-US"); }
  window.pwSendApplicantReportLanding = async function(name, email, scenarioName, result){
    if (!email) return;
    const fname = String(name || "").split(" ")[0] || "there";
    const amount = (result && result.amount) ? _pwFmt(result.amount) : "";
    const rTitle = (result && result.rTitle) ? String(result.rTitle) : "";
    const narrative = (result && result.narrative) ? String(result.narrative) : "";
    const utms = window.pwCaptureUtmsLanding();
    const html = ''
      + '<div style="background:#F5F2EC;padding:32px 20px;font-family:\'Inter Tight\',\'Helvetica Neue\',Arial,sans-serif;color:#1A1410">'
      + '<div style="max-width:560px;margin:0 auto;background:#FFFBF3;border-radius:14px;padding:34px 28px;box-shadow:0 8px 24px -12px rgba(26,20,16,.14)">'
      + '<div style="font-family:\'Fraunces\',Georgia,serif;font-size:26px;line-height:1.15;font-weight:600;letter-spacing:-.01em;color:#1F4A32">Your Pinewood Growth Audit</div>'
      + '<p style="margin:14px 0 20px;font-size:15px;line-height:1.55">Hi ' + _pwEsc(fname) + ', here is a copy of your audit result.</p>'
      + '<div style="border:1px solid #E4DFD6;border-radius:12px;padding:20px;background:#F5F2EC">'
      + '<div style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#6B6558;font-weight:700">Bottleneck identified</div>'
      + '<div style="font-family:\'Fraunces\',Georgia,serif;font-size:22px;font-weight:600;color:#1F4A32;margin-top:6px">' + _pwEsc(scenarioName || "Growth bottleneck") + '</div>'
      + (amount ? '<div style="margin-top:14px;font-size:14px"><b>' + _pwEsc(rTitle) + ':</b> ' + _pwEsc(amount) + '</div>' : '')
      + '</div>'
      + (narrative ? '<div style="margin-top:20px;font-size:14px;line-height:1.55">' + narrative + '</div>' : '')
      + '<div style="margin-top:24px;padding:18px;background:#1F4A32;border-radius:12px;color:#FFFBF3">'
      + '<div style="font-family:\'Fraunces\',Georgia,serif;font-size:18px;font-weight:600">Your next step</div>'
      + '<p style="margin:8px 0 14px;font-size:14px;line-height:1.5;color:rgba(255,251,243,.85)">See real capital costs & terms for this plan in about 60 seconds — no credit pull, no obligation.</p>'
      + '<a href="https://www.pinewoodbusinesscapital.com/new-calc" style="display:inline-block;background:#FFFBF3;color:#1F4A32;text-decoration:none;padding:11px 20px;border-radius:8px;font-weight:600;font-size:14px">Open the calculator &rarr;</a>'
      + '</div>'
      + '<hr style="border:none;border-top:1px solid #E4DFD6;margin:26px 0 14px">'
      + '<div style="font-size:12px;color:#6B6558;line-height:1.5">Pinewood Business Capital &middot; Reply to this email to speak with an advisor.</div>'
      + '</div></div>';
    try {
      await fetch("/_functions/calculatorLead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_type: "applicant_report_audit",
          subject: "Your Pinewood Growth Audit result",
          html_body: html,
          to_override: email,
          reply_to: "esther@pinewoodbusinesscapital.com",
          fields: Object.assign({ report_kind: "audit", scenario: scenarioName }, utms),
          attachments: []
        })
      });
    } catch (err) { console.error("[pinewood-landing] applicant report failed:", err); }
  };


  const TAG = "pinewood-landing";

  const CSS = `pinewood-landing *, pinewood-landing *::before, pinewood-landing *::after {box-sizing:border-box;margin:0;padding:0}pinewood-landing {
  --bg:#F5F2EC; --surface:#FFFBF3;
  --ink:#1A1410; --ink-2:#433A31; --mute:#857A6C;
  --line:#E4DED1; --line-2:#EDE7DA;
  --accent:#1F3A2E; --accent-ink:#0B2418; --accent-soft:#E7EEE8;
  --warn-bg:#F4EAD1; --warn-ink:#5A3F0A; --warn-line:#D9C9A0;
  --radius:6px; --radius-sm:4px; --radius-xs:3px;
  --shadow:0 1px 0 rgba(26,20,16,.02), 0 12px 32px -16px rgba(26,20,16,.16);
  --f-sans:'Inter Tight', system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
  --f-display:'Fraunces','Instrument Serif', Georgia, serif;
  --letter-display:-0.015em;
}pinewood-landing, pinewood-landing {background:var(--bg);font-size:16px}pinewood-landing {font-family:var(--f-sans);color:var(--ink);-webkit-font-smoothing:antialiased;line-height:1.5;text-rendering:optimizeLegibility}h1, h2, h3 {font-family:var(--f-display);font-weight:600;letter-spacing:var(--letter-display);line-height:1.08;color:var(--ink)}h1 em, h2 em, h3 em {font-style:italic;color:var(--accent);font-weight:500}.site-head {position:sticky;top:0;z-index:30;background:color-mix(in oklab,var(--bg) 86%,transparent);backdrop-filter:saturate(180%) blur(10px);-webkit-backdrop-filter:saturate(180%) blur(10px);border-bottom:1px solid var(--line)}.site-head .inner {max-width:1080px;margin:0 auto;padding:13px 28px;display:flex;align-items:center;gap:10px}
@media(max-width:600px){.site-head .inner {padding:11px 18px}}.brand {display:flex;align-items:center;gap:10px}.brand .mark {width:30px;height:30px;border-radius:7px;background:var(--accent);display:flex;align-items:center;justify-content:center;flex-shrink:0}.brand .mark svg {width:17px;height:17px;stroke:#fff;stroke-width:1.7;fill:none;stroke-linecap:round;stroke-linejoin:round}.brand .nm {font-family:var(--f-display);font-weight:600;font-size:1.05rem;letter-spacing:-0.01em;color:var(--ink)}.spacer {flex:1}.callbtn {display:inline-flex;align-items:center;gap:7px;text-decoration:none;color:var(--accent-ink);background:var(--accent-soft);border:1px solid color-mix(in oklab, var(--accent) 22%, var(--line));padding:8px 14px;border-radius:99px;font-size:.86rem;font-weight:600;transition:.15s;white-space:nowrap}.callbtn:hover {background:color-mix(in oklab, var(--accent) 12%, white);border-color:var(--accent)}.callbtn svg {width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round}.callbtn .lbl {color:var(--mute);font-weight:500}
@media(max-width:480px){.callbtn .lbl {display:none}}.view {display:none;animation:fadeUp .4s ease both}.view.active {display:block}
@keyframes fadeUp{from {opacity:0;transform:translateY(8px)}to {opacity:1;transform:none}}.wrap {max-width:1080px;margin:0 auto;padding:0 28px}
@media(max-width:600px){.wrap {padding:0 18px}}.hero {text-align:center;padding:44px 0 8px}
@media(max-width:600px){.hero {padding:40px 0 4px}}.hero h1 {font-size:clamp(2.7rem, 8vw, 4.6rem);line-height:1.0;font-weight:600}.hero .sub {font-size:1.12rem;color:var(--ink-2);max-width:50ch;margin:22px auto 0;line-height:1.55}.hero .sub b {color:var(--ink);font-weight:600}.hero .micro {margin-top:12px;font-size:.92rem;color:var(--mute);font-weight:500}.hero .micro b {color:var(--accent);font-weight:600}.trustrow {display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:20px 30px;margin:34px auto 0}.tpilot {display:inline-flex;align-items:center;gap:11px}.tpilot .tp-word {display:inline-flex;align-items:center;gap:8px;font-family:var(--f-sans);font-weight:700;font-size:1.55rem;letter-spacing:-0.025em;color:#191919}.tpilot .tp-word .tpstar {width:27px;height:27px;fill:#00B67A}.tp-boxes {display:inline-flex;gap:3px}.tp-box {width:33px;height:33px;background:#00B67A;display:flex;align-items:center;justify-content:center;border-radius:1px}.tp-box svg {width:21px;height:21px;fill:#fff}.bbb {display:inline-flex;height:54px;border-radius:6px;overflow:hidden;font-family:var(--f-sans);border:1px solid #0B5A6E;box-shadow:0 2px 8px -4px rgba(26,20,16,.3)}.bbb .l {display:flex;align-items:center;gap:10px;background:#0B5A6E;padding:0 16px}.bbb .sh {width:25px;height:27px;background:#fff;color:#0B5A6E;display:flex;align-items:center;justify-content:center;font-family:var(--f-display);font-weight:700;font-size:1rem;line-height:1;clip-path:polygon(50% 0,100% 15%,100% 58%,50% 100%,0 58%,0 15%)}.bbb .t {color:#fff;font-weight:800;font-size:1.5rem;letter-spacing:.01em}.bbb .r {display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;padding:0 17px;line-height:1}.bbb .r .ap {color:#0B5A6E;font-weight:800;font-size:1.4rem;letter-spacing:-0.01em}.bbb .r .rt {color:#0B5A6E;font-size:.56rem;letter-spacing:.16em;font-weight:700;margin-top:3px}.fpill {display:inline-flex;align-items:center;gap:11px;background:var(--surface);border:1px solid var(--line);border-radius:9px;padding:9px 16px;box-shadow:0 8px 22px -14px rgba(26,20,16,.4)}.fpill .clk {width:32px;height:32px;border-radius:50%;background:var(--accent-soft);color:var(--accent);display:flex;align-items:center;justify-content:center;flex-shrink:0}.fpill .clk svg {width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.fpill .ft {line-height:1.25}.fpill .ft b {display:block;font-weight:700;font-size:.95rem;color:var(--ink)}.fpill .ft span {font-size:.8rem;color:var(--mute)}.fork {display:grid;grid-template-columns:1fr 1fr;gap:18px;max-width:880px;margin:52px auto 0}
@media(max-width:720px){.fork {grid-template-columns:1fr;margin-top:40px}}.fcard {border-radius:var(--radius);padding:30px 28px;display:flex;flex-direction:column;text-align:left;border:1px solid var(--line);background:var(--surface);transition:.2s;cursor:pointer}.fcard:hover {transform:translateY(-3px);box-shadow:0 20px 46px -24px rgba(26,20,16,.45);border-color:color-mix(in oklab,var(--accent) 40%,var(--line))}.fcard:focus-visible {outline:none;box-shadow:0 0 0 3px var(--accent-soft),0 0 0 4px var(--accent)}.fcard .fe {font-size:.72rem;text-transform:uppercase;letter-spacing:.13em;font-weight:700;color:var(--mute)}.fcard h3 {font-size:1.6rem;line-height:1.1;margin-top:11px;letter-spacing:-0.01em}.fcard p {color:var(--ink-2);font-size:.96rem;line-height:1.55;margin-top:11px;flex:1}.fbtn {margin-top:22px;display:inline-flex;align-items:center;gap:8px;font-family:var(--f-sans);font-weight:600;font-size:.96rem;padding:12px 22px;border-radius:var(--radius-sm);border:1px solid var(--accent);background:transparent;color:var(--accent);width:fit-content;transition:.18s}.fbtn .arr {transition:transform .2s}.fcard:hover .fbtn {background:var(--accent);color:#fff}.fcard:hover .fbtn .arr {transform:translateX(3px)}.fcard.primary {background:var(--accent);border-color:var(--accent)}.fcard.primary .fe {color:rgba(255,255,255,.65)}.fcard.primary h3 {color:#fff}.fcard.primary h3 em {color:#CFE3D5}.fcard.primary p {color:rgba(255,255,255,.85)}.fcard.primary .fbtn {background:#fff;color:var(--accent-ink);border-color:#fff}.fcard.primary:hover {box-shadow:0 22px 50px -22px rgba(15,42,27,.7)}.fcard.primary:hover .fbtn {background:var(--accent-soft);color:var(--accent-ink)}.fork-foot {text-align:center;margin:26px auto 0;font-size:.85rem;color:var(--mute)}.fork-foot b {color:var(--ink);font-weight:600}.fcard .fe b {font-weight:800;color:var(--accent)}.fcard h3 b {font-weight:800}.fcard.primary h3 b {color:#fff;font-weight:800}.fbtn b {font-weight:800}.backbar {max-width:1040px;margin:0 auto;padding:16px 0 0;display:flex;align-items:center}.backlink {background:none;border:none;font:inherit;font-size:.9rem;color:var(--mute);cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:6px 4px}.backlink:hover {color:var(--accent)}.pw {max-width:1040px;margin:0 auto;padding:8px 28px 40px;display:flex;flex-direction:column;gap:14px}
@media(max-width:600px){.pw {padding:8px 18px 28px;gap:12px}}.prog {display:flex;flex-direction:column;gap:8px}.prog-meta {display:flex;justify-content:space-between;font-size:.72em;color:var(--mute)}.prog-meta b {color:var(--ink);font-weight:600}.prog-track {height:3px;background:var(--line);border-radius:2px;overflow:hidden}.prog-fill {height:100%;background:var(--accent);border-radius:2px;transition:width .5s cubic-bezier(.2,.8,.2,1);width:0%}.page {display:none;flex-direction:column;gap:14px;animation:fadeUp .35s ease both}.page.active {display:flex}.eyebrow {font-size:.88em;font-weight:700;text-transform:uppercase;color:var(--accent);letter-spacing:.14em}.lede {color:var(--ink-2);max-width:62ch;margin-top:10px;font-size:1.15em}.lede b {color:var(--accent);font-weight:600}.qhead {font-size:1.85em;font-weight:600;font-family:var(--f-display);letter-spacing:-0.01em;line-height:1.2;color:var(--ink)}.card {background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:18px 20px}
@media(max-width:600px){.card {padding:14px 16px}}.fld {display:flex;flex-direction:column;gap:5px}.fld + .fld {margin-top:14px}.fld label {font-size:.72em;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);font-weight:600}.input-wrap {position:relative;display:flex;align-items:center}.input-wrap .pre, .input-wrap .suf {position:absolute;color:var(--mute);font-size:.92em;font-weight:500;pointer-events:none}.input-wrap .pre {left:12px}.input-wrap .suf {right:12px}.fld input, .fld select {width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:var(--radius-xs);background:var(--surface);color:var(--ink);font:inherit;font-size:.95em;transition:border-color .15s, box-shadow .15s;outline:none;font-variant-numeric:tabular-nums}.input-wrap.has-pre input {padding-left:24px}.input-wrap.has-suf input {padding-right:30px}.fld input::placeholder {color:var(--mute);opacity:.55}.fld input:focus, .fld select:focus {border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}.fld select {appearance:none;cursor:pointer;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='none' stroke='%23857A6C' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' d='M1 1l4 4 4-4'/></svg>");background-repeat:no-repeat;background-position:right 12px center}.helper {font-size:.76em;color:var(--mute);margin-top:3px;line-height:1.4}.choice-grid {display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:560px){.choice-grid {grid-template-columns:1fr}}.choice {text-align:left;display:flex;gap:18px;align-items:center;padding:24px 22px;border:1px solid var(--line);background:var(--surface);border-radius:var(--radius);cursor:pointer;transition:.18s;font:inherit;color:var(--ink);position:relative}.choice:hover {border-color:color-mix(in oklab, var(--accent) 45%, var(--line));box-shadow:0 10px 26px -16px rgba(26,20,16,.4);transform:translateY(-2px)}.choice:focus-visible {outline:none;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}.choice .ico {flex-shrink:0;width:40px;height:40px;border-radius:8px;background:color-mix(in oklab, var(--accent) 10%, white);color:var(--accent);display:flex;align-items:center;justify-content:center}.choice .ico svg {width:21px;height:21px;stroke:currentColor;stroke-width:1.7;fill:none;stroke-linecap:round;stroke-linejoin:round}.choice .nm {font-family:var(--f-display);font-size:1.4em;font-weight:600;letter-spacing:-0.01em;line-height:1.2;color:var(--ink)}.choice .tg {color:var(--ink-2);font-size:.98em;margin-top:4px;line-height:1.4}.choice .arr {position:absolute;top:15px;right:15px;color:var(--mute);transition:.18s;opacity:0}.choice:hover .arr {opacity:1;transform:translateX(2px);color:var(--accent)}.choice .arr svg {width:16px;height:16px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}.btn {display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 20px;border-radius:var(--radius-sm);font:inherit;font-weight:600;font-size:.95em;cursor:pointer;border:1px solid transparent;transition:transform .15s, box-shadow .2s, background .15s;width:100%}.btn-primary {background:var(--accent);color:#fff;border-color:var(--accent)}.btn-primary:hover {background:var(--accent-ink);border-color:var(--accent-ink);transform:translateY(-1px)}.btn-primary:disabled {opacity:.4;cursor:not-allowed;transform:none}.btn-ghost {background:transparent;color:var(--ink-2);border-color:var(--line)}.btn-ghost:hover {border-color:var(--ink);color:var(--ink)}.btn-mega {padding:15px 24px;font-size:1.02em;font-weight:700;letter-spacing:-.01em;background:var(--accent);color:#fff;border-color:var(--accent);box-shadow:0 4px 14px -6px color-mix(in oklab, var(--accent) 50%, transparent)}.btn-mega:hover {background:var(--accent-ink);border-color:var(--accent-ink);transform:translateY(-1px)}.btn .arr {transition:transform .2s;font-size:1.05em}.btn:hover .arr {transform:translateX(3px)}.nav-row {display:grid;grid-template-columns:auto 1fr;gap:10px;margin-top:4px}
@media(max-width:520px){.nav-row {grid-template-columns:1fr}}.nav-row .btn-ghost {width:auto;padding-left:18px;padding-right:18px}
@media(max-width:520px){.nav-row .btn-ghost {width:100%}}.hz-rh {background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:26px 22px;text-align:center;position:relative;overflow:hidden}.hz-rh::before {content:"";position:absolute;left:0;right:0;top:0;height:3px;background:var(--accent)}.hz-rh .eyebrow {display:block;margin-bottom:10px}.hz-rh .ttl {font-family:var(--f-display);font-size:1.05em;font-weight:500;color:var(--ink-2)}.hz-rh .amt {font-family:var(--f-display);font-size:clamp(2.4rem, 6vw, 3.4rem);font-weight:600;letter-spacing:-0.02em;line-height:1;color:var(--accent);margin:10px 0 6px;font-variant-numeric:tabular-nums}.hz-rh .sub {font-size:.86em;color:var(--mute);max-width:48ch;margin:0 auto}.hz-rh .sub b {color:var(--ink);font-weight:600}.stat-row {display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:480px){.stat-row {grid-template-columns:1fr}}.stat {background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-sm);padding:14px 16px;border-left:3px solid var(--accent)}.stat .n {font-family:var(--f-display);font-size:1.55em;font-weight:600;letter-spacing:-0.01em;color:var(--ink);font-variant-numeric:tabular-nums;line-height:1}.stat .l {font-size:.74em;color:var(--mute);text-transform:uppercase;letter-spacing:.06em;font-weight:600;margin-top:6px}.narrative {background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:18px 20px;font-size:.96em;color:var(--ink-2);line-height:1.6}.narrative p + p {margin-top:12px}.narrative b {color:var(--ink);font-weight:600}.narrative .accent {color:var(--accent);font-weight:700}.warn {background:var(--warn-bg);border:1px solid var(--warn-line);color:var(--warn-ink);border-radius:var(--radius-sm);padding:11px 14px;font-size:.86em;font-weight:500;display:flex;gap:9px;align-items:flex-start}.warn svg {flex-shrink:0;width:16px;height:16px;stroke:currentColor;stroke-width:1.8;fill:none;margin-top:2px}.cta-block {background:var(--accent-soft);border:1px solid color-mix(in oklab, var(--accent) 18%, var(--line));border-radius:var(--radius);padding:20px}.cta-block .ctah {font-family:var(--f-display);font-weight:600;font-size:1.1em;color:var(--accent-ink);letter-spacing:-0.01em}.cta-block .ctas {font-size:.86em;color:var(--ink-2);margin-top:5px;margin-bottom:14px;line-height:1.45}.cta-block .ctas b {color:var(--accent-ink);font-weight:600}.disclaim {font-size:.76em;color:var(--mute);text-align:center;margin-top:4px;line-height:1.5;padding:0 6px}.restart {background:none;border:none;color:var(--mute);font:inherit;font-size:.82em;cursor:pointer;text-decoration:underline;text-underline-offset:2px;display:block;margin:0 auto;padding:6px}.restart:hover {color:var(--ink)}.offer-wrap {max-width:760px;margin:0 auto;padding:8px 28px 40px;display:flex;flex-direction:column;gap:14px}
@media(max-width:600px){.offer-wrap {padding:8px 18px 28px}}.offer-head .eyebrow {display:block}.offer-head h2 {font-size:1.5em;margin-top:6px}.offer-pills {display:flex;flex-wrap:wrap;gap:8px 10px;margin-top:12px}.opill {display:inline-flex;align-items:center;gap:6px;background:var(--accent-soft);color:var(--accent-ink);border:1px solid color-mix(in oklab,var(--accent) 16%,var(--line));border-radius:99px;padding:6px 12px;font-size:.8rem;font-weight:600}.opill svg {width:13px;height:13px;stroke:var(--accent);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.ce-frame-wrap {background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;box-shadow:var(--shadow);position:relative}#calcFrame {width:100%;height:780px;border:0;display:block}
@media(max-width:600px){#calcFrame {height:700px}}.ce-loading {position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--mute);font-size:.86em;gap:9px;background:var(--surface)}.ce-loading .spin {width:16px;height:16px;border:2px solid var(--line);border-top-color:var(--accent);border-radius:50%;animation:spin .8s linear infinite}
@keyframes spin{to {transform:rotate(360deg)}}.site-foot {border-top:1px solid var(--line);background:var(--surface);margin-top:48px}.site-foot .inner {max-width:1080px;margin:0 auto;padding:30px 28px 14px;display:flex;flex-wrap:wrap;gap:22px 52px}
@media(max-width:600px){.site-foot .inner {padding:24px 18px 12px;gap:18px 34px}}.site-foot .col {min-width:150px}.site-foot .col .h {font-family:var(--f-sans);font-weight:600;font-size:.72em;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);margin-bottom:9px}.site-foot .col a, .site-foot .col .li {display:block;color:var(--ink-2);font-size:.88em;text-decoration:none;line-height:1.9}.site-foot .col a:hover {color:var(--accent)}.site-foot .col.brandcol .li {color:var(--ink);font-family:var(--f-display);font-weight:600;font-size:1.05em}.site-foot .cr {max-width:1080px;margin:0 auto;padding:12px 28px 28px;font-size:.74em;color:var(--mute);line-height:1.6}
@media(max-width:600px){.site-foot .cr {padding:12px 18px 24px}}

/* ===== Pinewood fluid-interface polish (landing) ===== */
pinewood-landing{--pw-ease:cubic-bezier(.22,1,.36,1);--pw-focus:#1F3A2E;--pw-err:#C23B22}
pinewood-landing .btn,pinewood-landing .btn-mega,pinewood-landing .fbtn{transition:transform .22s var(--pw-ease),box-shadow .3s var(--pw-ease),background-color .2s var(--pw-ease),border-color .2s var(--pw-ease),color .2s var(--pw-ease),opacity .2s var(--pw-ease) !important}
pinewood-landing .btn:active:not(:disabled),pinewood-landing .btn-mega:active:not(:disabled),pinewood-landing .fbtn:active{transform:scale(.97) !important;transition-duration:.08s !important}
pinewood-landing .fcard,pinewood-landing .choice,pinewood-landing .backlink,pinewood-landing .restart{transition:transform .25s var(--pw-ease),box-shadow .3s var(--pw-ease),border-color .2s var(--pw-ease),background-color .2s var(--pw-ease),color .2s var(--pw-ease) !important}
pinewood-landing .fcard:active,pinewood-landing .choice:active{transform:scale(.985) !important;transition-duration:.08s !important}
pinewood-landing .btn:focus-visible,pinewood-landing .btn-mega:focus-visible,pinewood-landing a:focus-visible,pinewood-landing button:focus-visible{outline:2px solid var(--pw-focus) !important;outline-offset:3px !important}
pinewood-landing .fld input:focus-visible{outline:none !important;border-color:var(--pw-focus) !important;box-shadow:0 0 0 3px rgba(31,58,46,.18) !important}
pinewood-landing .fld input{transition:border-color .2s var(--pw-ease),background-color .2s var(--pw-ease),box-shadow .2s var(--pw-ease) !important}
@keyframes pw-step-fwd{from{opacity:0;transform:translate3d(0,14px,0)}to{opacity:1;transform:none}}
pinewood-landing .page,pinewood-landing .view{animation:pw-step-fwd .42s var(--pw-ease) both !important}
pinewood-landing #lgErr{border-radius:12px !important;animation:pw-step-fwd .3s var(--pw-ease) both}
pinewood-landing h1,pinewood-landing h2,pinewood-landing h3{text-wrap:balance}
pinewood-landing p,pinewood-landing li{text-wrap:pretty}
@media (hover:none){pinewood-landing .fcard:hover,pinewood-landing .choice:hover,pinewood-landing .btn-primary:hover{transform:none !important}}
@media (prefers-reduced-motion:reduce){
  pinewood-landing *,pinewood-landing *::before,pinewood-landing *::after{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important}
  pinewood-landing .spin,pinewood-landing .ce-loading .spin{animation-duration:1s !important;animation-iteration-count:infinite !important}
  pinewood-landing .btn:active:not(:disabled){transform:none !important}
}
@media (prefers-contrast:more){pinewood-landing .fld input,pinewood-landing .fcard,pinewood-landing .choice{border-color:#4A4A4A !important}}

`;
  const BODY_HTML = `

<!-- ===================== HOME ===================== -->
<section class="view active" id="v-home">
  <div class="wrap">
    <div class="hero">
      <h1>Capital, <em>simplified.</em></h1>
      <p class="sub">Funding in your account by tomorrow — <b>one fixed cost, no surprise fees</b>. Pre-qualify in 30 seconds on a soft credit pull.</p>
      <p class="micro">No equity · No credit hit · <b>Your FICO doesn't move</b></p>

      <div class="trustrow">
        <div class="tpilot">
          <span class="tp-word"><svg class="tpstar" viewBox="0 0 24 24"><polygon points="12,2 15.1,8.6 22,9.3 16.8,14 18.3,21 12,17.4 5.7,21 7.2,14 2,9.3 8.9,8.6"/></svg>Trustpilot</span>
          <span class="tp-boxes">
            <span class="tp-box"><svg viewBox="0 0 24 24"><polygon points="12,2 15.1,8.6 22,9.3 16.8,14 18.3,21 12,17.4 5.7,21 7.2,14 2,9.3 8.9,8.6"/></svg></span>
            <span class="tp-box"><svg viewBox="0 0 24 24"><polygon points="12,2 15.1,8.6 22,9.3 16.8,14 18.3,21 12,17.4 5.7,21 7.2,14 2,9.3 8.9,8.6"/></svg></span>
            <span class="tp-box"><svg viewBox="0 0 24 24"><polygon points="12,2 15.1,8.6 22,9.3 16.8,14 18.3,21 12,17.4 5.7,21 7.2,14 2,9.3 8.9,8.6"/></svg></span>
            <span class="tp-box"><svg viewBox="0 0 24 24"><polygon points="12,2 15.1,8.6 22,9.3 16.8,14 18.3,21 12,17.4 5.7,21 7.2,14 2,9.3 8.9,8.6"/></svg></span>
            <span class="tp-box"><svg viewBox="0 0 24 24"><polygon points="12,2 15.1,8.6 22,9.3 16.8,14 18.3,21 12,17.4 5.7,21 7.2,14 2,9.3 8.9,8.6"/></svg></span>
          </span>
        </div>
        <div class="bbb">
          <div class="l"><span class="sh">B</span><span class="t">BBB</span></div>
          <div class="r"><span class="ap">A+</span><span class="rt">RATING</span></div>
        </div>
        <div class="fpill">
          <span class="clk"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>
          <span class="ft"><b>Funded fast</b><span>Most deals in 24h</span></span>
        </div>
      </div>
    </div>

    <!-- THE FORK -->
    <div class="fork">
      <div class="fcard" id="forkSim" tabindex="0" role="button" aria-label="Free growth audit">
        <span class="fe"><b>Free</b> Growth Audit · 60 seconds</span>
        <h3>See what you're <em>leaving on the table</em></h3>
        <p>Find out how much revenue your single biggest bottleneck is quietly costing you every month — and exactly what it takes to unlock it.</p>
        <span class="fbtn">Start my <b>FREE</b> Growth Audit <span class="arr">→</span></span>
      </div>
      <div class="fcard primary" id="forkOffer" tabindex="0" role="button" aria-label="Get a free offer">
        <span class="fe">Know your number?</span>
        <h3>Get a <b>FREE</b> offer — <em>terms in 30s</em></h3>
        <p>Tell us your revenue and how much you need. See real terms instantly — one fixed cost, no equity, no credit hit, funds in 24 hours.</p>
        <span class="fbtn">Get my <b>FREE</b> offer <span class="arr">→</span></span>
      </div>
    </div>
    <p class="fork-foot">Either path ends the same way: <b>a clear offer with every term laid out.</b></p>
  </div>
</section>

<!-- ===================== SIMULATOR ===================== -->
<section class="view" id="v-sim">
  <div class="backbar"><button class="backlink" id="simBack">← Back to start</button></div>
  <div class="pw">
    <div class="prog">
      <div class="prog-meta"><span id="progLabel">Step 1 · Find the leak</span><span><b id="progPct">0</b>% complete</span></div>
      <div class="prog-track"><div class="prog-fill" id="progFill"></div></div>
    </div>

    <section class="page active" id="page1">
      <div>
        <div class="eyebrow">Growth Audit</div>
        <h2 class="qhead" style="margin-top:8px;font-size:1.5em">Where is growth getting stuck right now?</h2>
        <p class="lede" style="font-size:.92em">Pick your single biggest bottleneck. No sign-up, no credit pull.</p>
      </div>
      <div class="card"><div class="choice-grid" id="choiceGrid"></div></div>
    </section>

    <section class="page" id="page2">
      <div>
        <div class="eyebrow" id="qEyebrow">Pathway</div>
        <h2 class="qhead" id="qTitle" style="margin-top:8px;font-size:1.4em"></h2>
        <p class="lede" id="qSub" style="font-size:.92em"></p>
      </div>
      <div class="card" id="qFields"></div>
      <div class="nav-row">
        <button class="btn btn-ghost" id="qBack">← Back</button>
        <button class="btn btn-primary" id="qNext">See my analysis <span class="arr">→</span></button>
      </div>
      <p class="disclaim">Your inputs stay on this page. Figures are directional estimates to frame a conversation — not an offer of credit.</p>
    </section>


    <section class="page" id="page2b">
      <div>
        <div class="eyebrow">Almost there</div>
        <h2 class="qhead" style="margin-top:8px;font-size:1.4em">Where should we send your analysis?</h2>
        <p class="lede" style="font-size:.92em">We use your name and email <b>only</b> to send you a copy of your tailored analysis — and so an advisor can follow up if you want a deeper look. No spam, no credit pull, no sign-up.</p>
      </div>
      <div class="card">
        <div class="fld">
          <label for="lgName">Your name</label>
          <div class="input-wrap"><input id="lgName" type="text" placeholder="Jane Smith" autocomplete="name"></div>
        </div>
        <div class="fld">
          <label for="lgEmail">Work email</label>
          <div class="input-wrap"><input id="lgEmail" type="email" placeholder="jane@yourcompany.com" autocomplete="email"></div>
        </div>
        <div class="fld">
          <label for="lgPhone">Mobile phone</label>
          <div class="input-wrap"><input id="lgPhone" type="tel" placeholder="(213) 555-0142" autocomplete="tel"></div>
        </div>
        <label for="smsOk" style="display:flex;gap:10px;align-items:flex-start;margin:14px 0 0;font-size:12.5px;line-height:1.5;font-weight:400;letter-spacing:0;text-transform:none;text-align:left;cursor:pointer;color:inherit"><input id="smsOk" name="sms_consent" type="checkbox" style="flex:0 0 18px;width:18px;height:18px;min-width:18px;margin:1px 0 0;padding:0;accent-color:#1F3A2E;cursor:pointer"><span style="min-width:0;font:inherit;color:inherit">I agree to receive informational SMS messages from Pinewood Business Capital about consultation follow-ups and scheduling. Message and data rates may apply. Message frequency varies. Reply STOP to unsubscribe or HELP for help. Privacy Policy: <a href="https://www.pinewoodbusinesscapital.com/privacy-policy" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;overflow-wrap:anywhere">https://www.pinewoodbusinesscapital.com/privacy-policy</a> | Terms: <a href="https://www.pinewoodbusinesscapital.com/terms-and-conditions" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;overflow-wrap:anywhere">https://www.pinewoodbusinesscapital.com/terms-and-conditions</a></span></label>
        <div id="lgErr" style="color:var(--warn-ink);background:var(--warn-bg);border:1px solid var(--warn-line);border-radius:var(--radius-xs);padding:8px 12px;font-size:.85em;margin-top:12px;display:none"></div>
      </div>
      <div class="nav-row">
        <button class="btn btn-ghost" id="lgBack">← Back</button>
        <button class="btn btn-primary" id="lgNext">See my analysis <span class="arr">→</span></button>
      </div>
      <p class="disclaim">Your inputs and contact stay private. We email a copy of your analysis to the address above; an advisor may follow up if you ask.</p>
    </section>

    <section class="page" id="page3">
      <div class="hz-rh">
        <span class="eyebrow" id="rEyebrow">Your analysis</span>
        <div class="ttl" id="rTitle"></div>
        <div class="amt" id="rAmount">$0</div>
        <div class="sub" id="rSub"></div>
      </div>
      <div class="stat-row" id="rStats"></div>
      <div id="rWarn"></div>
      <div class="narrative" id="rNarrative"></div>
      <div class="cta-block">
        <div class="ctah">Your next step</div>
        <div class="ctas" id="rCtaSub"></div>
        <button class="btn btn-mega" id="rCta">See my offer &amp; terms <span class="arr">→</span></button>
      </div>
      <button class="restart" id="rRestart">↺ Run a different scenario</button>
    </section>
  </div>
</section>

<footer></footer>


`;
  const FONT_LINKS = [];

  class _PinewoodLanding extends HTMLElement {
    connectedCallback() {
      if (this.__loaded) return;
      this.__loaded = true;
      const host = this;

      // Neutralise Wix's --custom-element-height across ancestors and
      // collapse any clearly-broken huge ancestor (same trick as homepage).
      function neutraliseHeightVar(){
        let el = host;
        let depth = 0;
        while (el && depth++ < 20) {
          try { el.style.setProperty("--custom-element-height", "0px", "important"); } catch (_) {}
          el = el.parentElement;
        }
        let p = host.parentElement;
        let d = 0;
        while (p && d++ < 20) {
          try {
            const cs = getComputedStyle(p);
            const ht = parseFloat(cs.height);
            const mh = parseFloat(cs.minHeight);
            const mt = parseFloat(cs.marginTop);
            const rowsStr = cs.gridTemplateRows || "";
            const rowsHuge = /(\d{6,})px/.test(rowsStr);
            const broken = (ht && Math.abs(ht) > 100000) || (mh && mh > 100000) || rowsHuge || (mt && Math.abs(mt) > 100000);
            if (broken) {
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
      const tick = () => { neutraliseHeightVar(); if (++ticks < 30) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      try {
        const obs = new MutationObserver(neutraliseHeightVar);
        obs.observe(host, { attributes: true, attributeFilter: ["style"] });
        if (host.parentElement) obs.observe(host.parentElement, { attributes: true, attributeFilter: ["style"] });
      } catch (_) {}

      // Inject font <link> tags into document.head (once)
      FONT_LINKS.forEach(href => {
        if (!document.head.querySelector(`link[href="${href}"]`)) {
          const l = document.createElement("link");
          l.rel = "stylesheet"; l.href = href;
          document.head.appendChild(l);
        }
      });

      // Inject scoped CSS into host
      const style = document.createElement("style");
      style.textContent = CSS;
      host.appendChild(style);

      // Hide the landing pages own sticky header — Wix already renders a site nav above.
      // Also remove the empty footer placeholder.
      const cleanup = document.createElement("style");
      cleanup.textContent = TAG + " .site-head { display: none !important; } " + TAG + " footer { display: none !important; }"
        // ============================================================
        // Mobile — SIMPLE & EASY. Strip noise. Big hero, two clean
        // cards stacked, generous space. Nothing else.
        // ============================================================
        + " @media (max-width:600px){"
        // ---------- HIDE NOISE ----------
        + "  " + TAG + " .trustrow{display:none !important}"
        + "  " + TAG + " .fork-foot{display:none !important}"
        + "  " + TAG + " .hero .micro,"+TAG+" .micro{display:none !important}"
        // ---------- HERO — clean and minimal ----------
        + "  " + TAG + " .hero{padding:48px 24px 28px !important;text-align:center !important}"
        + "  " + TAG + " .hero h1,"+TAG+" h1{font-size:2.7rem !important;line-height:1 !important;letter-spacing:-.025em !important;margin:0 0 16px !important;font-weight:600 !important}"
        + "  " + TAG + " .hero .lede,"+TAG+" .lede{font-size:1.05rem !important;line-height:1.5 !important;max-width:30ch !important;margin:0 auto !important;color:var(--ink-2) !important}"
        // ---------- TWO CARDS — stacked, generous, simple ----------
        + "  " + TAG + " .fork{display:flex !important;flex-direction:column !important;gap:16px !important;margin:36px 0 36px !important;padding:0 24px !important;max-width:100% !important}"
        + "  " + TAG + " .fcard{padding:32px 26px !important;border-radius:16px !important;display:flex !important;flex-direction:column !important;box-shadow:0 4px 16px -8px rgba(26,20,16,.12) !important}"
        + "  " + TAG + " .fcard .fe{font-size:.72rem !important;letter-spacing:.14em !important;margin-bottom:14px !important;font-weight:700 !important}"
        + "  " + TAG + " .fcard h3{font-size:1.55rem !important;line-height:1.1 !important;letter-spacing:-.015em !important;margin:0 0 14px !important;font-weight:600 !important}"
        + "  " + TAG + " .fcard p{font-size:.95rem !important;line-height:1.5 !important;margin:0 0 22px !important;color:var(--ink-2) !important}"
        + "  " + TAG + " .fcard.primary p{color:rgba(255,255,255,.78) !important}"
        + "  " + TAG + " .fcard .fbtn,"+TAG+" .fbtn{display:flex !important;width:100% !important;justify-content:center !important;align-items:center !important;gap:8px !important;padding:16px 20px !important;min-height:54px !important;border-radius:12px !important;font-size:1rem !important;font-weight:600 !important;margin-top:auto !important;box-sizing:border-box !important}"
        // ---------- SIMULATOR PAGES (when user clicks Growth Audit) ----------
        + "  " + TAG + " .pw{padding:20px 18px 36px !important;gap:18px !important}"
        + "  " + TAG + " .backbar{padding:14px 18px 0 !important}"
        + "  " + TAG + " .qhead{font-size:1.55rem !important;line-height:1.15 !important;letter-spacing:-.01em !important}"
        + "  " + TAG + " .eyebrow{font-size:.78rem !important;letter-spacing:.16em !important}"
        + "  " + TAG + " .choice-grid{grid-template-columns:1fr !important;gap:10px !important}"
        + "  " + TAG + " .choice{padding:18px 16px !important;border-radius:12px !important;min-height:64px !important}"
        + "  " + TAG + " .choice .nm{font-size:1.05rem !important;line-height:1.2 !important}"
        + "  " + TAG + " .choice .tg{font-size:.83rem !important;line-height:1.4 !important;color:var(--ink-2) !important}"
        + "  " + TAG + " .choice .ico{width:36px !important;height:36px !important;flex-shrink:0 !important}"
        + "  " + TAG + " .card{padding:22px 20px !important;border-radius:14px !important}"
        + "  " + TAG + " .fld{margin-bottom:4px !important}"
        + "  " + TAG + " .fld label{font-size:.92rem !important;margin-bottom:8px !important;font-weight:600 !important}"
        + "  " + TAG + " .helper{font-size:.82rem !important;margin-top:6px !important;line-height:1.4 !important}"
        + "  " + TAG + " .nav-row{display:flex !important;flex-direction:column-reverse !important;gap:10px !important;margin-top:8px !important}"
        + "  " + TAG + " .nav-row .btn{width:100% !important;justify-content:center !important;min-height:52px !important;padding:14px 20px !important;font-size:1rem !important;border-radius:12px !important}"
        // Inputs at 16px (prevents iOS zoom on focus)
        + "  " + TAG + " input,"+TAG+" select,"+TAG+" textarea{font-size:16px !important;padding:12px 14px !important;border-radius:10px !important}"
        + "  " + TAG + " .input-wrap.has-pre input{padding-left:32px !important}"
        // Results page
        + "  " + TAG + " .amt{font-size:2rem !important;line-height:1 !important}"
        + "  " + TAG + " .stat-row{grid-template-columns:1fr !important;gap:10px !important}"
        + "  " + TAG + " .narrative{font-size:.95rem !important;padding:18px 16px !important}"
        + "  " + TAG + " .cta-block{padding:22px 18px !important}"
        + "  " + TAG + " .cta-block .ctah{font-size:1.05rem !important}"
        + "  " + TAG + " .cta-block .ctas{font-size:.92rem !important;margin-bottom:16px !important}"
        + "  " + TAG + " .btn-mega{width:100% !important;justify-content:center !important;padding:16px 20px !important;font-size:1rem !important;min-height:56px !important;border-radius:12px !important}"
        + "  " + TAG + " .disclaim{font-size:.78rem !important;line-height:1.55 !important;padding:0 6px !important}"
        + " }";
      host.appendChild(cleanup);

      // Inject body content
      const wrap = document.createElement("div");
      wrap.innerHTML = BODY_HTML;
      while (wrap.firstChild) host.appendChild(wrap.firstChild);

      // Now run the original page script in the context of the host's DOM.
      // The script uses document.getElementById which works fine since we
      // attached the markup to the document (light DOM).
      try {
        const code = '\n"use strict";\n\n/* CALC_HTML iframe stripped — landing redirects to /new-calc */\n\nconst $ = id => document.getElementById(id);const __pwUtms = (window.pwCaptureUtmsLanding ? window.pwCaptureUtmsLanding() : {});const fmt$ = n => "$" + Math.round(Math.max(0, n)).toLocaleString("en-US");\nconst fmt$short = n => { n=Math.max(0,Math.round(n)); if(n>=1e6) return "$"+(n/1e6).toFixed(n%1e6===0?0:1).replace(/\\.0$/,"")+"M"; if(n>=1e3) return "$"+Math.round(n/1e3)+"K"; return "$"+n.toLocaleString("en-US"); };\n\nconst I = {\n  ad:\'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3z"/><path d="M16 8a5 5 0 0 1 0 8"/></svg>\',\n  staff:\'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0"/><path d="M16 6.5a3 3 0 0 1 0 5.8"/><path d="M17.5 14.2A5.3 5.3 0 0 1 21 19"/></svg>\',\n  runway:\'<svg viewBox="0 0 24 24"><path d="M4 20l5-9 4 5 3-5 4 9"/><path d="M3 20h18"/></svg>\',\n  inventory:\'<svg viewBox="0 0 24 24"><path d="M3 8l9-4 9 4-9 4-9-4z"/><path d="M3 8v8l9 4 9-4V8"/><path d="M12 12v8"/></svg>\',\n  equipment:\'<svg viewBox="0 0 24 24"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/></svg>\',\n  location:\'<svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.5-6.5-10a6.5 6.5 0 0 1 13 0c0 4.5-6.5 10-6.5 10z"/><circle cx="12" cy="11" r="2.3"/></svg>\',\n  invoice:\'<svg viewBox="0 0 24 24"><path d="M6 3h9l3 3v15l-2.5-1.5L13 21l-2.5-1.5L8 21l-2-1.5V3z"/><line x1="9" y1="8" x2="14" y2="8"/><line x1="9" y1="12" x2="14" y2="12"/></svg>\',\n  acq:\'<svg viewBox="0 0 24 24"><circle cx="7.5" cy="8" r="3.2"/><circle cx="16.5" cy="8" r="3.2"/><path d="M9.7 9.7l4.6 0"/><path d="M3 20a4.5 4.5 0 0 1 9 0M12 20a4.5 4.5 0 0 1 9 0"/></svg>\'\n};\nconst ARR = \'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>\';\n\nfunction fieldHTML(f){\n  let inner="";\n  if(f.type==="select"){\n    inner=\'<select id="\'+f.key+\'">\'+f.options.map(o=>\'<option value="\'+o.v+\'">\'+o.t+\'</option>\').join("")+\'</select>\';\n  } else {\n    const pre=f.type==="currency"?\'<span class="pre">$</span>\':"";\n    const suf=f.type==="percent"?\'<span class="suf">%</span>\':"";\n    const cls="input-wrap"+(pre?" has-pre":"")+(suf?" has-suf":"");\n    const im=(f.type==="decimal")?\'inputmode="decimal"\':\'inputmode="numeric"\';\n    inner=\'<div class="\'+cls+\'">\'+pre+\'<input type="text" id="\'+f.key+\'" \'+im+\' placeholder="\'+(f.ph||"")+\'" autocomplete="off">\'+suf+\'</div>\';\n  }\n  return \'<div class="fld"><label for="\'+f.key+\'">\'+f.label+\'</label>\'+inner+(f.help?\'<div class="helper">\'+f.help+\'</div>\':"")+\'</div>\';\n}\nfunction num(key){ const el=$(key); if(!el) return 0; if(el.tagName==="SELECT") return parseFloat(el.value)||0; const v=parseFloat(String(el.value).replace(/[^0-9.]/g,"")); return isNaN(v)?0:v; }\nfunction rawSelectText(key){ const el=$(key); if(el&&el.tagName==="SELECT") return el.options[el.selectedIndex].text; return ""; }\nfunction attachFormatting(){\n  document.querySelectorAll(\'#qFields .input-wrap.has-pre input\').forEach(inp=>{ inp.addEventListener("input",()=>{ const d=inp.value.replace(/[^0-9]/g,""); inp.value=d?parseInt(d,10).toLocaleString("en-US"):""; validate(); }); });\n  document.querySelectorAll(\'#qFields .input-wrap.has-suf input, #qFields input[inputmode="decimal"]\').forEach(inp=>{ inp.addEventListener("input",()=>{ inp.value=inp.value.replace(/[^0-9.]/g,""); validate(); }); });\n  document.querySelectorAll(\'#qFields select\').forEach(s=> s.addEventListener("change", validate));\n}\n\nconst PATHS = [\n  {\n    id:"ads", icon:I.ad,\n    name:"Scaling Paid Ad Campaigns",\n    tag:"E-commerce / D2C growth",\n    title:"Scaling your paid acquisition",\n    sub:"You have a profitable ad engine — let\'s measure what capping spend is costing you.",\n    fields:[\n      {key:"a_cur", type:"currency", label:"Current monthly ad spend", ph:"40,000"},\n      {key:"a_roas", type:"decimal", label:"Blended return on ad spend (ROAS)", ph:"3.0", help:"e.g. 2.5 means $2.50 back per $1 spent."},\n      {key:"a_tgt", type:"currency", label:"Optimal target monthly ad spend", ph:"120,000", help:"If working capital weren\'t a constraint."},\n      {key:"a_margin", type:"percent", label:"Net profit margin (excl. ad spend)", ph:"35"}\n    ],\n    compute(){\n      const cur=num("a_cur"), roas=num("a_roas"), tgt=num("a_tgt"), m=num("a_margin")/100;\n      const lostRev=Math.max(0,(tgt-cur))*roas;\n      const netProfit=lostRev*m;\n      return {\n        capital: Math.max(0,tgt-cur),\n        amount: lostRev,\n        rEyebrow:"Ad scaling ROI analysis",\n        rTitle:"Monthly revenue left on the table",\n        rSub:"Based on your stable ROAS at your target spend level.",\n        stats:[\n          {n:fmt$short(netProfit), l:"Added net profit / mo"},\n          {n:"+"+fmt$short(Math.max(0,tgt-cur)), l:"Spend headroom / mo"}\n        ],\n        narrative:\n          "<p>At your current stable ROAS, capping ad spend means you\'re leaving an estimated <span class=\'accent\'>"+fmt$(lostRev)+"</span> in monthly revenue on the table.</p>"+\n          "<p>Scale to your target of <b>"+fmt$(tgt)+"/mo</b> and your net profit — even after the standard cost of capital — is projected to rise by <b>"+fmt$(netProfit)+" per month</b>. Capital isn\'t an expense here; it\'s a net-profit lever.</p>",\n        cta:"See exact capital costs & terms for this ad plan",\n        ctaSub:"Pass these growth goals into the funding engine and view custom capital options sized to <b>"+fmt$short(Math.max(0,tgt-cur))+"/mo</b> of added spend."\n      };\n    }\n  },\n  {\n    id:"staff", icon:I.staff,\n    name:"Hiring & Onboarding Staff",\n    tag:"Healthcare & services",\n    title:"Bridging your hiring ramp",\n    sub:"New providers cost cash before they collect. Let\'s size the gap.",\n    fields:[\n      {key:"s_hire", type:"currency", label:"Monthly cost per new provider / key hire", ph:"12,000"},\n      {key:"s_bill", type:"currency", label:"Monthly billing a ramped provider generates", ph:"40,000"},\n      {key:"s_months", type:"select", label:"Months until first full billing cycle collects", options:[{v:1,t:"1 month"},{v:2,t:"2 months"},{v:3,t:"3 months"},{v:4,t:"4+ months"}]},\n      {key:"s_roles", type:"number", label:"Open roles to fill in the next 90 days", ph:"3"}\n    ],\n    compute(){\n      const hire=num("s_hire"), bill=num("s_bill"), mo=num("s_months"), roles=num("s_roles");\n      const shortfall=hire*mo*roles;\n      const lostOpp=bill*mo*roles;\n      return {\n        capital: shortfall,\n        amount: lostOpp,\n        rEyebrow:"Hiring cash-flow analysis",\n        rTitle:"Billable revenue lost to delayed hiring",\n        rSub:"Across your open roles, before billing cycles catch up.",\n        stats:[\n          {n:fmt$short(shortfall), l:"Payroll bridge needed"},\n          {n:roles||0, l:"Roles in the next 90 days"}\n        ],\n        narrative:\n          "<p>Filling your open roles triggers a temporary cash-flow squeeze of about <b>"+fmt$(shortfall)+"</b> in payroll before your billing cycles catch up.</p>"+\n          "<p>But funding those hires organically — by delaying them — costs an estimated <span class=\'accent\'>"+fmt$(lostOpp)+"</span> in unrecoverable billable revenue this quarter. Non-dilutive capital to bridge that 60–90 day gap unlocks the growth immediately.</p>",\n        cta:"Calculate the bridging capital needed today",\n        ctaSub:"See pre-approved bridging amounts around <b>"+fmt$short(shortfall)+"</b> to cover payroll until collections land."\n      };\n    }\n  },\n  {\n    id:"runway", icon:I.runway,\n    name:"Extending Capital Runway",\n    tag:"Venture-backed & tech",\n    title:"Protecting your cap table",\n    sub:"A non-dilutive bridge can buy milestones without permanent dilution.",\n    fields:[\n      {key:"r_burn", type:"currency", label:"Current monthly burn rate", ph:"180,000"},\n      {key:"r_runway", type:"select", label:"Runway remaining", options:[{v:2,t:"Under 3 months"},{v:4.5,t:"3–6 months"},{v:9,t:"6–12 months"},{v:14,t:"12+ months"}]},\n      {key:"r_cur", type:"currency", label:"Last round valuation / SAFE cap", ph:"12,000,000"},\n      {key:"r_tgt", type:"currency", label:"Targeted next-round valuation", ph:"40,000,000"}\n    ],\n    compute(){\n      const burn=num("r_burn"), cur=num("r_cur"), tgt=num("r_tgt");\n      const spread=Math.max(0,tgt-cur);\n      const eqLow=spread*0.10, eqHigh=spread*0.15;\n      return {\n        capital: Math.round(burn*6),\n        amount: eqHigh,\n        rEyebrow:"Capital dilution analysis",\n        rTitle:"Equity preserved by going non-dilutive",\n        rSub:"Versus raising a bridge equity round at today\'s valuation.",\n        stats:[\n          {n:fmt$short(eqLow)+"–"+fmt$short(eqHigh), l:"Est. equity preserved"},\n          {n:fmt$short(burn*6), l:"~6-month runway"}\n        ],\n        narrative:\n          "<p>Raising a traditional bridge equity round at your current valuation to reach your next milestone triggers unnecessary, permanent dilution for your core team and cap table.</p>"+\n          "<p>A short-term, non-dilutive bridge protects your equity completely — buying the time to hit key product milestones and execute your next raise at your target valuation of <b>"+fmt$(tgt)+"</b>. That\'s an estimated <span class=\'accent\'>"+fmt$(eqLow)+"–"+fmt$(eqHigh)+"</span> in ownership kept off the table.</p>",\n        cta:"Check your non-dilutive bridge options",\n        ctaSub:"Streamlined bridge terms designed for tech and venture operations — sized to roughly <b>"+fmt$short(burn*6)+"</b> of runway."\n      };\n    }\n  },\n  {\n    id:"inventory", icon:I.inventory,\n    name:"Bulk Inventory & Stockouts",\n    tag:"Retail / wholesale / e-comm",\n    title:"Funding an optimized bulk order",\n    sub:"Piecemeal ordering quietly bleeds margin. Let\'s total it up.",\n    fields:[\n      {key:"i_sales", type:"currency", label:"Average monthly sales (core products)", ph:"250,000"},\n      {key:"i_stock", type:"percent", label:"% of monthly sales lost to stockouts", ph:"12"},\n      {key:"i_disc", type:"percent", label:"Supplier discount if you double order volume", ph:"8"},\n      {key:"i_gm", type:"percent", label:"Average gross profit margin per unit", ph:"45"}\n    ],\n    compute(){\n      const sales=num("i_sales"), st=num("i_stock")/100, disc=num("i_disc")/100, gm=num("i_gm")/100;\n      const lostSales=sales*st;\n      const bulkSave=sales*disc;\n      const totalLost=lostSales*gm + bulkSave;\n      return {\n        capital: sales,\n        amount: totalLost,\n        rEyebrow:"Supply-chain ROI analysis",\n        rTitle:"Monthly profit sacrificed today",\n        rSub:"From stockouts plus the bulk discount you\'re leaving behind.",\n        stats:[\n          {n:fmt$short(lostSales), l:"Demand lost to stockouts / mo"},\n          {n:fmt$short(bulkSave), l:"Untapped bulk savings / mo"}\n        ],\n        narrative:\n          "<p>Ordering piecemeal and suffering frequent stockouts, you\'re sacrificing an estimated <span class=\'accent\'>"+fmt$(totalLost)+"</span> in monthly profit and leaving a critical bulk-supplier discount on the table.</p>"+\n          "<p>Rapid working capital to fund an optimized bulk order lowers your cost of goods, captures lost demand, and builds structural margin protection into your catalog.</p>",\n        cta:"See capital costs for this inventory plan",\n        ctaSub:"Find the lowest cost of capital to fund your next order — sized near <b>"+fmt$short(sales)+"</b>."\n      };\n    }\n  },\n  {\n    id:"equipment", icon:I.equipment,\n    name:"Purchasing Equipment",\n    tag:"Construction / logistics / mfg",\n    title:"Adding production capacity",\n    sub:"Turned-down work is the clearest signal you\'re capacity-constrained.",\n    fields:[\n      {key:"e_price", type:"currency", label:"Total purchase price of the equipment", ph:"180,000"},\n      {key:"e_rev", type:"currency", label:"Additional monthly revenue it enables", ph:"60,000"},\n      {key:"e_jobs", type:"number", label:"Profitable jobs turned down this quarter", ph:"4"},\n      {key:"e_margin", type:"percent", label:"Average net margin on those jobs", ph:"22"}\n    ],\n    compute(){\n      const price=num("e_price"), rev=num("e_rev"), jobs=num("e_jobs"), m=num("e_margin")/100;\n      const turnedDown=jobs*(rev*3);\n      const lostQ=turnedDown*m;\n      return {\n        capital: price,\n        amount: lostQ,\n        rEyebrow:"Capacity ROI analysis",\n        rTitle:"High-margin profit turned away this quarter",\n        rSub:"From jobs you couldn\'t take without the machinery.",\n        stats:[\n          {n:fmt$short(turnedDown), l:"Contract value declined"},\n          {n:fmt$short(price), l:"Equipment cost"}\n        ],\n        narrative:\n          "<p>Running at maximum physical capacity without the right machinery has already forced you to turn down an estimated <span class=\'accent\'>"+fmt$(lostQ)+"</span> in high-margin work this quarter alone.</p>"+\n          "<p>Fast-tracking the asset with an advance lets you take those pending projects on now. Cash flow from the new contracts comfortably offsets the funding cost — quickly turning the machine into a self-funding asset.</p>",\n        cta:"Calculate equipment funding options",\n        ctaSub:"See how fast funds clear for a <b>"+fmt$short(price)+"</b> purchase."\n      };\n    }\n  },\n  {\n    id:"location", icon:I.location,\n    name:"Opening a New Location",\n    tag:"Franchise / retail / hospitality",\n    title:"Funding your next location",\n    sub:"Every month of delay is profit your proven model already prints.",\n    fields:[\n      {key:"l_profit", type:"currency", label:"Monthly net profit of your top location", ph:"45,000"},\n      {key:"l_build", type:"currency", label:"Total build-out & launch cost", ph:"350,000"},\n      {key:"l_be", type:"number", label:"Months projected to reach break-even", ph:"6"},\n      {key:"l_lease", type:"select", label:"At risk of losing this lease / territory if you wait 6 months?", options:[{v:0,t:"No"},{v:1,t:"Yes"}]}\n    ],\n    compute(){\n      const profit=num("l_profit"), build=num("l_build"), risk=num("l_lease")===1;\n      const oppCost=profit*6;\n      return {\n        capital: build,\n        amount: oppCost,\n        rEyebrow:"Expansion ROI analysis",\n        rTitle:"Opportunity cost of a 6-month delay",\n        rSub:"Foregone profit, based on your proven location\'s metrics.",\n        stats:[\n          {n:fmt$short(build), l:"Build-out & launch cost"},\n          {n:fmt$short(profit), l:"Proven net profit / mo"}\n        ],\n        warn: risk ? "You flagged this lease or territory as at risk — competitors moving first can make this an unrecoverable loss, not just a delayed one." : null,\n        narrative:\n          "<p>Delaying your launch by six months to fund the new storefront out of operating cash flow carries an opportunity cost of <span class=\'accent\'>"+fmt$(oppCost)+"</span> in foregone profit, based on your proven location metrics.</p>"+\n          "<p>Rapid expansion funding protects your regional market share, secures prime real estate before competitors step in, and accelerates your timeline to multi-unit cash flow.</p>",\n        cta:"Build your expansion term sheet",\n        ctaSub:"Verify what funding footprint your current revenue supports — around <b>"+fmt$short(build)+"</b> for this build-out."\n      };\n    }\n  },\n  {\n    id:"invoice", icon:I.invoice,\n    name:"Bridging Unpaid Invoices",\n    tag:"Agencies / wholesalers / B2B",\n    title:"Making your receivables liquid",\n    sub:"Capital trapped in A/R is capital that can\'t fund growth.",\n    fields:[\n      {key:"v_ar", type:"currency", label:"Outstanding accounts receivable (A/R)", ph:"500,000"},\n      {key:"v_terms", type:"select", label:"Average contract payment terms", options:[{v:30,t:"Net-30"},{v:60,t:"Net-60"},{v:90,t:"Net-90+"}]},\n      {key:"v_oh", type:"currency", label:"Monthly operating overhead", ph:"120,000"},\n      {key:"v_new", type:"currency", label:"New contracts you could close if A/R were liquid", ph:"300,000"}\n    ],\n    compute(){\n      const ar=num("v_ar"), oh=num("v_oh"), nw=num("v_new"), terms=rawSelectText("v_terms");\n      return {\n        capital: ar,\n        amount: ar,\n        rEyebrow:"Invoice bridging analysis",\n        rTitle:"Operating capital locked in aging invoices",\n        rSub:"On "+terms+" terms, this cash isn\'t working for you.",\n        stats:[\n          {n:fmt$short(nw), l:"Stalled new business"},\n          {n:fmt$short(oh), l:"Monthly overhead to cover"}\n        ],\n        narrative:\n          "<p>Your operations are managing a cash crunch with <span class=\'accent\'>"+fmt$(ar)+"</span> locked up in aging corporate invoices. That freeze forces you to stall hiring and turn away <b>"+fmt$(nw)+"</b> in immediate new business.</p>"+\n          "<p>Short-term working capital to bridge your long payout cycles makes revenue instantly liquid. You deploy into new pipelines without waiting for payment cycles to clear.</p>",\n        cta:"See your invoice bridging rates",\n        ctaSub:"See how efficiently you can turn roughly <b>"+fmt$short(ar)+"</b> of receivables into immediate capital."\n      };\n    }\n  },\n  {\n    id:"acq", icon:I.acq,\n    name:"Strategic Acquisition",\n    tag:"M&A / partner buyouts",\n    title:"Closing before the window shuts",\n    sub:"Bank timelines kill time-sensitive deals. Speed is the edge.",\n    fields:[\n      {key:"m_price", type:"currency", label:"Purchase price of the target / buyout", ph:"1,500,000"},\n      {key:"m_rev", type:"currency", label:"Target\'s current annual gross revenue", ph:"2,400,000"},\n      {key:"m_syn", type:"currency", label:"Projected annual savings from synergies", ph:"400,000"},\n      {key:"m_time", type:"select", label:"Hard timeline to close", options:[{v:30,t:"Under 30 days"},{v:60,t:"30–60 days"},{v:90,t:"60–90 days"}]}\n    ],\n    compute(){\n      const price=num("m_price"), rev=num("m_rev"), syn=num("m_syn"), tl=rawSelectText("m_time");\n      const year1=rev+syn;\n      return {\n        capital: price,\n        amount: year1,\n        rEyebrow:"Acquisition ROI analysis",\n        rTitle:"Year-one top-line & efficiency impact",\n        rSub:"Combined revenue and synergy savings within 12 months.",\n        stats:[\n          {n:fmt$short(price), l:"Acquisition cost"},\n          {n:tl, l:"Window to close"}\n        ],\n        narrative:\n          "<p>Moving forward stands to inject <span class=\'accent\'>"+fmt$(year1)+"</span> into your top-line revenue and operational efficiency within the next 12 months.</p>"+\n          "<p>Traditional bank loans routinely take 90+ days to clear — a major deal-kill risk for a time-sensitive buyout. Fast bridge funding lets you secure the transaction now, absorb the asset, and pay down the advance from freshly consolidated cash flow.</p>",\n        cta:"Calculate acquisition capital terms",\n        ctaSub:"See how quickly a <b>"+fmt$short(price)+"</b> transaction can be underwritten."\n      };\n    }\n  }\n];\n\nconst REVENUE_FIELD = { key:"g_rev", type:"currency", label:"Current average monthly gross revenue", ph:"500,000", help:"Helps us size your options before you ever pick up the phone. No credit pull." };\nPATHS.forEach(p => p.fields.unshift(REVENUE_FIELD));\n\n/* ---------- view switching ---------- */\nfunction switchView(id){\n  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));\n  $(id).classList.add("active");\n  window.scrollTo({top:0, behavior:"smooth"});\n}\n\n/* ---------- simulator ---------- */\nlet activePath=null;\nfunction simShow(pageId,label,pct){\n  document.querySelectorAll("#v-sim .page").forEach(p=>p.classList.remove("active"));\n  $(pageId).classList.add("active");\n  $("progLabel").textContent=label; $("progFill").style.width=pct+"%"; $("progPct").textContent=pct;\n}\nfunction buildGateway(){\n  $("choiceGrid").innerHTML = PATHS.map((p,i)=>\'<button class="choice" data-idx="\'+i+\'"><div class="ico">\'+p.icon+\'</div><div><div class="nm">\'+p.name+\'</div><div class="tg">\'+p.tag+\'</div></div><span class="arr">\'+ARR+\'</span></button>\').join("");\n  var _cg = $("choiceGrid");if (_cg && !_cg.__pwDelegated) { _cg.__pwDelegated = true; _cg.addEventListener("click", function(ev){ var b = ev.target && ev.target.closest ? ev.target.closest(".choice") : null; if (b && b.dataset && b.dataset.idx !== undefined) openPath(parseInt(b.dataset.idx,10)); }); }\n}\nwindow.__pwOpenPath = openPath;\nfunction openPath(i){\n  activePath=PATHS[i];\n  $("qEyebrow").textContent=activePath.name;\n  $("qTitle").textContent=activePath.title;\n  $("qSub").textContent=activePath.sub;\n  $("qFields").innerHTML=activePath.fields.map(fieldHTML).join("");\n  attachFormatting(); validate();\n  simShow("page2","Step 2 · Your numbers",45);\n  window.scrollTo({top:0,behavior:"smooth"});\n}\nfunction validate(){\n  if(!activePath) return;\n  const ok=activePath.fields.every(f=>{ const el=$(f.key); if(!el) return false; if(el.tagName==="SELECT") return true; return String(el.value).replace(/[^0-9.]/g,"").length>0; });\n  $("qNext").disabled=!ok;\n}\nfunction showResults(){\n  const r=activePath.compute();\n  $("rEyebrow").textContent=r.rEyebrow;\n  $("rTitle").textContent=r.rTitle;\n  $("rAmount").textContent=fmt$(r.amount);\n  $("rSub").innerHTML=r.rSub;\n  $("rStats").innerHTML=r.stats.map(s=>\'<div class="stat"><div class="n">\'+s.n+\'</div><div class="l">\'+s.l+\'</div></div>\').join("");\n  $("rWarn").innerHTML=r.warn?\'<div class="warn"><svg viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.3 3.9 2.4 18a1.8 1.8 0 0 0 1.6 2.7h16a1.8 1.8 0 0 0 1.6-2.7L13.7 3.9a1.9 1.9 0 0 0-3.4 0z"/></svg><span>\'+r.warn+\'</span></div>\':"";\n  $("rNarrative").innerHTML=r.narrative;\n  $("rCtaSub").innerHTML=r.ctaSub;\n  $("rCta").innerHTML=r.cta+\' <span class="arr">→</span>\';\n  const prefillRev=num("g_rev");\n  $("rCta").onclick=()=> {\n    const n = window.__landingName || "";\n    const e = window.__landingEmail || "";\n    const parts = n.trim().split(/\\s+/);\n    const fn = parts[0] || "";\n    const ln = parts.slice(1).join(" ") || "";\n    const params = new URLSearchParams();\n    if (fn) params.set("fn", fn);\n    if (ln) params.set("ln", ln);\n    if (e) params.set("em", e);\n    if (prefillRev) params.set("rev", String(Math.round(prefillRev)));\n    if (activePath && activePath.name) params.set("scn", activePath.name);\n    window.location.href = "/new-calc-quick?" + params.toString();\n  };\n  simShow("page3","Step 3 · Your analysis",100);\n  window.scrollTo({top:0,behavior:"smooth"});\n}\n\n/* ---------- wire up ---------- */\n// (a) Calc card on the fork → redirect to /new-calc (same tab).\nfunction goCalc(){ window.location.href = "/new-calc"; }\n$("forkSim").addEventListener("click", startSim);\n$("forkSim").addEventListener("keydown", e=>{ if(e.key==="Enter"||e.key===" "){e.preventDefault();startSim();} });\n$("forkOffer").addEventListener("click", goCalc);\n$("forkOffer").addEventListener("keydown", e=>{ if(e.key==="Enter"||e.key===" "){e.preventDefault();goCalc();} });\n\nfunction startSim(){ switchView("v-sim"); simShow("page1","Step 1 · Find the leak",0); }\n$("simBack").addEventListener("click", ()=> switchView("v-home"));\n$("qBack").addEventListener("click", ()=> simShow("page1","Step 1 · Find the leak",0));\n\n// (b) After page2, go to the name/email gate (page2b), NOT page3 directly.\n$("qNext").addEventListener("click", ()=>{\n  if($("qNext").disabled) return;\n  simShow("page2b","Step 2 · Your details", 70);\n  window.scrollTo({top:0,behavior:"smooth"});\n});\n\n// (c) Page2b back button → page2\n$("lgBack").addEventListener("click", ()=> {\n  simShow("page2","Step 2 · Your numbers",45);\n  window.scrollTo({top:0,behavior:"smooth"});\n});\n\n// (d) Page2b validation + submit\nfunction lgValidate(){\n  const name = $("lgName").value.trim();\n  const email = $("lgEmail").value.trim();\n  const emailOk = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);\n  const nameOk = name.length >= 2;\n  var _p = $("lgPhone"); const phone = _p ? _p.value.trim() : ""; const phoneOk = phone.replace(/[^0-9]/g, "").length >= 10; var revNum = 0; try { revNum = num("g_rev") || 0; } catch(_r) {} $("lgNext").disabled = !(nameOk && emailOk && phoneOk);\n  return {name, email, phone, revNum, emailOk, nameOk, phoneOk};\n}\n$("lgName").addEventListener("input", lgValidate);\n$("lgEmail").addEventListener("input", lgValidate);\nvar _pwPh = $("lgPhone"); if (_pwPh) _pwPh.addEventListener("input", lgValidate);\nlgValidate();\n\n// (e) On gate submit: send partial lead to Esther, store info, show results.\nwindow.__pwLgSubmit = async function(){\n  if($("lgNext").disabled) return;\n  const {name, email, phone, revNum} = lgValidate();\n  const smsConsent = ($("smsOk") || {}).checked ? "Yes" : "No";\n  $("lgNext").disabled = true;\n  $("lgNext").innerHTML = "Sending… <span class=\\"arr\\">→</span>";\n  $("lgErr").style.display = "none";\n\n  // Build payload with everything they entered so far\n  const scenarioName = activePath ? activePath.name : "(no scenario)";\n  const fieldDump = activePath ? activePath.fields.map(f => {\n    const el = $(f.key);\n    return "  • " + f.label + ": " + (el ? el.value : "");\n  }).join("\\n") : "";\n  const html_body =\n    "<h2>New Get-Started lead</h2>" +\n    "<p><b>Name:</b> " + escapeHtml(name) + "<br>" +\n    "<b>Email:</b> " + escapeHtml(email) + "<br><b>Phone:</b> " + escapeHtml(phone) + "<br><b>SMS consent:</b> " + smsConsent + "<br><b>Monthly revenue:</b> " + (revNum ? "$" + revNum.toLocaleString() : "(not given)") + "</p>" +\n    "<p><b>Growth audit scenario:</b> " + escapeHtml(scenarioName) + "</p>" +\n    "<pre style=\'font-family:monospace;background:#f5f2ec;padding:12px;border-radius:6px;white-space:pre-wrap\'>" +\n    escapeHtml(fieldDump) +\n    "</pre>" +\n    "<p style=\'color:#857a6c;font-size:.85em\'>Source: /get-started landing page (Growth Audit gate)</p>";\n\n  try {\n    await fetch("/_functions/calculatorLead", {\n      method: "POST",\n      headers: {"Content-Type": "application/json"},\n      body: JSON.stringify({\n        lead_type: "landing-partial",\n        subject: "[Get-Started] " + name + " — " + scenarioName,\n        html_body: html_body + "<hr><p><b>UTM attribution</b><br>" + (Object.keys(__pwUtms).length ? Object.keys(__pwUtms).map(function(k){return k + ": " + String(__pwUtms[k]).replace(/</g,"&lt;");}).join("<br>") : "(none — direct visit)") + "</p>",\n        reply_to: email,\n        fields: Object.assign({}, __pwUtms),\n        attachments: []\n      })\n    });\n    /* LinkedIn conversion + branded auto-report */\n    if(window.pwFireLinkedInLanding) window.pwFireLinkedInLanding();\n    /* applicant auto-report DISABLED per Yishai */\n  } catch(err) {\n    // best-effort — don\'t block the user from seeing their results\n    console.warn("[" + TAG + "] partial lead send failed:", err);\n  }\n\n  // Stash so we can pass to /new-calc-quick later\n  try { sessionStorage.setItem("__pwLanding", JSON.stringify({name, email, scenario: scenarioName})); } catch(_) {}\n  window.__landingName = name;\n  window.__landingEmail = email;\n  var __pwAudit = "";\n  try {\n    if (activePath) {\n      var _ar = activePath.compute();\n      var _paras = String(_ar.narrative || "").split(/<\\/p>/i).map(function(s){ return s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim(); }).filter(Boolean);\n      var _ins = activePath.fields.filter(function(f){ return f.key !== "g_rev"; }).map(function(f){\n        var el = $(f.key); var v = el ? String(el.value) : "";\n        if (f.type === "select" && el && el.options && el.selectedIndex >= 0) v = el.options[el.selectedIndex].text;\n        else if (f.type === "currency") v = "$" + (Number(String(v).replace(/[^0-9.]/g, "")) || 0).toLocaleString("en-US");\n        else if (f.type === "percent") v = String(v).replace(/[^0-9.]/g, "") + "%";\n        return { label: f.label, value: v };\n      });\n      __pwAudit = JSON.stringify({ scenario: activePath.name, scenario_title: activePath.title, headline_title: _ar.rTitle, headline_sub: _ar.rSub, amount: Math.round(_ar.amount || 0), capital: Math.round(_ar.capital || 0),\n        stats: (_ar.stats || []).map(function(s){ return { n: String(s.n), l: String(s.l) }; }), narrative: _paras, inputs: _ins });\n      __pwAudit = btoa(unescape(encodeURIComponent(__pwAudit)));\n    }\n  } catch(_ae) { __pwAudit = ""; }\n  try { var _pl = { source: "audit", lead_type: "Full", qualified: revNum >= 50000, revenue: revNum, first_name: (name.split(" ")[0] || ""), last_name: (name.split(" ").slice(1).join(" ") || ""), email: email, phone: phone, sms_consent: smsConsent, company: "", scenario: scenarioName, event_id: (sessionStorage.getItem("__pwEid") || ""), page: location.pathname, utms: __pwUtms || {}, audit_data: __pwAudit }; var _go = function(){ return fetch("/_functions/siteLead", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(_pl) }); }; _go().then(function(r){ if (r.status === 502) return _go(); }).catch(function(){}); } catch(_h) {}\n  try { if (!window.__pwMetaLeadFired && revNum >= 50000) { window.__pwMetaLeadFired = true; var _eid = sessionStorage.getItem("__pwEid"); if (!_eid) { _eid = "pw-" + Date.now() + "-" + Math.floor(Math.random() * 1000000); sessionStorage.setItem("__pwEid", _eid); } if (typeof window.fbq === "function") { window.fbq("track", "Lead", { content_name: "qualified_lead", content_category: "audit", value: revNum, currency: "USD" }, { eventID: _eid }); } } } catch(_e) {}\n\n  $("lgNext").innerHTML = "See my analysis <span class=\\"arr\\">→</span>";\n  $("lgNext").disabled = false;\n  /* FULL audit email with computed analysis */\n  try {\n    const _r = activePath ? activePath.compute() : null;\n    const _amt = _r ? fmt$(_r.amount) : "";\n    const _title = _r ? String(_r.rTitle) : "";\n    const _narr = _r ? String(_r.narrative) : "";\n    const _fullBody = "<h2>Growth Audit — FULL SUBMISSION</h2>"\n      + "<p><b>Name:</b> " + escapeHtml(name) + "<br><b>Email:</b> " + escapeHtml(email) + "<br><b>Phone:</b> " + escapeHtml(phone) + "<br><b>SMS consent:</b> " + smsConsent + "<br><b>Monthly revenue:</b> " + (revNum ? "$" + revNum.toLocaleString() : "(not given)") + "<br><b>Scenario:</b> " + escapeHtml(scenarioName) + "</p>"\n      + "<p><b>" + escapeHtml(_title) + ":</b> " + escapeHtml(_amt) + "</p>"\n      + "<div>" + _narr + "</div>"\n      + "<hr><pre>" + escapeHtml(fieldDump) + "</pre>"\n      + "<hr><p><b>UTM attribution</b><br>" + (Object.keys(__pwUtms).length ? Object.keys(__pwUtms).map(function(k){return k + ": " + String(__pwUtms[k]).replace(/</g,"&lt;");}).join("<br>") : "(none — direct visit)") + "</p>";\n    fetch("/_functions/calculatorLead", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ lead_type: "landing-full", subject: "[Get-Started — Full Submission] " + name + " — " + scenarioName + (_amt ? " (" + _amt + ")" : ""), html_body: _fullBody, reply_to: email, fields: Object.assign({}, __pwUtms), attachments: [] }) });\n  } catch(_e) { console.warn("[" + TAG + "] full audit send failed:", _e); }\n  showResults();\n};\n$("lgNext").addEventListener("click", window.__pwLgSubmit);\n\nfunction escapeHtml(s){ return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\\"/g,"&quot;"); }\n\n$("rRestart").addEventListener("click", ()=> simShow("page1","Step 1 · Find the leak",0));\n\nbuildGateway();\nwindow.__pwLanding = { openPath: openPath, simShow: simShow, switchView: switchView, validate: validate, lgValidate: lgValidate, showResults: showResults, goCalc: goCalc, startSim: startSim };\n';
        new Function(code).call(window);
      } catch (err) {
        console.error("[" + TAG + "] script failed:", err);
      }

      // Host-level delegation for ALL interactive elements — survives any
      // inner DOM re-render or listener loss (Wix re-mounts).
      host.addEventListener("click", function(ev){
        var t = ev.target;
        if (!t || !t.closest) return;
        var api = window.__pwLanding || {};
        var el;
        if ((el = t.closest(".choice")) && el.dataset && el.dataset.idx !== undefined && api.openPath) {
          api.openPath(parseInt(el.dataset.idx, 10)); return;
        }
        if (t.closest("#forkSim") && api.startSim) { api.startSim(); return; }
        if (t.closest("#forkOffer") && api.goCalc) { api.goCalc(); return; }
        if (t.closest("#simBack") && api.switchView) { api.switchView("v-home"); return; }
        if (t.closest("#qBack") && api.simShow) { api.simShow("page1", "Step 1 \u00b7 Find the leak", 0); return; }
        if (t.closest("#lgBack") && api.simShow) { api.simShow("page2", "Step 2 \u00b7 Your numbers", 45); return; }
        if (t.closest("#qNext")) {
          var qn = document.getElementById("qNext");
          if (qn && !qn.disabled && api.simShow) { api.simShow("page2b", "Step 2 \u00b7 Your details", 70); }
          return;
        }
        if (t.closest("#lgNext")) {
          var ln = document.getElementById("lgNext");
          if (ln && !ln.disabled && typeof window.__pwLgSubmit === "function") { window.__pwLgSubmit(); }
          return;
        }
        if (t.closest("#rRestart") && api.simShow) { api.simShow("page1", "Step 1 \u00b7 Find the leak", 0); return; }
      });
      // Input delegation: formatting + validation.
      host.addEventListener("input", function(ev){
        var t = ev.target;
        if (!t || !t.closest) return;
        var api = window.__pwLanding || {};
        if (t.closest("#qFields")) {
          var wrap = t.closest(".input-wrap");
          if (wrap && wrap.classList.contains("has-pre")) {
            var digits = String(t.value || "").replace(/[^0-9]/g, "");
            t.value = digits ? parseInt(digits, 10).toLocaleString("en-US") : "";
          } else if (wrap && wrap.classList.contains("has-suf")) {
            t.value = String(t.value || "").replace(/[^0-9.]/g, "");
          }
          if (api.validate) api.validate();
          return;
        }
        if ((t.id === "lgName" || t.id === "lgEmail") && api.lgValidate) { api.lgValidate(); return; }
      });
      host.addEventListener("change", function(ev){
        var t = ev.target;
        if (t && t.closest && t.closest("#qFields") && window.__pwLanding && window.__pwLanding.validate) {
          window.__pwLanding.validate();
        }
      });

      console.log("[" + TAG + "] mounted");
    }
  }

  customElements.define(TAG, _PinewoodLanding);
  console.log("[" + TAG + "] custom element registered");
})();
