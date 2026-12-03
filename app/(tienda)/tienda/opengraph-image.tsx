import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

// Vista previa que se ve al pasar el link de la tienda por WhatsApp,
// Instagram o Facebook. Se genera una vez y se cachea.
export const alt = "Bebidas Moe: pedí online y te lo llevamos en el momento";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(path.join(process.cwd(), "public", "logo-moe.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background: "#ffffff",
          padding: "0 80px",
          fontFamily: "sans-serif",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={330} height={330} alt="" />
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 70 }}>
          <div style={{ fontSize: 92, fontWeight: 800, color: "#111111", lineHeight: 1.02, letterSpacing: -2 }}>
            Bebidas Moe
          </div>
          <div style={{ fontSize: 44, color: "#444444", marginTop: 22, lineHeight: 1.2 }}>
            Pedí online y te lo llevamos en el momento
          </div>
          <div style={{ fontSize: 34, color: "#C8201A", marginTop: 28, fontWeight: 700 }}>
            Olavarría · Laprida
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
