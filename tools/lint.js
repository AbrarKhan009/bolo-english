// Lints the app's JavaScript as it runs on the phone: all web/src files joined in build order, so a name used in one
// file and defined in another is found, and a name defined nowhere (a typo) is an error.
import { ESLint } from "eslint";
import js from "@eslint/js";
import globals from "globals";
import fs from "node:fs";

const src = fs.readFileSync("scripts/build_web.py", "utf8");
const order = ["data.js", "pos.js", "vocab.js", "vocab2.js", "xdef.js",
  ...fs.readdirSync("web/src").filter(f => /^vb\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(2)) - parseInt(b.slice(2))),
  ...JSON.parse(src.match(/order \+= (\['en\.js'[^\]]*\])/)[1].replace(/'/g, '"'))];
let code = "", map = [];
for (const f of order) { const t = fs.readFileSync("web/src/" + f, "utf8"); map.push([code.split("\n").length, f]); code += t + "\n"; }
code = code.replace("/*__QR__*/", "const QR_SVG=\"\";").replace(/__CONTENT_VER__/g, "0").replace(/__CONTENT_DATE__|__APK_NAME__/g, "x");
const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: [js.configs.recommended, {
  languageOptions: { ecmaVersion: 2022, sourceType: "script", globals: { ...globals.browser } },
  rules: {
    "no-unused-vars": ["warn", { vars: "local", args: "none", caughtErrors: "none" }],
    "no-empty": "off", "no-useless-escape": "off", "no-cond-assign": "off", "no-prototype-builtins": "off",
    "no-control-regex": "off", "no-misleading-character-class": "off", "no-sequences": "off",
    "preserve-caught-error": "off", "no-useless-assignment": "warn",
  } }] });
const [r] = await eslint.lintText(code, { filePath: "app.js" });
const where = line => { let f = map[0]; for (const m of map) if (m[0] <= line) f = m; return `${f[1]}:${line - f[0] + 1}`; };
let errors = 0, warnings = 0;
for (const m of r.messages) {
  if (m.severity === 2) errors++; else warnings++;
  console.log(`${m.severity === 2 ? "error" : "warn "} ${where(m.line)}  ${m.message} (${m.ruleId})`);
}
console.log(`\n${errors} errors, ${warnings} warnings`);
process.exit(errors ? 1 : 0);
