import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;

const DEFAULT_TITLE = "Understand your pay in Finland.";

export async function renderShareImage(title?: string | null) {
  const clean = (title || DEFAULT_TITLE).replace(/\s+/g, " ").trim().slice(0, 140) || DEFAULT_TITLE;
  const [regular, semibold] = await Promise.all([
    readFile(path.join(process.cwd(), "assets/fonts/Inter-Regular.ttf")),
    readFile(path.join(process.cwd(), "assets/fonts/Inter-SemiBold.ttf")),
  ]);
  const titleSize = clean.length > 90 ? 46 : clean.length > 60 ? 54 : 62;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#fbf9f5",
          color: "#1e252b",
          fontFamily: "Inter",
        }}
      >
        <div style={{ height: 16, width: "100%", backgroundColor: "#003730", display: "flex" }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            padding: "56px 72px 48px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 12,
                backgroundColor: "#003730",
                color: "#fbf9f5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 600,
              }}
            >
              L
            </div>
            <div
              style={{
                marginLeft: 18,
                fontSize: 24,
                letterSpacing: 3,
                color: "#184e46",
                fontWeight: 600,
              }}
            >
              LABOUR FINLAND
            </div>
          </div>

          <div
            style={{
              marginTop: 52,
              fontSize: titleSize,
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: -1,
              maxWidth: 1020,
              display: "flex",
            }}
          >
            {clean}
          </div>

          <div style={{ display: "flex", flex: 1 }} />

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              borderTop: "2px solid #e2ded6",
              paddingTop: 28,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 24, color: "#54606a", fontWeight: 400 }}>
                Sourced wages and working life in Finland
              </div>
              <div style={{ marginTop: 10, fontSize: 22, color: "#184e46", fontWeight: 600 }}>
                labourfinland.com
              </div>
            </div>
            <div style={{ fontSize: 20, color: "#54606a", fontWeight: 400 }}>
              Collective agreements
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: SHARE_WIDTH,
      height: SHARE_HEIGHT,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
      ],
    }
  );
}
