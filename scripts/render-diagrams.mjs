import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const image = "minlag/mermaid-cli:11.12.0@sha256:bad64c9d9ad917c8dfbe9d9e9c162b96f6615ff019b37058638d16eb27ce7783";
const sourcesDir = new URL("../diagrams/", import.meta.url);
const outputDir = new URL("../public/diagrams/", import.meta.url);
const config = new URL("mermaid.json", sourcesDir);
const lock = new URL("diagrams.lock.json", outputDir);
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const normalized = (file) => readFileSync(file, "utf8").replace(/\r\n?/g, "\n");

function inputs() {
  const sources = readdirSync(sourcesDir).filter((file) => file.endsWith(".mmd")).sort();
  return sources.map((file) => {
    const name = file.slice(0, -4);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
      throw new Error(`${file}: use a lowercase kebab-case diagram name.`);
    }
    return { file, name, source: normalized(new URL(file, sourcesDir)), svg: new URL(`${name}.svg`, outputDir) };
  });
}

function manifest(diagrams, getSvg) {
  return `${JSON.stringify({
    renderer: image,
    configSha256: sha256(normalized(config)),
    diagrams: Object.fromEntries(diagrams.map((diagram) => [diagram.file, {
      sourceSha256: sha256(diagram.source),
      svgSha256: sha256(getSvg(diagram)),
    }])),
  }, null, 2)}\n`;
}

export function validateDiagrams() {
  const expected = manifest(inputs(), ({ file, svg }) => {
    if (!existsSync(svg)) throw new Error(`${file}: missing SVG; run npm run diagrams.`);
    return readFileSync(svg);
  });
  if (!existsSync(lock) || normalized(lock) !== expected) {
    throw new Error("Missing or stale diagrams.lock.json; run npm run diagrams and review the SVGs.");
  }
}

function renderDiagrams() {
  // Stream the normalized source and SVG; only the shared config is mounted.
  const diagrams = inputs();
  const rendered = new Map(diagrams.map(({ file, name, source }) => {
    const result = spawnSync("docker", [
      "run", "--rm", "-i", "--network", "none",
      "--mount", `type=bind,source=${fileURLToPath(config)},target=/data/mermaid.json,readonly`,
      image, "--quiet", "--input", "-", "--output", "-", "--outputFormat", "svg",
      "--configFile", "/data/mermaid.json", "--backgroundColor", "transparent", "--svgId", name,
    ], { input: source, maxBuffer: 8 * 1024 * 1024 });
    if (result.error || result.status !== 0 || !result.stdout?.toString("utf8").startsWith("<svg")) {
      throw new Error(`${file}: Mermaid render failed. Run docker version and check the source.\n${result.error ?? result.stderr?.toString("utf8") ?? ""}`);
    }
    return [file, result.stdout];
  }));
  const nextLock = manifest(diagrams, ({ file }) => rendered.get(file));
  for (const { file, svg } of diagrams) {
    const bytes = rendered.get(file);
    if (!existsSync(svg) || !bytes.equals(readFileSync(svg))) writeFileSync(svg, bytes);
  }
  if (!existsSync(lock) || normalized(lock) !== nextLock) writeFileSync(lock, nextLock);
  console.log(`Rendered ${diagrams.length} diagrams with ${image}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    renderDiagrams();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
