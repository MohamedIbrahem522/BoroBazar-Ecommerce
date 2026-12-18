// Node HTTP adapter for the in-memory demo on Cloudflare Workers.
import { httpServerHandler } from "cloudflare:node";
import app from "./demo/app.js";

export default httpServerHandler(app.listen(7860));
