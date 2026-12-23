// Builds index.html: one file with everything in it, so it opens with a double click and needs no internet.
import { build } from "esbuild";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const same = { bundle: true, minify: true, write: false, logLevel: "warning", target: "es2022" };
const js = (await build({ ...same, entryPoints: ["src/main.js"], format: "iife", outfile: "demo.js", loader: { ".jpg": "dataurl" }, legalComments: "eof" })).outputFiles[0].text;
const css = (await build({ ...same, entryPoints: ["src/stijl.css"], outfile: "demo.css", loader: { ".woff2": "dataurl" } })).outputFiles[0].text;
const licences = readdirSync("licenses").sort().map((f) => `${f}\n\n${readFileSync(`licenses/${f}`, "utf8")}`).join("\n\n").replaceAll("--", "- -");
writeFileSync("index.html", `<!DOCTYPE html>
<!--
Licences of the library and the fonts in this file.

${licences}
-->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HAL's factory</title>
<meta name="claude:search" content="A demo of HAL, a team of AI agents. Follow one example idea through a 3D factory hall: brainstorm, plan, tests, build, review, logbook, exam and trust ladder. Buttons run real tests in the page. Violet hall at sunset with conveyor belts.">
<style>html,body{margin:0;height:100%;overflow:clip;background:#5a4f95}.fabhuis{position:fixed;inset:0;container:fab/inline-size}${css.replaceAll("</style", "<\\/style")}</style></head>
<body><div class="fabhuis"><div id="fab3d"></div></div><script>${js.replaceAll("</script", "<\\/script")}</script></body></html>
`);
