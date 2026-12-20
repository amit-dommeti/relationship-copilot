import { build } from "esbuild";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { strict as assert } from "node:assert";

// Publish only the four static browser assets. A server, schema, credentials
// and personal exports have no role in the public build.
const target = "dist/demo";
await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
const bundle = await build({
  entryPoints: ["web/app.js"],
  bundle: true,
  format: "esm",
  minify: true,
  target: "es2022",
  // The CSV library includes an optional remote loader. This build parses
  // embedded sample rows only and has no network capability.
  define: { __PUBLIC_DEMO__: "true", XMLHttpRequest: "undefined" },
  legalComments: "inline",
  write: false,
});
const script = bundle.outputFiles[0].text;
assert.match(script, /Fictional contacts only/);
assert.doesNotMatch(
  script,
  /\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage)\b/,
);
assert.doesNotMatch(
  script,
  /\btype="file"|Leave demo|id="login-form"|Open LinkedIn/,
);
const policy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "connect-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
].join("; ");
const html = (await readFile("web/index.html", "utf8"))
  .replace(
    "<head>",
    '<head>\n    <meta http-equiv="Content-Security-Policy" content="' +
      policy +
      '">',
  )
  .replaceAll('="/', '="./');
assert.doesNotMatch(html, /(?:src|href)="(?:\/|https?:)/);
await writeFile(target + "/app.js", script);
await writeFile(target + "/index.html", html);
const styles = await Promise.all(
  ["styles.css", "draft-tour.css"].map((name) =>
    readFile("web/" + name, "utf8"),
  ),
);
await writeFile(target + "/styles.css", styles.join("\n"));
await copyFile("web/favicon.svg", target + "/favicon.svg");
console.log("Fictional, in-memory demo built at dist/demo");
