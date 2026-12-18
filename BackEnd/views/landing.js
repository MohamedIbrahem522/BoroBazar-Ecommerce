/**
 * The landing page shown at "/" by both the real API and the hosted demo.
 * `mode` only changes the data note: "mongo" for the real API, "memory" for the demo.
 */
const noteByMode = {
  mongo: `<strong>This is a demo instance.</strong> It runs with its own MongoDB that is seeded with sample
    data when the service starts, so everything you see here is throwaway: the data resets whenever the
    service restarts. Write endpoints (signup, login, orders) do work, but treat the data as disposable.`,
  memory: `<strong>This is a hosted demo.</strong> It serves the sample catalogue from an in-memory store:
    five categories and twelve products, seeded when the function starts. Anything you create through the
    API is kept for the life of that instance and is lost when it restarts. The real API in the repository
    uses MongoDB with Mongoose models, with JWT and Google auth, OTP email verification, uploads, reviews
    and orders.`,
};

export const landingPage = (mode = "mongo") => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BoroBazar API</title>
<link rel="stylesheet" href="/assets/landing.css">
</head>
<body>
<div class="wrap">
  <h1>BoroBazar API</h1>
  <p class="lead">An e-commerce backend: JWT auth with refresh tokens, Google sign-in, email/OTP
  verification, categories, products, users, reviews and orders, image uploads and transactional email.
  Node.js, Express and MongoDB.</p>

  <div class="note">${noteByMode[mode] || noteByMode.mongo}</div>

  <h2>Try a read-only endpoint</h2>
  <ul class="links">
    <li><a href="/api/categories">GET /api/categories</a> - the categories</li>
    <li><a href="/api/products">GET /api/products</a> - the products</li>
    <li><a href="/health">GET /health</a> - service and data store status</li>
  </ul>

  <h2>Write and read it back</h2>
  <pre class="code">curl -X POST /api/categories \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Books"}'</pre>
  <p class="small">Creating a category or a product works on this demo. Products also take
  <code>description</code>, <code>price</code> and <code>categoryId</code>.</p>

  <h2>The rest of the API</h2>
  <ul class="links">
    <li><code>/api/auth</code> - signup, login, refresh token, forgot password, verify OTP, reset password, verify email, Google sign-in, logout, profile, change password</li>
    <li><code>/api/products</code> - list, get one, create, update, delete</li>
    <li><code>/api/categories</code> - list, create, update, delete</li>
    <li><code>/api/reviews</code>, <code>/api/orders</code>, <code>/api/users</code></li>
  </ul>
  <p class="small">In the real API, protected routes need a JWT: sign in through <code>/api/auth/login</code>
  and send the <code>accessToken</code> cookie.</p>

  <footer>
    <a href="https://github.com/MohamedIbrahem522/BoroBazar-Ecommerce">Source on GitHub</a> &middot;
    <a href="https://my-portfolio-gamma-five-35.vercel.app/">Portfolio</a>
  </footer>
</div>
</body>
</html>`;

export const landingCss = `
:root { color-scheme: light dark; }
* { box-sizing: border-box; }
body { margin: 0; background: #0b1220; color: #e6edf7;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; }
.wrap { max-width: 760px; margin: 0 auto; padding: 48px 22px 64px; }
h1 { font-size: 32px; margin: 0 0 10px; letter-spacing: -0.5px; }
h2 { font-size: 17px; margin: 32px 0 12px; color: #cfe0ff; }
p.lead { color: #9fb0c9; line-height: 1.65; font-size: 15px; margin: 0 0 24px; }
.note { background: #16203a; border: 1px solid #2a3a5c; border-left: 3px solid #f0b429;
  border-radius: 10px; padding: 16px 18px; color: #cfdcef; font-size: 14px; line-height: 1.65; }
.links { list-style: none; padding: 0; margin: 0; }
.links li { padding: 10px 0; border-bottom: 1px solid #1c2942; font-size: 14px; color: #b9c9e0; }
a { color: #7fb0ff; text-decoration: none; }
a:hover { text-decoration: underline; }
code { background: #16203a; padding: 2px 6px; border-radius: 6px; font-size: 13px; color: #d6e4ff; }
pre.code { background: #16203a; border: 1px solid #24314f; border-radius: 10px; padding: 14px 16px;
  overflow-x: auto; font-size: 12.5px; color: #d6e4ff; }
p.small { color: #8296b0; font-size: 13px; line-height: 1.7; }
footer { margin-top: 34px; color: #7d8ea8; font-size: 13px; line-height: 1.8; }
`;
