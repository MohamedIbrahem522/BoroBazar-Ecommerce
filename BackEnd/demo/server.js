/**
 * Standalone entry for hosts that run a long-lived Node process (Render, Railway,
 * Fly). Vercel uses api/index.mjs instead. Render sets PORT itself; the app has to
 * bind 0.0.0.0, which Express does by default.
 */
import app from "./app.js";

const port = process.env.PORT || 4000;

app.listen(port, "0.0.0.0", () => {
  console.log("[borobazar-demo] listening on " + port);
});
