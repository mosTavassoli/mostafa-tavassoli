import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const dynamic = "force-static";
export const dynamicParams = false;

const diagramsDir = join(process.cwd(), "public/diagrams");

// Diagrams are drawn with the dark palette; these are the light values from globals.css.
const lightColors: Record<string, string> = {
  "#16181d": "#fafbfc",
  "#1d2027": "#f3f5f7",
  "#eef0f3": "#171a1f",
  "#9aa3ad": "#57606b",
  "#4fb3a9": "#0f6f67",
  "#e5534b": "#c2362e",
};

export function generateStaticParams() {
  return readdirSync(diagramsDir).filter((file) => file.endsWith(".svg")).map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const svg = readFileSync(join(diagramsDir, file), "utf8")
    .replace(/#[\da-f]{6}\b/gi, (color) => lightColors[color.toLowerCase()] ?? color);
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
