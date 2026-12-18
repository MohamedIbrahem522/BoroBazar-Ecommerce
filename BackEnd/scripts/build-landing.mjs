// Writes the static landing page Vercel serves at "/" from the same source the API uses.
import { writeFileSync, mkdirSync } from "node:fs";
import { landingPage, landingCss } from "../views/landing.js";

mkdirSync("public", { recursive: true });
writeFileSync("public/index.html", landingPage("memory").replace('href="/assets/landing.css"', 'href="/landing.css"'));
writeFileSync("public/landing.css", landingCss);
console.log("wrote public/index.html and public/landing.css");
