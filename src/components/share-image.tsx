import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { siteTitle } from "@/data/site";
import { formatLabels, verdictLabels } from "@/data/taxonomy";
import type { PostSummary } from "@/lib/posts";

export const shareSize = { width: 1200, height: 630 };

const colors = {
  bg: "#16181d", text: "#eef0f3", muted: "#9aa3ad", line: "#2c313b",
  "failure-found": "#e5534b", held: "#4fb3a9", inconclusive: "#9aa3ad",
};

export async function shareImage(post?: PostSummary) {
  const [sans, mono] = await Promise.all([
    // Reuse the sans font bundled by the pinned Next.js version.
    readFile(join(process.cwd(), "node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf")),
    readFile(join(process.cwd(), "src", "assets", "FragmentMono-Regular.ttf")),
  ]);
  const finding = post?.format === "finding" ? post : null;
  const verdictColor = finding ? colors[finding.verdict] : colors.held;
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%",
      padding: "56px 66px 44px", backgroundColor: colors.bg, color: colors.text, fontFamily: "Geist",
    }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", gap: 7 }}>
          {[0, 1, 2, 3, 4].map((index) => <span key={index} style={{
            width: 29, height: 8, borderRadius: 8, backgroundColor: index === 2 ? verdictColor : colors.held,
          }} />)}
        </div>
        <div style={{ marginTop: 27, fontFamily: "Fragment Mono", fontSize: 24, color: colors.muted }}>
          {post ? formatLabels[post.format] : "Mostafa Tavassoli"}
        </div>
        <div style={{ display: "block", marginTop: 15, fontSize: 66, lineHeight: 1.12, lineClamp: 2, overflow: "hidden" }}>
          {post?.title ?? siteTitle}
        </div>
        {finding && (
          <div style={{ display: "flex", flexDirection: "column", marginTop: 26, fontFamily: "Fragment Mono" }}>
            <div style={{ fontSize: 28, color: verdictColor }}>{verdictLabels[finding.verdict]}</div>
            <div style={{ display: "block", marginTop: 10, fontSize: 20, color: colors.muted, lineClamp: 2, overflow: "hidden" }}>
              {finding.limits}
            </div>
          </div>
        )}
      </div>
      <div style={{ borderTop: `2px solid ${colors.line}`, paddingTop: 17, fontSize: 24, color: colors.muted }}>
        Mostafa Tavassoli · Systems, tested and explained
      </div>
    </div>,
    { ...shareSize, fonts: [
      { name: "Geist", data: sans, style: "normal", weight: 400 },
      { name: "Fragment Mono", data: mono, style: "normal", weight: 400 },
    ] },
  );
}
