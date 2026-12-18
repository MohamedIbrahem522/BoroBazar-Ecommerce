/**
 * The landing page shown at "/" by both the real API and the hosted demo.
 * `mode` only changes the data note: "mongo" for the real API, "memory" for the demo.
 *
 * The page is one self-contained document: no framework, no build step, no CDN.
 * It fetches the running service for everything it shows, so the catalogue, the
 * endpoint responses and the write path are the live API's, not hardcoded text.
 */
export const landingPage = (mode = "mongo") => `<!doctype html>
<html lang="ar" dir="rtl" data-mode="${mode}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BoroBazar API</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%233ddc97'/%3E%3Ctext x='32' y='46' font-family='Arial' font-size='34' font-weight='bold' text-anchor='middle' fill='%2304140d'%3EB%3C/text%3E%3C/svg%3E">
<meta name="theme-color" content="#080c14">
<meta name="description" content="BoroBazar API: an e-commerce backend on Node.js, Express and MongoDB. Try every demo route and watch the catalogue come back live.">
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
  height: 84px; display: grid; place-items: center; font-size: 26px; font-weight: 800;
  color: rgba(255,255,255,0.92); letter-spacing: 1px;
  background: linear-gradient(135deg, hsl(var(--h) 55% 32%), hsl(var(--h) 48% 18%));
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
    <p class="lead" data-i18n="lead">الكتالوج اللي تحت جاي من الخدمة نفسها دلوقتي، وكل مسار متاح فيه زرار تجربه بيرجّع رد الخدمة الحقيقي: كود الحالة والوقت والـ JSON. مبني بـ Node.js وExpress، والنسخة الكاملة في الريبو شغالة على MongoDB.</p>
    <div class="stack"><span>Node.js</span><span>Express</span><span>MongoDB</span><span>JWT</span><span>Cloudinary</span></div>
    <div class="status" id="status"><span class="dot"></span><span data-i18n="checking">بنتأكد من الخدمة…</span></div>
  </section>

  <p class="note" id="note"></p>

  <section id="sec-data">
    <h2 data-i18n="dataTitle">البيانات الحيّة</h2>
    <p class="sub" data-i18n="dataSub">الأقسام والمنتجات دي جاية من GET /api/categories و GET /api/products وقت فتح الصفحة، مش مكتوبة في الصفحة.</p>
    <div class="chips" id="chips"></div>
    <div class="grid" id="grid"></div>
  </section>

  <section id="sec-explorer">
    <h2 data-i18n="explorerTitle">جرّب المسارات</h2>
    <p class="sub" data-i18n="explorerSub">دوس «جرّب» وهيبعت طلب حقيقي للخدمة ويعرض الرد اللي رجع، بكود الحالة ووقت الاستجابة.</p>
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

  <section id="sec-rest">
    <h2 data-i18n="restTitle">باقي الـ API</h2>
    <p class="sub" data-i18n="restSub">المسارات دي موجودة فعلاً في الكود اللي في الريبو، بس محتاجة MongoDB وصلاحيات JWT، فمش متاحة في النسخة التجريبية المستضافة دي.</p>
    <div id="rest"></div>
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
      lead: "الكتالوج اللي تحت جاي من الخدمة نفسها دلوقتي، وكل مسار متاح فيه زرار تجربه بيرجّع رد الخدمة الحقيقي: كود الحالة والوقت والـ JSON. مبني بـ Node.js وExpress، والنسخة الكاملة في الريبو شغالة على MongoDB.",
      checking: "بنتأكد من الخدمة…",
      online: "الخدمة شغالة",
      offline: "مش قادر أوصل للخدمة",
      retry: "حاول تاني",
      cats: "قسم",
      prods: "منتج",
      noteBold: "نسخة تجريبية مستضافة.",
      noteMongoBold: "نسخة تجريبية.",
      noteMongo: " الخدمة دي شغالة بقاعدة MongoDB خاصة بيها ومزروعة ببيانات تجريبية، فأي حاجة بتضيفها بتعتبر قابلة للفقدان. الـ API اللي في الريبو بيستخدم نفس الموديلات مع تسجيل دخول JWT وجوجل وتأكيد OTP ورفع صور وتقييمات وطلبات.",
      note: " البيانات بتتحفظ في الذاكرة وبترجع لحالتها الأصلية مع كل إعادة تشغيل، فأي حاجة بتضيفها هنا بتختفي بعدها. الـ API الحقيقي اللي في الريبو بيستخدم MongoDB مع Mongoose، تسجيل دخول بـ JWT وتاني بجوجل، تأكيد الإيميل بـ OTP، رفع صور على Cloudinary، تقييمات وطلبات.",
      dataTitle: "البيانات الحيّة",
      dataSub: "الأقسام والمنتجات دي جاية من GET /api/categories و GET /api/products وقت فتح الصفحة، مش مكتوبة في الصفحة.",
      explorerTitle: "جرّب المسارات",
      explorerSub: "دوس «جرّب» وهيبعت طلب حقيقي للخدمة ويعرض الرد اللي رجع، بكود الحالة ووقت الاستجابة.",
      writeTitle: "اكتب، وشوفه بيتضاف",
      writeSub: "أنشئ قسم أو منتج من هنا. الطلب بيروح للـ API فعلاً، والجديد بيظهر في الكتالوج اللي فوق على طول.",
      tabCat: "قسم جديد",
      tabProd: "منتج جديد",
      fName: "الاسم",
      fDesc: "الوصف",
      fPrice: "السعر",
      fCat: "القسم",
      create: "أنشئ",
      creating: "بيتبعت…",
      created: "تم الإنشاء وظهر في الكتالوج",
      failed: "الطلب رجع بخطأ",
      loadErr: "مقدرتش أجيب البيانات من الخدمة.",
      tryBtn: "جرّب",
      sending: "بيتبعت…",
      inStock: "متوفر",
      lowStock: "آخر",
      outStock: "نفد",
      notInDemo: "مش متاح في الديمو",
      needsDb: "محتاج MongoDB وJWT",
      restTitle: "باقي الـ API",
      restSub: "المسارات دي موجودة فعلاً في الكود اللي في الريبو، بس محتاجة MongoDB وصلاحيات JWT، فمش متاحة في النسخة التجريبية المستضافة دي.",
      foot: "BoroBazar API — Node.js، Express، MongoDB",
      areas: { categories: "الأقسام", products: "المنتجات", service: "الخدمة", auth: "الحسابات", users: "المستخدمين", reviews: "التقييمات", orders: "الطلبات" },
      desc: {
        catList: "كل الأقسام الموجودة في المتجر",
        catCreate: "بيضيف قسم جديد من الاسم",
        prodList: "كل المنتجات مع القسم بتاع كل واحد",
        prodOne: "منتج واحد بالـ id بتاعه",
        prodCreate: "بيضيف منتج: اسم، وصف، سعر، قسم",
        health: "حالة الخدمة وعدد الأقسام والمنتجات",
        catUpdate: "تعديل قسم (مع رفع صورة)",
        catDelete: "حذف قسم",
        prodUpdate: "تعديل منتج (مع رفع صورة)",
        prodDelete: "حذف منتج"
      }
    },
    en: {
      tagline: "E-commerce API",
      h1: "See the API working, not just a list of routes",
      lead: "The catalogue below comes from the running service right now, and every available route has a Try button that returns the real response: status code, timing and JSON. Built with Node.js and Express; the full version in the repository runs on MongoDB.",
      checking: "Checking the service…",
      online: "Service is up",
      offline: "Cannot reach the service",
      retry: "Try again",
      cats: "categories",
      prods: "products",
      noteBold: "Hosted demo.",
      noteMongoBold: "Demo instance.",
      noteMongo: " This service runs its own MongoDB seeded with sample data, so treat everything you add as disposable. The API in the repository uses the same models with JWT and Google auth, OTP verification, uploads, reviews and orders.",
      note: " The data lives in memory and resets to its seed on every restart, so anything you add here disappears with it. The real API in the repository uses MongoDB with Mongoose, JWT and Google sign-in, OTP email verification, Cloudinary uploads, reviews and orders.",
      dataTitle: "Live data",
      dataSub: "These categories and products come from GET /api/categories and GET /api/products when the page loads. Nothing here is hardcoded.",
      explorerTitle: "Try the routes",
      explorerSub: "Hit Try and the page sends a real request, then shows the response with its status code and timing.",
      writeTitle: "Write, then watch it appear",
      writeSub: "Create a category or a product here. The request goes to the API for real and the new record shows up in the catalogue above.",
      tabCat: "New category",
      tabProd: "New product",
      fName: "Name",
      fDesc: "Description",
      fPrice: "Price",
      fCat: "Category",
      create: "Create",
      creating: "Sending…",
      created: "Created and showing in the catalogue",
      failed: "The request came back with an error",
      loadErr: "Could not load data from the service.",
      tryBtn: "Try",
      sending: "Sending…",
      inStock: "in stock",
      lowStock: "left",
      outStock: "out of stock",
      notInDemo: "Not in the demo",
      needsDb: "Needs MongoDB and JWT",
      restTitle: "The rest of the API",
      restSub: "These routes exist in the repository code, but they need MongoDB and JWT access, so they are not available in this hosted demo.",
      foot: "BoroBazar API — Node.js, Express, MongoDB",
      areas: { categories: "Categories", products: "Products", service: "Service", auth: "Auth", users: "Users", reviews: "Reviews", orders: "Orders" },
      desc: {
        catList: "Every category in the store",
        catCreate: "Creates a category from a name",
        prodList: "All products, each with its category",
        prodOne: "One product by its id",
        prodCreate: "Creates a product: name, description, price, category",
        health: "Service health and record counts",
        catUpdate: "Updates a category (with image upload)",
        catDelete: "Deletes a category",
        prodUpdate: "Updates a product (with image upload)",
        prodDelete: "Deletes a product"
      }
    }
  };

  var LANG = "ar";
  var S = { cats: null, prods: null, health: null, err: null, tab: "cat", fresh: {} };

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

  function pretty(text) { try { return JSON.stringify(JSON.parse(text), null, 2); } catch (e) { return text; } }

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

  var GROUPS = [
    { area: "categories", rows: [
      { m: "GET", p: "/api/categories", demo: true, d: "catList" },
      { m: "POST", p: "/api/categories", demo: true, d: "catCreate", body: "cat" },
      { m: "PATCH", p: "/api/categories/:categoryId", demo: false, d: "catUpdate" },
      { m: "DELETE", p: "/api/categories/:categoryId", demo: false, d: "catDelete" }
    ] },
    { area: "products", rows: [
      { m: "GET", p: "/api/products", demo: true, d: "prodList" },
      { m: "GET", p: "/api/products/:productId", demo: true, d: "prodOne", one: true },
      { m: "POST", p: "/api/products", demo: true, d: "prodCreate", body: "prod" },
      { m: "PATCH", p: "/api/products/:productId", demo: false, d: "prodUpdate" },
      { m: "DELETE", p: "/api/products/:productId", demo: false, d: "prodDelete" }
    ] },
    { area: "service", rows: [
      { m: "GET", p: "/health", demo: true, d: "health" }
    ] }
  ];

  var REST = [
    { area: "auth", rows: [
      ["POST", "/api/auth/signup"], ["POST", "/api/auth/login"], ["POST", "/api/auth/refresh-token"],
      ["POST", "/api/auth/forgot-password"], ["POST", "/api/auth/verify-otp"], ["POST", "/api/auth/reset-password"],
      ["POST", "/api/auth/verify-email"], ["POST", "/api/auth/google"], ["POST", "/api/auth/logout"],
      ["GET", "/api/auth/profile"], ["PUT", "/api/auth/change-password"]
    ] },
    { area: "users", rows: [
      ["GET", "/api/users"], ["GET", "/api/users/:id"], ["POST", "/api/users"],
      ["PUT", "/api/users/myprofile/:id"], ["PUT", "/api/users/update-user/:id"],
      ["PUT", "/api/users/password/:id"], ["DELETE", "/api/users/:id"]
    ] },
    { area: "reviews", rows: [
      ["GET", "/api/reviews"], ["POST", "/api/reviews"],
      ["PATCH", "/api/reviews/:reviewId"], ["DELETE", "/api/reviews/:reviewId"]
    ] },
    { area: "orders", rows: [
      ["GET", "/api/orders"], ["POST", "/api/orders"], ["GET", "/api/orders/:id"],
      ["GET", "/api/orders/all"], ["GET", "/api/orders/user/:userId"], ["PUT", "/api/orders/:id/status"]
    ] }
  ];

  function areaName(a) { var x = D[LANG].areas[a]; return x || a; }
  function methodCls(m) { return "m " + String(m).toLowerCase(); }
  function parseOrNull(txt) { try { return JSON.parse(txt); } catch (e) { return null; } }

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
    box.appendChild(h("span", "sep", "·"));
    box.appendChild(h("span", null, num(S.health.categories) + " " + t("cats")));
    box.appendChild(h("span", "sep", "·"));
    box.appendChild(h("span", null, num(S.health.products) + " " + t("prods")));
    if (S.health.dataStore) {
      box.appendChild(h("span", "sep", "·"));
      box.appendChild(h("span", null, S.health.dataStore));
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
      var c = S.cats[i];
      var n = 0;
      if (S.prods) for (var j = 0; j < S.prods.length; j++) if (catOf(S.prods[j]).id === c._id) n++;
      var chip = h("span", "chip", c.name);
      chip.appendChild(h("i", null, String(n)));
      box.appendChild(chip);
    }
  }

  function renderGrid() {
    var box = document.getElementById("grid");
    box.textContent = "";
    if (S.err) {
      var e = h("div", "err", t("loadErr"));
      box.appendChild(e);
      return;
    }
    if (!S.prods) {
      for (var k = 0; k < 6; k++) box.appendChild(h("div", "skel"));
      return;
    }
    for (var i = 0; i < S.prods.length; i++) {
      var p = S.prods[i];
      var cat = catOf(p);
      var card = h("article", "card");
      if (S.fresh.prod === p._id) card.className += " new";
      var th = h("div", "thumb", initial(p.name));
      th.style.setProperty("--h", String(hue(cat.name || p.name || "")));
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

  function reqLine(method, url, body) {
    var box = h("div", "req");
    box.appendChild(h("div", "req-line", method + " " + url));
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

  function runTry(row, btn, resBox) {
    var url = row.p, opts = { method: row.m, headers: {} };
    if (row.one) {
      if (!S.prods || !S.prods.length) return;
      url = "/api/products/" + S.prods[0]._id;
    }
    if (row.body === "cat") {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify({ name: "Demo " + Math.random().toString(36).slice(2, 7) });
    }
    if (row.body === "prod") {
      if (!S.cats || !S.cats.length) return;
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify({
        name: "Demo Product " + Math.random().toString(36).slice(2, 6),
        description: "Created from the Try button on the landing page.",
        price: 199,
        categoryId: S.cats[0]._id
      });
    }
    btn.disabled = true;
    btn.textContent = t("sending");
    resBox.textContent = "";
    var req = reqLine(row.m, url, opts.body);
    call(url, opts).then(function (r) {
      showResult(resBox, r, req);
      if (row.m !== "GET") loadAll();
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
      var grp = h("div", "grp");
      var head = h("h3", null, areaName(GROUPS[g].area));
      grp.appendChild(head);
      for (var i = 0; i < GROUPS[g].rows.length; i++) {
        var row = GROUPS[g].rows[i];
        var ep = h("div", "ep");
        var line = h("div", "ep-head");
        line.appendChild(h("span", methodCls(row.m), row.m));
        line.appendChild(h("code", "path", row.p));
        var resBox = h("div", "res");
        if (row.demo) {
          var btn = h("button", "btn try", t("tryBtn"));
          btn.type = "button";
          (function (rw, bt, rb) {
            bt.onclick = function () { runTry(rw, bt, rb); };
          })(row, btn, resBox);
          line.appendChild(btn);
        } else {
          line.appendChild(h("span", "tag", t("notInDemo")));
        }
        ep.appendChild(line);
        var d = D[LANG].desc[row.d];
        if (d) ep.appendChild(h("p", "ep-desc", d));
        ep.appendChild(resBox);
        grp.appendChild(ep);
      }
      box.appendChild(grp);
    }
  }

  function renderRest() {
    var box = document.getElementById("rest");
    box.textContent = "";
    for (var g = 0; g < REST.length; g++) {
      var grp = h("div", "grp");
      var head = h("h3", null, areaName(REST[g].area));
      head.appendChild(h("span", "tag", t("needsDb")));
      grp.appendChild(head);
      var table = h("table", "rtable");
      var tbody = document.createElement("tbody");
      for (var i = 0; i < REST[g].rows.length; i++) {
        var tr = document.createElement("tr");
        var td1 = document.createElement("td");
        td1.appendChild(h("span", methodCls(REST[g].rows[i][0]), REST[g].rows[i][0]));
        var td2 = document.createElement("td");
        td2.appendChild(h("code", null, REST[g].rows[i][1]));
        var td3 = document.createElement("td");
        td3.appendChild(h("span", null, t("notInDemo")));
        tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3);
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      grp.appendChild(table);
      box.appendChild(grp);
    }
  }

  function renderAll() {
    renderStatus();
    renderChips();
    renderGrid();
    fillSelect();
  }

  function loadAll() {
    return Promise.all([call("/health"), call("/api/categories"), call("/api/products")]).then(function (res) {
      var hl = parseOrNull(res[0].text), ca = parseOrNull(res[1].text), pr = parseOrNull(res[2].text);
      if (!hl || !ca || !pr) throw new Error("bad response");
      S.health = hl;
      S.cats = ca.data || [];
      S.prods = pr.data || [];
      S.err = null;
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
    renderRest();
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
  loadAll();
})();
</script>
</body>
</html>
`;
