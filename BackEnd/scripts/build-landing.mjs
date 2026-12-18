// Writes the static landing page Vercel serves at "/" from the same source the API uses.
import { writeFileSync, mkdirSync } from "node:fs";
import { landingPage } from "../views/landing.js";

mkdirSync("public", { recursive: true });
writeFileSync("public/index.html", landingPage("memory"));
console.log("wrote public/index.html");
