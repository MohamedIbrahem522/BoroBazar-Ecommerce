// Node HTTP adapter for the demo on Cloudflare Workers.
import { httpServerHandler } from "cloudflare:node";
import app from "./demo/app.js";

const handler = httpServerHandler(app.listen(7860));

export default {
  async fetch(request, env, ctx) {
    // The Express app reads these from the global scope: one request may be
    // handled by an instance that has never seen the previous one, so the
    // workspace itself lives in D1 rather than in this module's memory.
    globalThis.__BORO_ENV = env;
    globalThis.__BORO_SECRET = env && env.BORO_DEMO_SECRET;
    return handler.fetch(request, env, ctx);
  },
};
