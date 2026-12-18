/**
 * The landing page shown at "/" by both the real API and the hosted demo.
 * `mode` only changes the data note: "mongo" for the real API, "memory" for the demo.
 *
 * The page is one self-contained document: no framework, no build step, no CDN.
 * It fetches the running service for everything it shows, so the catalogue, the
 * endpoint responses and the write path are the live API's, not hardcoded text.
 */
export const landingPage = (mode = "mongo", origin = "") => `<!doctype html>
<html lang="ar" dir="rtl" data-mode="${mode}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BoroBazar API</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%233ddc97'/%3E%3Ctext x='32' y='46' font-family='Arial' font-size='34' font-weight='bold' text-anchor='middle' fill='%2304140d'%3EB%3C/text%3E%3C/svg%3E">
<meta name="theme-color" content="#080c14">
<meta name="description" content="BoroBazar API: an e-commerce backend on Node.js, Express and MongoDB. Try every demo route and watch the catalogue come back live.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="BoroBazar API">
<meta property="og:title" content="BoroBazar API: every route live in the browser">
<meta property="og:description" content="A working e-commerce API: accounts, categories, products, users, reviews and orders. Call any of the 39 routes from the page and see the real status, timing and JSON.">
${origin ? `<meta property="og:url" content="${origin}/">
<meta property="og:image" content="${origin}/og.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The BoroBazar API explorer page">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${origin}/og.jpg">` : ""}
<style>
:root {
  color-scheme: dark;
  --bg: #080c14;
  --bg2: #0d1420;
  --panel: #111a29;
  --panel2: #16202f;
  --line: #1f2c40;
  --line2: #2a3a52;
  --ink: #e8eef8;
  --ink2: #9fb0c8;
  --ink3: #6d7f99;
  --acc: #3ddc97;
  --acc2: #1f9d6b;
  --amber: #f2b73c;
  --blue: #6fa8ff;
  --pink: #d68cff;
  --radius: 14px;
  --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans Arabic", "Noto Kufi Arabic", Tahoma, Roboto, Arial, sans-serif;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html, body { margin: 0; padding: 0; }
body {
  background:
    radial-gradient(1100px 520px at 88% -8%, rgba(61,220,151,0.14), transparent 62%),
    radial-gradient(900px 460px at 6% 0%, rgba(111,168,255,0.12), transparent 60%),
    var(--bg);
  color: var(--ink);
  font-family: var(--sans);
  font-size: 15px;
  line-height: 1.7;
  -webkit-font-smoothing: antialiased;
}
a { color: var(--blue); text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { max-width: 1020px; margin: 0 auto; padding: 20px 20px 72px; }
.top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 0 22px; }
.brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.logo {
  width: 38px; height: 38px; flex: 0 0 38px; border-radius: 11px;
  display: grid; place-items: center; font-weight: 800; font-size: 14px; letter-spacing: 0.5px;
  color: #04140d; background: linear-gradient(145deg, var(--acc), #7ef0c0);
}
.brand b { display: block; font-size: 15px; letter-spacing: 0.2px; }
.brand span { display: block; font-size: 12px; color: var(--ink3); line-height: 1.4; }
.lang {
  flex: 0 0 auto; cursor: pointer; font: inherit; font-size: 13px; font-weight: 700;
  color: var(--ink2); background: var(--panel); border: 1px solid var(--line2);
  border-radius: 10px; padding: 8px 14px; min-width: 52px;
}
.lang:hover { color: var(--ink); border-color: var(--acc2); }
h1 { font-size: 30px; line-height: 1.32; margin: 0 0 12px; letter-spacing: -0.4px; }
.lead { color: var(--ink2); font-size: 15px; margin: 0 0 18px; max-width: 62ch; }
.stack { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 18px; }
.stack span {
  font-size: 11.5px; font-weight: 600; color: var(--ink2); background: rgba(255,255,255,0.04);
  border: 1px solid var(--line); border-radius: 999px; padding: 4px 11px; direction: ltr;
}
.status {
  display: inline-flex; align-items: center; gap: 9px; flex-wrap: wrap;
  background: var(--panel); border: 1px solid var(--line); border-radius: 12px;
  padding: 9px 14px; font-size: 13px; color: var(--ink2);
}
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--acc); box-shadow: 0 0 0 4px rgba(61,220,151,0.14); }
.dot.bad { background: #ff6b6b; box-shadow: 0 0 0 4px rgba(255,107,107,0.14); }
.status b { color: var(--ink); font-weight: 600; }
.status .sep { color: var(--line2); }
.note {
  margin: 22px 0 0; padding: 15px 17px; font-size: 13.5px; line-height: 1.8; color: #e6d6b4;
  background: linear-gradient(180deg, rgba(242,183,60,0.10), rgba(242,183,60,0.045));
  border: 1px solid rgba(242,183,60,0.28); border-radius: var(--radius);
}
.note b { color: var(--amber); }
section { margin-top: 46px; }
h2 { font-size: 19px; margin: 0 0 6px; letter-spacing: -0.2px; }
.sub { color: var(--ink3); font-size: 13.5px; margin: 0 0 18px; max-width: 74ch; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
.chip {
  display: inline-flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--ink);
  background: var(--panel); border: 1px solid var(--line2); border-radius: 999px; padding: 6px 12px;
}
.chip i { font-style: normal; font-size: 11px; color: var(--acc); background: rgba(61,220,151,0.12); border-radius: 999px; padding: 1px 7px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(232px, 1fr)); gap: 12px; }
.card {
  display: flex; flex-direction: column; overflow: hidden; background: var(--panel);
  border: 1px solid var(--line); border-radius: var(--radius);
  transition: border-color 0.18s, transform 0.18s;
}
.card:hover { border-color: var(--line2); }
.card.new { border-color: var(--acc); box-shadow: 0 0 0 3px rgba(61,220,151,0.16); }
.thumb {
  height: 84px; position: relative; overflow: hidden;
  background: linear-gradient(135deg, hsl(var(--h) 55% 32%), hsl(var(--h) 48% 18%));
}
.thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.thumb.noimg::after {
  content: ""; position: absolute; inset: 0;
  background:
    radial-gradient(circle at 30% 35%, rgba(255,255,255,0.14) 0 18%, transparent 19%),
    radial-gradient(circle at 72% 62%, rgba(255,255,255,0.10) 0 26%, transparent 27%);
}
.card .body { padding: 11px 13px 13px; display: flex; flex-direction: column; gap: 6px; }
.card .cat { font-size: 11px; color: var(--ink3); direction: ltr; text-align: start; }
.card h3 { font-size: 14px; margin: 0; line-height: 1.45; direction: ltr; text-align: start; font-weight: 600; }
.card .row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 2px; }
.price { font-size: 14px; font-weight: 700; color: var(--acc); direction: ltr; }
.price em { font-style: normal; font-size: 10.5px; color: var(--ink3); font-weight: 500; margin-inline-start: 3px; }
.stock { font-size: 11px; color: var(--ink3); white-space: nowrap; }
.stock.ok { color: #86e3b4; }
.stock.low { color: var(--amber); }
.stock.out { color: #ff8f8f; }
.skel { height: 172px; border-radius: var(--radius); background: linear-gradient(100deg, var(--panel) 30%, var(--panel2) 50%, var(--panel) 70%); background-size: 220% 100%; animation: sh 1.1s infinite linear; }
@keyframes sh { from { background-position: 140% 0; } to { background-position: -40% 0; } }
.err { color: #ffb4b4; background: rgba(255,107,107,0.08); border: 1px solid rgba(255,107,107,0.3); border-radius: 12px; padding: 12px 14px; font-size: 13.5px; }
.err button { margin-inline-start: 10px; }
.btn {
  cursor: pointer; font: inherit; font-size: 13px; font-weight: 600; color: var(--ink);
  background: var(--panel2); border: 1px solid var(--line2); border-radius: 9px; padding: 7px 13px;
}
.btn:hover { border-color: var(--acc2); color: #fff; }
.btn.primary { background: linear-gradient(145deg, var(--acc), #2cbd83); border-color: transparent; color: #04140d; }
.btn.primary:hover { filter: brightness(1.07); color: #04140d; }
.btn:disabled { opacity: 0.55; cursor: default; }
.grp { border: 1px solid var(--line); border-radius: var(--radius); background: var(--bg2); overflow: hidden; margin-bottom: 14px; }
.grp > h3 { margin: 0; padding: 12px 15px; font-size: 13.5px; font-weight: 700; letter-spacing: 0.2px; border-bottom: 1px solid var(--line); background: rgba(255,255,255,0.02); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.grp > h3 code { font-size: 12px; color: var(--ink3); font-family: var(--mono); direction: ltr; }
.grp > h3 .tag { font-size: 10.5px; font-weight: 700; color: var(--amber); border: 1px solid rgba(242,183,60,0.35); background: rgba(242,183,60,0.1); border-radius: 999px; padding: 1px 8px; }
.ep { padding: 11px 15px; border-bottom: 1px solid var(--line); }
.ep:last-child { border-bottom: 0; }
.ep-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.m { font-family: var(--mono); font-size: 10.5px; font-weight: 700; letter-spacing: 0.4px; border-radius: 6px; padding: 2px 7px; min-width: 44px; text-align: center; direction: ltr; }
.m.get { color: #7ef0c0; background: rgba(61,220,151,0.13); }
.m.post { color: #9cc4ff; background: rgba(111,168,255,0.14); }
.m.patch, .m.put { color: #f0c987; background: rgba(242,183,60,0.13); }
.m.delete { color: #ffa8a8; background: rgba(255,107,107,0.13); }
.ep code.path { font-family: var(--mono); font-size: 12.5px; color: var(--ink); direction: ltr; unicode-bidi: isolate; }
.ep .try { margin-inline-start: auto; }
.ep-desc { color: var(--ink3); font-size: 12.5px; margin: 5px 0 0; }
.res { margin-top: 10px; }
.res-meta span, .res-meta .code-pill { direction: ltr; unicode-bidi: isolate; }
.req { margin-bottom: 9px; }
.req-line { font-family: var(--mono); font-size: 11.5px; color: var(--ink3); direction: ltr; text-align: left; margin-bottom: 6px; }
.req pre.json { max-height: 132px; }
.res-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 11.5px; color: var(--ink3); margin-bottom: 6px; }
.code-pill { font-family: var(--mono); font-size: 11.5px; font-weight: 700; border-radius: 6px; padding: 1px 8px; direction: ltr; }
.code-pill.s2 { color: #7ef0c0; background: rgba(61,220,151,0.13); }
.code-pill.s4 { color: #ffc48c; background: rgba(242,183,60,0.13); }
.code-pill.s5 { color: #ffa8a8; background: rgba(255,107,107,0.13); }
pre.json {
  margin: 0; padding: 12px 14px; background: #070b12; border: 1px solid var(--line);
  border-radius: 10px; overflow-x: auto; direction: ltr; text-align: left;
  font-family: var(--mono); font-size: 12px; line-height: 1.62; max-height: 320px; overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}
.j-k { color: #9cc4ff; }
.j-s { color: #a5e8c4; }
.j-n { color: #f0c987; }
.j-b { color: var(--pink); }
.tabs { display: inline-flex; gap: 4px; padding: 4px; background: var(--bg2); border: 1px solid var(--line); border-radius: 11px; margin-bottom: 14px; }
.tabs button { cursor: pointer; font: inherit; font-size: 13px; font-weight: 600; color: var(--ink3); background: transparent; border: 0; border-radius: 8px; padding: 6px 15px; }
.tabs button[aria-selected="true"] { color: #04140d; background: var(--acc); }
form { display: grid; gap: 10px; background: var(--bg2); border: 1px solid var(--line); border-radius: var(--radius); padding: 15px; }
.fields { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
label { display: grid; gap: 5px; font-size: 12px; color: var(--ink3); }
input, select, textarea {
  font: inherit; font-size: 13.5px; color: var(--ink); background: var(--panel);
  border: 1px solid var(--line2); border-radius: 9px; padding: 9px 11px; width: 100%;
}
input:focus, select:focus { outline: none; border-color: var(--acc2); box-shadow: 0 0 0 3px rgba(61,220,151,0.12); }
.form-foot { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.hint { font-size: 12px; color: var(--ink3); }
.hint.ok { color: #86e3b4; }
.hint.bad { color: #ffb4b4; }
#write-result { margin-top: 12px; }
.rtable { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.rtable td { padding: 6px 0; border-bottom: 1px solid rgba(31,44,64,0.7); }
.rtable tr:last-child td { border-bottom: 0; }
.rtable td:first-child { width: 62px; }
.rtable code { font-family: var(--mono); font-size: 12px; color: var(--ink2); direction: ltr; unicode-bidi: isolate; }
.rtable td:last-child { color: var(--ink3); font-size: 11.5px; text-align: end; }
footer { margin-top: 54px; padding-top: 18px; border-top: 1px solid var(--line); color: var(--ink3); font-size: 12.5px; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
@media (max-width: 560px) {
  .wrap { padding: 16px 14px 56px; }
  h1 { font-size: 23px; }
  .lead { font-size: 14px; }
  section { margin-top: 34px; }
  h2 { font-size: 17px; }
  .grid { grid-template-columns: 1fr 1fr; gap: 9px; }
  .card h3 { font-size: 12.5px; }
  .thumb { height: 66px; font-size: 20px; }
  .card .body { padding: 9px 10px 11px; }
  .price { font-size: 13px; }
  .fields { grid-template-columns: 1fr; }
  .ep { padding: 10px 12px; }
  .ep .try { margin-inline-start: 0; }
  .status { width: 100%; }
  pre.json { font-size: 11px; }
}
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
.session { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; background: var(--bg2);
  border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; font-size: 13px; color: var(--ink2); }
.session b { color: var(--ink); }
.session .badge { margin-inline-start: 2px; }
.session .tok { font-family: var(--mono); font-size: 11px; color: var(--ink3); direction: ltr; unicode-bidi: isolate; }
.session .grow { flex: 1 1 auto; }
.badge { font-size: 10.5px; font-weight: 700; border-radius: 999px; padding: 1px 8px; border: 1px solid var(--line2); color: var(--ink3); white-space: nowrap; }
.badge.lock { color: #9cc4ff; border-color: rgba(111,168,255,0.35); background: rgba(111,168,255,0.1); }
.badge.admin { color: #f0c987; border-color: rgba(242,183,60,0.35); background: rgba(242,183,60,0.1); }
.badge.sim { color: var(--pink); border-color: rgba(214,140,255,0.35); background: rgba(214,140,255,0.1); }
.ep-actions { display: flex; gap: 6px; margin-inline-start: auto; align-items: center; flex-wrap: wrap; }
.btn.ghost { background: transparent; color: var(--ink3); padding: 6px 10px; border-color: var(--line); }
.btn.ghost:hover { color: var(--ink); border-color: var(--line2); }
.body-edit { margin-top: 9px; }
.body-edit textarea { min-height: 92px; font-family: var(--mono); font-size: 12px; direction: ltr; text-align: left; resize: vertical; line-height: 1.5; }
.res pre.json { max-height: 300px; }
.ep.denied .ep-head code.path { color: var(--ink3); }
</style>
</head>
<body>
<div class="wrap">
<header class="top">
  <div class="brand">
    <div class="logo" aria-hidden="true">BB</div>
    <div>
      <b>BoroBazar API</b>
      <span data-i18n="tagline">واجهة برمجية لمتجر إلكتروني</span>
    </div>
  </div>
  <button class="lang" id="lang" type="button" aria-label="العربية / English">EN</button>
</header>

<main>
  <section style="margin-top:0">
    <h1 data-i18n="h1">شوف الـ API شغّال، مش بس أسماء مسارات</h1>
    <p class="lead" data-i18n="lead">كل مسار في الـ API موجود هنا وتقدر تجربه دلوقتي: حسابات بتوكن JWT، أقسام ومنتجات، مستخدمين، تقييمات، طلبات ورفع ملفات. كل زرار بيرجّع رد حقيقي من الخدمة، بكود الحالة والوقت والـ JSON.</p>
    <div class="stack"><span>Node.js</span><span>Express</span><span>JWT</span><span>MongoDB</span><span>Cloudinary</span></div>
    <div class="status" id="status"><span class="dot"></span><span data-i18n="checking">بنتأكد من الخدمة…</span></div>
  </section>

  <p class="note" id="note"></p>

  <section id="sec-data">
    <h2 data-i18n="dataTitle">البيانات الحيّة</h2>
    <p class="sub" data-i18n="dataSub">الأقسام والمنتجات دي جاية من الخدمة نفسها وقت فتح الصفحة، مش مكتوبة في الصفحة.</p>
    <div class="chips" id="chips"></div>
    <div class="grid" id="grid"></div>
  </section>

  <section id="sec-session">
    <h2 data-i18n="sessionTitle">الجلسة</h2>
    <p class="sub" data-i18n="sessionSub">اضغط «جرّب» على تسجيل الدخول وهتتسجل تلقائيًا، وبعدها المسارات المحمية بتشوف التوكن. استخدم بيانات وهمية بس، ومتكتبش بريدك أو باسورد حقيقي.</p>
    <div class="session" id="session"></div>
  </section>

  <section id="sec-explorer">
    <h2 data-i18n="explorerTitle">كل المسارات</h2>
    <p class="sub" data-i18n="explorerSub">دوس «جرّب» وهيبعت طلب حقيقي ويعرض الرد: كود الحالة، الوقت، والـ JSON. المسارات اللي بتحتاج body فيه زرار «الطلب» تعدّل منه.</p>
    <div id="groups"></div>
  </section>

  <section id="sec-write">
    <h2 data-i18n="writeTitle">اكتب، وشوفه بيتضاف</h2>
    <p class="sub" data-i18n="writeSub">أنشئ قسم أو منتج من هنا. الطلب بيروح للـ API فعلاً، والجديد بيظهر في الكتالوج اللي فوق على طول.</p>
    <div class="tabs" role="tablist">
      <button id="tab-cat" type="button" role="tab" aria-selected="true" data-i18n="tabCat">قسم جديد</button>
      <button id="tab-prod" type="button" role="tab" aria-selected="false" data-i18n="tabProd">منتج جديد</button>
    </div>
    <form id="f-cat" autocomplete="off">
      <div class="fields">
        <label><span data-i18n="fName">الاسم</span><input name="name" required maxlength="60" placeholder="Books"></label>
      </div>
      <div class="form-foot">
        <button class="btn primary" type="submit" data-i18n="create">أنشئ</button>
        <span class="hint" id="h-cat"></span>
      </div>
    </form>
    <form id="f-prod" autocomplete="off" hidden>
      <div class="fields">
        <label><span data-i18n="fName">الاسم</span><input name="name" required maxlength="80" placeholder="Desk Lamp"></label>
        <label><span data-i18n="fPrice">السعر</span><input name="price" type="number" min="1" step="1" required placeholder="350"></label>
      </div>
      <label><span data-i18n="fDesc">الوصف</span><input name="description" required maxlength="200" placeholder="Minimal metal desk lamp with a warm LED."></label>
      <label><span data-i18n="fCat">القسم</span><select name="categoryId" id="sel-cat" required></select></label>
      <div class="form-foot">
        <button class="btn primary" type="submit" data-i18n="create">أنشئ</button>
        <span class="hint" id="h-prod"></span>
      </div>
    </form>
    <div id="write-result"></div>
  </section>
</main>

<footer>
  <span data-i18n="foot">BoroBazar API — Node.js، Express، MongoDB</span>
  <span><a href="https://github.com/MohamedIbrahem522/BoroBazar-Ecommerce" target="_blank" rel="noopener">GitHub</a> · <a href="https://my-portfolio-gamma-five-35.vercel.app/" target="_blank" rel="noopener">Portfolio</a></span>
</footer>
</div>

<script>
(function () {
  var BS = String.fromCharCode(92);
  var MODE = document.documentElement.getAttribute("data-mode") || "memory";

  var D = {
    ar: {
      tagline: "واجهة برمجية لمتجر إلكتروني",
      h1: "شوف الـ API شغّال، مش بس أسماء مسارات",
      lead: "كل مسار في الـ API موجود هنا وتقدر تجربه دلوقتي: حسابات بتوكن JWT، أقسام ومنتجات، مستخدمين، تقييمات، طلبات ورفع ملفات. كل زرار بيرجّع رد حقيقي من الخدمة، بكود الحالة والوقت والـ JSON.",
      checking: "بنتأكد من الخدمة…",
      online: "الخدمة شغالة",
      offline: "مش قادر أوصل للخدمة",
      retry: "حاول تاني",
      cats: "قسم", prods: "منتج", users: "مستخدم", reviews: "تقييم", orders: "طلب",
      noteBold: "نسخة تجريبية مستضافة.",
      noteMongoBold: "نسخة تجريبية.",
      note: " الخدمة دي بتشغّل نفس مسارات الـ API كلها في الذاكرة: تسجيل دخول وتوكن JWT حقيقي، أقسام ومنتجات، مستخدمين، تقييمات وطلبات، مع بيانات جاهزة. أي تعديل بيبقى في مساحتك التجريبية وبيختفي بعد الخمول أو إعادة التشغيل. أكواد الإيميل وتسجيل جوجل ورفع الصور محاكاة. الـ API اللي في الريبو بيشغّل نفس المسارات على MongoDB، بتوكن JWT، تسجيل دخول بجوجل، تأكيد OTP على الإيميل، رفع صور على Cloudinary، تقييمات وطلبات.",
      noteMongo: " الخدمة دي شغالة بقاعدة MongoDB خاصة بيها ومزروعة ببيانات تجريبية، فأي حاجة بتضيفها بتعتبر قابلة للفقدان. الـ API اللي في الريبو بيستخدم نفس الموديلات مع تسجيل دخول JWT وجوجل وتأكيد OTP ورفع صور وتقييمات وطلبات.",
      dataTitle: "البيانات الحيّة",
      dataSub: "الأقسام والمنتجات دي جاية من الخدمة نفسها وقت فتح الصفحة، مش مكتوبة في الصفحة.",
      sessionTitle: "الجلسة",
      sessionSub: "اضغط «جرّب» على تسجيل الدخول وهتتسجل تلقائيًا، وبعدها المسارات المحمية بتشوف التوكن. استخدم بيانات وهمية بس، ومتكتبش بريدك أو باسورد حقيقي.",
      explorerTitle: "كل المسارات",
      explorerSub: "دوس «جرّب» وهيبعت طلب حقيقي ويعرض الرد: كود الحالة، الوقت، والـ JSON. المسارات اللي بتحتاج body فيه زرار «الطلب» تعدّل منه.",
      writeTitle: "اكتب، وشوفه بيتضاف",
      writeSub: "أنشئ قسم أو منتج من هنا. الطلب بيروح للـ API فعلاً، والجديد بيظهر في الكتالوج اللي فوق على طول.",
      tabCat: "قسم جديد", tabProd: "منتج جديد",
      fName: "الاسم", fDesc: "الوصف", fPrice: "السعر", fCat: "القسم",
      create: "أنشئ", creating: "بيتبعت…", created: "تم الإنشاء وظهر في الكتالوج", failed: "الطلب رجع بخطأ",
      loadErr: "مقدرتش أوصل للخدمة.", tryBtn: "جرّب", sending: "بيتبعت…", requestBtn: "الطلب",
      inStock: "متوفر", lowStock: "آخر", outStock: "نفد",
      areas: { auth: "الحسابات", categories: "الأقسام", products: "المنتجات", users: "المستخدمين", reviews: "التقييمات", orders: "الطلبات", uploads: "رفع الملفات", service: "الخدمة" },
      needsToken: "يحتاج توكن", adminOnly: "أدمن", simulated: "محاكاة",
      notSigned: "مش مسجل دخول. المسارات المحمية هترجع 401 لحد ما تسجل.",
      signedAs: "مسجل كـ", signOut: "خروج", quickAdmin: "دخول كأدمن", quickUser: "دخول كمستخدم",
      noData: "محتاج بيانات الأول: جرّب مسار قراءة في نفس القسم الأول.",
      badJson: "الـ JSON اللي في الطلب مش مظبوط.",
      authLine: "التوكن", bodyLine: "الطلب المرسل",
      foot: "BoroBazar API — Node.js، Express، MongoDB"
    },
    en: {
      tagline: "E-commerce API",
      h1: "See the API working, not just a list of routes",
      lead: "Every route in the API is here and you can call it now: accounts with real JWTs, categories and products, users, reviews, orders and uploads. Each Try button returns the live response with its status code, timing and JSON.",
      checking: "Checking the service…",
      online: "Service is up",
      offline: "Cannot reach the service",
      retry: "Try again",
      cats: "categories", prods: "products", users: "users", reviews: "reviews", orders: "orders",
      noteBold: "Hosted demo.",
      noteMongoBold: "Demo instance.",
      note: " This service runs the full API surface in memory: sign-up and login with real JWTs, categories and products, users, reviews and orders, all seeded with sample data. Your changes stay in your temporary sandbox and can reset on inactivity or restart. Email codes, Google sign-in and uploads are simulated. The API in the repository runs the same routes against MongoDB, with JWT, Google sign-in, OTP email verification, Cloudinary uploads, reviews and orders.",
      noteMongo: " This service runs its own MongoDB seeded with sample data, so treat everything you add as disposable. The API in the repository uses the same models with JWT and Google auth, OTP verification, uploads, reviews and orders.",
      dataTitle: "Live data",
      dataSub: "These categories and products come from the service when the page loads. Nothing here is hardcoded.",
      sessionTitle: "Session",
      sessionSub: "Press Try on login and you are signed in automatically, so the protected routes get a token. Use only sample details. Do not enter your real email or password.",
      explorerTitle: "Every route",
      explorerSub: "Try sends a real request and shows the response: status code, timing and JSON. Routes that take a body have a Request button to edit it.",
      writeTitle: "Write, then watch it appear",
      writeSub: "Create a category or a product here. The request goes to the API for real and the new record shows up in the catalogue above.",
      tabCat: "New category", tabProd: "New product",
      fName: "Name", fDesc: "Description", fPrice: "Price", fCat: "Category",
      create: "Create", creating: "Sending…", created: "Created and showing in the catalogue", failed: "The request came back with an error",
      loadErr: "Could not load data from the service.", tryBtn: "Try", sending: "Sending…", requestBtn: "Request",
      inStock: "in stock", lowStock: "left", outStock: "out of stock",
      areas: { auth: "Auth", categories: "Categories", products: "Products", users: "Users", reviews: "Reviews", orders: "Orders", uploads: "Uploads", service: "Service" },
      needsToken: "Needs a token", adminOnly: "Admin", simulated: "Simulated",
      notSigned: "Not signed in. Protected routes answer 401 until you log in.",
      signedAs: "Signed in as", signOut: "Sign out", quickAdmin: "Sign in as admin", quickUser: "Sign in as user",
      noData: "This needs data first: try a read route in the same group.",
      badJson: "The request body is not valid JSON.",
      authLine: "Token", bodyLine: "Request body",
      foot: "BoroBazar API — Node.js, Express, MongoDB"
    }
  };

  var LANG = "ar";
  var S = { cats: null, prods: null, reviews: null, users: null, orders: null, health: null, err: null, tab: "cat", fresh: {}, token: "", refresh: "", me: null };

  function t(k) { var d = D[LANG]; return (d && d[k] != null) ? d[k] : (D.ar[k] != null ? D.ar[k] : k); }
  function h(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function num(n) { return Number(n).toLocaleString("en-US"); }
  function initial(name) {
    var s = String(name || "");
    for (var i = 0; i < s.length; i++) {
      var k = s.charCodeAt(i);
      if ((k >= 65 && k <= 90) || (k >= 97 && k <= 122) || (k >= 1536 && k <= 1791)) return s.charAt(i).toUpperCase();
    }
    return s.charAt(0) || "?";
  }
  function hue(s) { var x = 0; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) % 360; return x; }
  function parseOrNull(txt) { try { return JSON.parse(txt); } catch (e) { return null; } }
  function pretty(text) { try { return JSON.stringify(JSON.parse(text), null, 2); } catch (e) { return text; } }

  var ROUTES = [
    { m: "POST", p: "/api/auth/signup", g: "auth", sim: true, d: ["حساب جديد وبيرجّع كود تأكيد الإيميل", "Creates a sample account and returns a simulated email code"], body: { name: "Test User", email: "test@example.com", password: "Passw0rd!" } },
    { m: "POST", p: "/api/auth/login", g: "auth", d: ["تسجيل دخول بيرجّع توكن JWT", "Signs in and returns a JWT access token"], body: { email: "admin@borobazar.example", password: "Admin123!" } },
    { m: "POST", p: "/api/auth/refresh-token", g: "auth", d: ["توكن وصول جديد من الـ refresh token", "Issues a new access token from the refresh token"], body: { refreshToken: "" } },
    { m: "POST", p: "/api/auth/forgot-password", g: "auth", sim: true, d: ["بيرجّع كود إعادة تعيين الباسورد", "Returns a simulated password reset code, without sending email"], body: { email: "sara@example.com" } },
    { m: "POST", p: "/api/auth/verify-otp", g: "auth", d: ["بيتأكد من كود إعادة التعيين", "Checks the reset code"], body: { email: "sara@example.com", otp: "" } },
    { m: "POST", p: "/api/auth/reset-password", g: "auth", d: ["بيغيّر الباسورد بالكود", "Sets a new password with the code"], body: { email: "sara@example.com", otp: "", password: "Newpass1!" } },
    { m: "POST", p: "/api/auth/verify-email", g: "auth", d: ["تأكيد الإيميل بالكود اللي رجع من التسجيل", "Verifies the email with the code from signup"], body: { email: "test@example.com", otp: "" } },
    { m: "POST", p: "/api/auth/google", g: "auth", sim: true, d: ["دخول بجوجل (محاكاة: من غير توكن جوجل)", "Google sign-in (simulated: no Google token is checked)"], body: {} },
    { m: "POST", p: "/api/auth/logout", g: "auth", auth: true, d: ["خروج ومسح الكوكيز", "Logs out and clears the cookies"] },
    { m: "GET", p: "/api/auth/profile", g: "auth", auth: true, d: ["بيانات المستخدم من التوكن", "The signed-in user, read from the token"] },
    { m: "PUT", p: "/api/auth/change-password", g: "auth", auth: true, d: ["تغيير الباسورد وانت مسجل", "Changes the password while signed in"], body: { currentPassword: "Admin123!", newPassword: "Admin1234!" } },
    { m: "GET", p: "/api/categories", g: "categories", d: ["كل الأقسام", "Every category"] },
    { m: "POST", p: "/api/categories", g: "categories", d: ["قسم جديد بالاسم", "Creates a category from a name"], body: { name: "Books" } },
    { m: "PATCH", p: "/api/categories/:categoryId", g: "categories", d: ["تعديل اسم قسم", "Renames a category"], body: { name: "Books and Magazines" } },
    { m: "DELETE", p: "/api/categories/:categoryId", g: "categories", d: ["حذف قسم (لازم يكون فاضي)", "Deletes a category (it must be empty)"] },
    { m: "GET", p: "/api/products", g: "products", d: ["كل المنتجات، وبتقبل ?categoryId=", "All products, and takes ?categoryId="] },
    { m: "GET", p: "/api/products/:productId", g: "products", d: ["منتج واحد بالـ id", "One product by id"] },
    { m: "POST", p: "/api/products", g: "products", d: ["منتج جديد: اسم، وصف، سعر، قسم", "New product: name, description, price, category"], body: { name: "Desk Lamp", description: "Minimal metal desk lamp with a warm LED.", price: 350, categoryId: "USE_FIRST_CATEGORY", stock: 8 } },
    { m: "PATCH", p: "/api/products/:productId", g: "products", d: ["تعديل سعر أو مخزون", "Updates a price or the stock"], body: { price: 1299, stock: 20 } },
    { m: "DELETE", p: "/api/products/:productId", g: "products", d: ["حذف منتج", "Deletes a product"] },
    { m: "GET", p: "/api/users", g: "users", auth: true, admin: true, d: ["كل المستخدمين (أدمن)", "Every user (admin)"] },
    { m: "GET", p: "/api/users/:id", g: "users", auth: true, d: ["مستخدم واحد (نفسك أو أدمن)", "One user (yourself, or any as admin)"] },
    { m: "POST", p: "/api/users", g: "users", auth: true, admin: true, d: ["إنشاء مستخدم (أدمن)", "Creates a user (admin)"], body: { name: "New Staff", email: "staff@example.com", password: "Staff1234!", role: "user" } },
    { m: "PUT", p: "/api/users/myprofile/:id", g: "users", auth: true, d: ["تعديل بروفايلك", "Updates your own profile"], body: { name: "Demo Admin", phone: "+201000000009" } },
    { m: "PUT", p: "/api/users/update-user/:id", g: "users", auth: true, admin: true, d: ["تعديل أي مستخدم (أدمن)", "Updates any user (admin)"], body: { phone: "+201000000010" } },
    { m: "PUT", p: "/api/users/password/:id", g: "users", auth: true, d: ["تغيير باسورد مستخدم", "Sets a user password"], body: { password: "Passw0rd2!" } },
    { m: "DELETE", p: "/api/users/:id", g: "users", auth: true, admin: true, d: ["حذف مستخدم (أدمن)", "Deletes a user (admin)"] },
    { m: "GET", p: "/api/reviews", g: "reviews", d: ["كل التقييمات، وبتقبل ?productId=", "All reviews, and takes ?productId="] },
    { m: "POST", p: "/api/reviews", g: "reviews", d: ["تقييم جديد لمنتج", "Adds a review to a product"], body: { productId: "USE_FIRST_PRODUCT", rating: 5, comment: "Solid for the price.", reviewerName: "Tester" } },
    { m: "PATCH", p: "/api/reviews/:reviewId", g: "reviews", d: ["تعديل تقييم", "Updates a review"], body: { rating: 4, comment: "Updated after a month of use." } },
    { m: "DELETE", p: "/api/reviews/:reviewId", g: "reviews", d: ["حذف تقييم", "Deletes a review"] },
    { m: "GET", p: "/api/orders", g: "orders", auth: true, d: ["طلباتك انت", "Your own orders"] },
    { m: "POST", p: "/api/orders", g: "orders", auth: true, d: ["طلب جديد من منتجات", "Places an order"], body: { orderItems: [{ productId: "USE_FIRST_PRODUCT", quantity: 2 }], shippingAddress: { city: "Cairo", street: "12 El Nasr Street", phone: "+201000000002" }, paymentMethod: "cash_on_delivery" } },
    { m: "GET", p: "/api/orders/all", g: "orders", auth: true, admin: true, d: ["كل الطلبات (أدمن)", "Every order (admin)"] },
    { m: "GET", p: "/api/orders/user/:userId", g: "orders", auth: true, admin: true, d: ["طلبات مستخدم معين (أدمن)", "One user's orders (admin)"] },
    { m: "GET", p: "/api/orders/:id", g: "orders", auth: true, d: ["طلب واحد", "One order"] },
    { m: "PUT", p: "/api/orders/:id/status", g: "orders", auth: true, admin: true, d: ["تغيير حالة الطلب (أدمن)", "Changes the order status (admin)"], body: { status: "shipped" } },
    { m: "POST", p: "/api/uploads", g: "uploads", sim: true, d: ["رفع صورة (محاكاة: من غير Cloudinary)", "Image upload (simulated: no Cloudinary)"], body: { filename: "product.png" } },
    { m: "GET", p: "/health", g: "service", d: ["حالة الخدمة وعدد السجلات", "Service health and record counts"] }
  ];
  var GROUPS = ["auth", "categories", "products", "users", "reviews", "orders", "uploads", "service"];

  function tokens(src) {
    var out = [], buf = "", i = 0, n = src.length;
    function flush() { if (buf) { out.push({ t: buf, c: "" }); buf = ""; } }
    while (i < n) {
      var c = src.charAt(i);
      if (c === '"') {
        flush();
        var j = i + 1;
        while (j < n) { var d = src.charAt(j); if (d === BS) { j += 2; continue; } if (d === '"') break; j++; }
        var k = j + 1; while (k < n && src.charAt(k) === " ") k++;
        out.push({ t: src.slice(i, j + 1), c: src.charAt(k) === ":" ? "j-k" : "j-s" });
        i = j + 1; continue;
      }
      if (c === "-" || (c >= "0" && c <= "9")) {
        flush(); var m = i;
        while (m < n && "-+.eE0123456789".indexOf(src.charAt(m)) >= 0) m++;
        out.push({ t: src.slice(i, m), c: "j-n" }); i = m; continue;
      }
      if (src.substr(i, 4) === "true" || src.substr(i, 4) === "null") { flush(); out.push({ t: src.substr(i, 4), c: "j-b" }); i += 4; continue; }
      if (src.substr(i, 5) === "false") { flush(); out.push({ t: "false", c: "j-b" }); i += 5; continue; }
      buf += c; i++;
    }
    flush();
    return out;
  }

  function paint(pre, text) {
    pre.textContent = "";
    var toks = tokens(text), frag = document.createDocumentFragment();
    for (var i = 0; i < toks.length; i++) {
      var s = document.createElement("span");
      if (toks[i].c) s.className = toks[i].c;
      s.textContent = toks[i].t;
      frag.appendChild(s);
    }
    pre.appendChild(frag);
  }

  function call(path, opts) {
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    return fetch(path, opts).then(function (r) {
      return r.text().then(function (txt) {
        var t1 = (window.performance && performance.now) ? performance.now() : Date.now();
        return { status: r.status, ok: r.ok, ms: Math.round(t1 - t0), text: txt, bytes: txt.length };
      });
    });
  }

  function codePill(status) {
    var cls = status >= 500 ? "s5" : (status >= 400 ? "s4" : "s2");
    return h("span", "code-pill " + cls, String(status));
  }

  function firstId(list) { return (list && list.length && list[0] && list[0]._id) ? list[0]._id : ""; }

  function resolvePath(path, group) {
    var parts = path.split("/");
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (seg.charAt(0) !== ":") continue;
      var key = seg.slice(1), value = "";
      if (key === "categoryId") value = firstId(S.cats);
      else if (key === "productId") value = firstId(S.prods);
      else if (key === "reviewId") value = firstId(S.reviews);
      else if (key === "userId") value = (S.users && S.users.length > 1) ? S.users[1]._id : (S.me ? S.me._id : "");
      else if (key === "id") value = group === "users" ? ((S.me && S.me._id) || firstId(S.users)) : firstId(S.orders);
      if (!value) return null;
      parts[i] = value;
    }
    return parts.join("/");
  }

  function fillPlaceholders(text) {
    var out = String(text || "");
    if (S.cats && S.cats.length) out = out.split("USE_FIRST_CATEGORY").join(S.cats[0]._id);
    if (S.prods && S.prods.length) out = out.split("USE_FIRST_PRODUCT").join(S.prods[0]._id);
    return out;
  }

  function renderStatus() {
    var box = document.getElementById("status");
    box.textContent = "";
    var dot = h("span", "dot");
    box.appendChild(dot);
    if (S.err) {
      dot.className = "dot bad";
      box.appendChild(h("span", null, t("offline")));
      var b = h("button", "btn", t("retry"));
      b.type = "button";
      b.onclick = function () { S.err = null; S.cats = null; S.prods = null; S.health = null; renderAll(); loadAll(); };
      box.appendChild(b);
      return;
    }
    if (!S.health) { box.appendChild(h("span", null, t("checking"))); return; }
    box.appendChild(h("b", null, t("online")));
    var pairs = [["categories", "cats"], ["products", "prods"], ["users", "users"], ["reviews", "reviews"], ["orders", "orders"]];
    for (var i = 0; i < pairs.length; i++) {
      if (S.health[pairs[i][0]] === undefined) continue;
      box.appendChild(h("span", "sep", "·"));
      box.appendChild(h("span", null, num(S.health[pairs[i][0]]) + " " + t(pairs[i][1])));
    }
  }

  function catOf(p) {
    var c = p && p.categoryId;
    if (!c) return { id: "", name: "" };
    if (typeof c === "string") return { id: c, name: "" };
    return { id: c._id || "", name: c.name || "" };
  }

  function renderChips() {
    var box = document.getElementById("chips");
    box.textContent = "";
    if (!S.cats) return;
    for (var i = 0; i < S.cats.length; i++) {
      var c = S.cats[i], n = 0;
      if (S.prods) for (var j = 0; j < S.prods.length; j++) if (catOf(S.prods[j]).id === c._id) n++;
      var chip = h("span", "chip", c.name);
      chip.appendChild(h("i", null, String(n)));
      box.appendChild(chip);
    }
  }

  function renderGrid() {
    var box = document.getElementById("grid");
    box.textContent = "";
    if (S.err) { box.appendChild(h("div", "err", t("loadErr"))); return; }
    if (!S.prods) { for (var k = 0; k < 6; k++) box.appendChild(h("div", "skel")); return; }
    for (var i = 0; i < S.prods.length; i++) {
      var p = S.prods[i], cat = catOf(p);
      var card = h("article", "card");
      if (S.fresh.prod === p._id) card.className += " new";
      var th = h("div", "thumb");
      th.style.setProperty("--h", String(hue(cat.name || p.name || "")));
      var img = document.createElement("img");
      img.loading = "lazy";
      img.alt = p.name || "";
      img.src = (p.image && p.image.url) || ("/assets/" + hue(cat.name || p.name || "") + ".svg");
      img.onerror = function () { this.parentNode.classList.add("noimg"); this.remove(); };
      th.appendChild(img);
      card.appendChild(th);
      var body = h("div", "body");
      body.appendChild(h("span", "cat", cat.name));
      body.appendChild(h("h3", null, p.name));
      var row = h("div", "row");
      row.appendChild(h("span", "price", num(p.price)));
      var stock = h("span", "stock");
      if (typeof p.stock === "number") {
        if (p.stock <= 0) { stock.className = "stock out"; stock.textContent = t("outStock"); }
        else if (p.stock < 6) { stock.className = "stock low"; stock.textContent = t("lowStock") + " " + num(p.stock); }
        else { stock.className = "stock ok"; stock.textContent = t("inStock") + " " + num(p.stock); }
      }
      row.appendChild(stock);
      body.appendChild(row);
      card.appendChild(body);
      box.appendChild(card);
    }
  }

  function fillSelect() {
    var sel = document.getElementById("sel-cat");
    var keep = sel.value;
    sel.textContent = "";
    if (!S.cats) return;
    for (var i = 0; i < S.cats.length; i++) {
      var o = document.createElement("option");
      o.value = S.cats[i]._id;
      o.textContent = S.cats[i].name;
      sel.appendChild(o);
    }
    if (keep) sel.value = keep;
  }

  function renderSession() {
    var box = document.getElementById("session");
    box.textContent = "";
    if (!S.me) {
      box.appendChild(h("span", null, t("notSigned")));
      var a = h("button", "btn ghost", t("quickAdmin"));
      var u = h("button", "btn ghost", t("quickUser"));
      a.type = "button"; u.type = "button";
      a.onclick = function () { quickLogin("admin@borobazar.example", "Admin123!"); };
      u.onclick = function () { quickLogin("sara@example.com", "User1234!"); };
      box.appendChild(a);
      box.appendChild(u);
      box.appendChild(h("span", "hint", "admin@borobazar.example / Admin123!"));
      return;
    }
    var label = h("span", null, t("signedAs") + " ");
    label.appendChild(h("b", null, S.me.email));
    box.appendChild(label);
    box.appendChild(h("span", "badge " + (S.me.role === "admin" ? "admin" : "lock"), S.me.role));
    box.appendChild(h("span", "tok", t("authLine") + ": " + S.token.slice(0, 22) + "…"));
    box.appendChild(h("span", "grow"));
    var out = h("button", "btn ghost", t("signOut"));
    out.type = "button";
    out.onclick = function () {
      var headers = {};
      if (S.token) headers.Authorization = "Bearer " + S.token;
      call("/api/auth/logout", { method: "POST", headers: headers }).then(function () {
        S.token = ""; S.refresh = ""; S.me = null; S.users = null; S.orders = null;
        renderSession(); renderAll(); loadAll();
      });
    };
    box.appendChild(out);
  }

  function applyAuth(body) {
    if (!body) return;
    if (body.accessToken) S.token = body.accessToken;
    if (body.refreshToken) S.refresh = body.refreshToken;
    if (body.user) S.me = body.user;
    renderSession();
  }

  function quickLogin(email, password) {
    call("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email, password: password }) })
      .then(function (r) {
        var b = parseOrNull(r.text);
        if (r.ok && b) { applyAuth(b); loadAll(); }
        else {
          S.me = null;
          renderSession();
          var box = document.getElementById("session");
          box.appendChild(h("span", "hint bad", b && b.message ? b.message : t("loadErr")));
        }
      });
  }

  function methodCls(m) { return "m " + String(m).toLowerCase(); }
  function areaName(a) { var x = D[LANG].areas[a]; return x || a; }

  function reqLine(method, url, authHeader, body) {
    var box = h("div", "req");
    box.appendChild(h("div", "req-line", method + " " + url));
    if (authHeader) box.appendChild(h("div", "req-line", "Authorization: " + authHeader.slice(0, 26) + "…"));
    if (body) {
      var pre = h("pre", "json");
      pre.setAttribute("dir", "ltr");
      paint(pre, pretty(body));
      box.appendChild(pre);
    }
    return box;
  }

  function showResult(box, r, req) {
    box.textContent = "";
    if (req) box.appendChild(req);
    var meta = h("div", "res-meta");
    meta.appendChild(codePill(r.status));
    meta.appendChild(h("span", null, r.ms + " ms"));
    meta.appendChild(h("span", null, num(r.bytes) + " B"));
    var pre = h("pre", "json");
    pre.setAttribute("dir", "ltr");
    paint(pre, pretty(r.text));
    box.appendChild(meta);
    box.appendChild(pre);
  }

  function runTry(route, btn, resBox, ta) {
    var path = resolvePath(route.p, route.g);
    resBox.textContent = "";
    if (!path) { resBox.appendChild(h("p", "hint", t("noData"))); return; }
    var opts = { method: route.m, headers: {} };
    var bodyText = ta ? fillPlaceholders(ta.value) : "";
    if (bodyText) {
      if (route.p.indexOf("refresh-token") >= 0 && S.refresh) {
        var parsed0 = parseOrNull(bodyText);
        if (parsed0 && !parsed0.refreshToken) {
          parsed0.refreshToken = S.refresh;
          bodyText = JSON.stringify(parsed0, null, 2);
          ta.value = bodyText;
        }
      }
      var check = parseOrNull(bodyText);
      if (!check) { resBox.appendChild(h("p", "hint bad", t("badJson"))); return; }
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(check);
    }
    var authHeader = "";
    if (S.token && (route.auth || route.admin)) { authHeader = "Bearer " + S.token; opts.headers.Authorization = authHeader; }
    var req = reqLine(route.m, path, authHeader, opts.body);
    btn.disabled = true;
    btn.textContent = t("sending");
    call(path, opts).then(function (r) {
      showResult(resBox, r, req);
      var parsed = parseOrNull(r.text);
      if (r.ok && parsed && parsed.accessToken) applyAuth(parsed);
      if (r.ok && route.p === "/api/auth/logout") {
        S.token = ""; S.refresh = ""; S.me = null; S.users = null; S.orders = null;
        renderSession();
      }
      if (route.m !== "GET" && r.ok) loadAll();
    }).catch(function () {
      resBox.textContent = "";
      resBox.appendChild(h("p", "err", t("loadErr")));
    }).then(function () {
      btn.disabled = false;
      btn.textContent = t("tryBtn");
    });
  }

  function renderGroups() {
    var box = document.getElementById("groups");
    box.textContent = "";
    for (var g = 0; g < GROUPS.length; g++) {
      var name = GROUPS[g];
      var grp = h("div", "grp");
      grp.appendChild(h("h3", null, areaName(name)));
      for (var i = 0; i < ROUTES.length; i++) {
        var route = ROUTES[i];
        if (route.g !== name) continue;
        var ep = h("div", "ep");
        var line = h("div", "ep-head");
        line.appendChild(h("span", methodCls(route.m), route.m));
        line.appendChild(h("code", "path", route.p));
        if (route.admin) line.appendChild(h("span", "badge admin", t("adminOnly")));
        else if (route.auth) line.appendChild(h("span", "badge lock", t("needsToken")));
        if (route.sim) line.appendChild(h("span", "badge sim", t("simulated")));
        var resBox = h("div", "res");
        var actions = h("div", "ep-actions");
        var ta = null;
        ep.appendChild(line);
        ep.appendChild(h("p", "ep-desc", route.d[LANG === "ar" ? 0 : 1]));
        if (route.body) {
          var editWrap = h("div", "body-edit");
          editWrap.hidden = true;
          ta = h("textarea", null, JSON.stringify(route.body, null, 2));
          ta.setAttribute("dir", "ltr");
          ta.setAttribute("spellcheck", "false");
          editWrap.appendChild(ta);
          var editBtn = h("button", "btn ghost", t("requestBtn"));
          editBtn.type = "button";
          editBtn.onclick = function (w) { return function () { w.hidden = !w.hidden; }; }(editWrap);
          actions.appendChild(editBtn);
          ep.appendChild(editWrap);
        }
        ep.appendChild(resBox);
        var btn = h("button", "btn try", t("tryBtn"));
        btn.type = "button";
        btn.onclick = function (rw, bt, rb, tx) { return function () { runTry(rw, bt, rb, tx); }; }(route, btn, resBox, ta);
        actions.appendChild(btn);
        line.appendChild(actions);
        grp.appendChild(ep);
      }
      box.appendChild(grp);
    }
  }

  function renderAll() {
    renderStatus();
    renderChips();
    renderGrid();
    fillSelect();
    renderSession();
  }

  function loadAll() {
    var jobs = [call("/health"), call("/api/categories"), call("/api/products"), call("/api/reviews")];
    if (S.token) {
      jobs.push(call("/api/auth/profile", { headers: { Authorization: "Bearer " + S.token } }));
      jobs.push(call(S.me && S.me.role === "admin" ? "/api/orders/all" : "/api/orders", { headers: { Authorization: "Bearer " + S.token } }));
      if (S.me && S.me.role === "admin") jobs.push(call("/api/users", { headers: { Authorization: "Bearer " + S.token } }));
    }
    return Promise.all(jobs).then(function (res) {
      var hl = parseOrNull(res[0].text), ca = parseOrNull(res[1].text), pr = parseOrNull(res[2].text), rv = parseOrNull(res[3].text);
      if (!hl || !ca || !pr) throw new Error("bad response");
      S.health = hl;
      S.cats = ca.data || [];
      S.prods = pr.data || [];
      S.reviews = (rv && rv.data) || [];
      S.err = null;
      var idx = 4;
      if (S.token) {
        var prof = parseOrNull(res[idx].text); idx++;
        if (prof && prof.user) S.me = prof.user;
        var od = parseOrNull(res[idx].text); idx++;
        S.orders = (od && od.data) || [];
        if (S.me && S.me.role === "admin") {
          var us = parseOrNull(res[idx].text);
          S.users = (us && us.data) || [];
        }
      }
      renderAll();
    }).catch(function () {
      S.err = true;
      renderAll();
    });
  }

  function submitWrite(path, payload, hint, kind, form) {
    hint.className = "hint";
    hint.textContent = t("creating");
    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    call(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) {
        var box = document.getElementById("write-result");
        showResult(box, r);
        var obj = parseOrNull(r.text);
        if (r.ok && obj && obj.data) {
          hint.className = "hint ok";
          hint.textContent = t("created");
          S.fresh[kind] = obj.data._id;
          form.reset();
          loadAll().then(function () {
            setTimeout(function () { S.fresh = {}; renderGrid(); }, 5000);
          });
        } else {
          hint.className = "hint bad";
          hint.textContent = t("failed");
        }
      })
      .catch(function () {
        hint.className = "hint bad";
        hint.textContent = t("loadErr");
      })
      .then(function () { btn.disabled = false; });
  }

  function setTab(which) {
    S.tab = which;
    document.getElementById("tab-cat").setAttribute("aria-selected", which === "cat" ? "true" : "false");
    document.getElementById("tab-prod").setAttribute("aria-selected", which === "prod" ? "true" : "false");
    document.getElementById("f-cat").hidden = which !== "cat";
    document.getElementById("f-prod").hidden = which !== "prod";
  }

  function setNote() {
    var n = document.getElementById("note");
    n.textContent = "";
    var mongo = MODE === "mongo";
    n.appendChild(h("b", null, t(mongo ? "noteMongoBold" : "noteBold")));
    n.appendChild(document.createTextNode(t(mongo ? "noteMongo" : "note")));
  }

  function setLang(l) {
    LANG = l;
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    document.getElementById("lang").textContent = l === "ar" ? "EN" : "عربي";
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = t(nodes[i].getAttribute("data-i18n"));
    document.getElementById("h-cat").textContent = "";
    document.getElementById("h-prod").textContent = "";
    setNote();
    renderGroups();
    renderAll();
  }

  document.getElementById("lang").onclick = function () { setLang(LANG === "ar" ? "en" : "ar"); };
  document.getElementById("tab-cat").onclick = function () { setTab("cat"); };
  document.getElementById("tab-prod").onclick = function () { setTab("prod"); };

  document.getElementById("f-cat").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = this.elements.name.value.trim();
    if (!name) return;
    submitWrite("/api/categories", { name: name }, document.getElementById("h-cat"), "cat", this);
  });

  document.getElementById("f-prod").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = this.elements;
    var payload = {
      name: f.name.value.trim(),
      description: f.description.value.trim(),
      price: Number(f.price.value),
      categoryId: f.categoryId.value
    };
    if (!payload.name || !payload.description || !payload.categoryId) return;
    submitWrite("/api/products", payload, document.getElementById("h-prod"), "prod", this);
  });

  setTab("cat");
  setLang("ar");
  call("/health").then(loadAll, loadAll);
})();
</script>
</body>
</html>
`;
