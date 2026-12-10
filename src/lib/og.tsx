import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const OG_SIZE = { width: 1200, height: 630 };

/** Генерує Open Graph-зображення 1200×630 (шрифт Cormorant Garamond, OFL). */
export async function renderOg({ title, subtitle }: { title: string; subtitle: string }) {
  const dir = join(process.cwd(), "src/assets/fonts");
  const [cyr, lat] = await Promise.all([
    readFile(join(dir, "cormorant-garamond-cyrillic-600-normal.woff")),
    readFile(join(dir, "cormorant-garamond-latin-600-normal.woff")),
  ]);
  const stripes = Array.from({ length: 14 }, (_, i) => i);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1e1a16", color: "#f6f1e9" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, width: 760 }}>
          <div style={{ display: "flex", fontSize: 40, letterSpacing: 6, color: "#d9b27c" }}>{site.name}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 84, lineHeight: 1.02 }}>{title}</div>
            <div style={{ display: "flex", fontSize: 36, marginTop: 24, color: "#d9cdbb" }}>{subtitle}</div>
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#b9ab97" }}>Концептуальна візуалізація · {site.launchStatus.toLowerCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "linear-gradient(135deg, #dcb88a, #c39a68 55%, #8c6a43)" }}>
          {stripes.map((i) => (
            <div
              key={i}
              style={{
                display: "flex",
                flex: 1,
                borderBottom: "6px solid rgba(74, 52, 37, 0.45)",
                borderTop: "4px solid rgba(255, 240, 215, 0.55)",
                marginLeft: i % 2 ? 24 : 0,
                marginRight: i % 2 ? 0 : 24,
                borderRadius: 40,
              }}
            />
          ))}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Cormorant", data: cyr, weight: 600, style: "normal" },
        { name: "Cormorant", data: lat, weight: 600, style: "normal" },
      ],
    },
  );
}
