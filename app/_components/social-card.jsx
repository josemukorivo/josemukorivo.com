import { readFile } from "node:fs/promises";
import path from "node:path";

import { ImageResponse } from "next/og";

import { SITE_NAME } from "../../lib/site";

export const socialImageSize = {
  width: 1200,
  height: 630
};

export const socialImageContentType = "image/png";

const BLUE = "#1736c9";
const SOFT = "#d6deff";
const FONT = "Schibsted Grotesk";
const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@500";
const PORTRAIT = path.join(
  process.cwd(),
  "app/_components/social-portrait.png"
);

let fontRequest;

/** The site's typeface. Without a network the card falls back to a plain one. */
async function loadFont() {
  try {
    const css = await fetch(FONT_CSS).then((response) => response.text());
    const url = css.match(/src: url\((.+?)\) format\('truetype'\)/)?.[1];

    if (!url) return undefined;

    const data = await fetch(url).then((response) => response.arrayBuffer());

    return [{ data, name: FONT, style: "normal", weight: 500 }];
  } catch {
    return undefined;
  }
}

/** The dot grid from the site's blue scenes, fading from the top right. */
function Dots() {
  const { width, height } = socialImageSize;
  const dots = [];

  for (let x = width - 14; x > width * 0.2; x -= 26) {
    for (let y = 14; y < height; y += 26) {
      const reach = (x / width - 0.2) / 0.8 - (y / height) * 0.8;

      if (reach > 0.04) {
        dots.push(
          <circle
            cx={x}
            cy={y}
            fill="#fff"
            key={`${x}-${y}`}
            opacity={reach * 0.5}
            r={1.3}
          />
        );
      }
    }
  }

  return (
    <svg
      height={height}
      style={{ left: 0, position: "absolute", top: 0 }}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
    >
      {dots}
    </svg>
  );
}

function getTitleSize(title) {
  if (title.length <= 10) return 250;
  if (title.length <= 30) return 146;
  if (title.length <= 50) return 116;
  if (title.length <= 72) return 98;
  return 80;
}

function SocialCard({ detail, portrait, title }) {
  return (
    <div
      style={{
        background: BLUE,
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        fontFamily: FONT,
        fontWeight: 500,
        height: "100%",
        justifyContent: "space-between",
        padding: "48px 56px 50px",
        position: "relative",
        width: "100%"
      }}
    >
      {portrait ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt=""
          height={socialImageSize.height}
          src={portrait}
          style={{ left: 0, position: "absolute", top: 0 }}
          width={socialImageSize.width}
        />
      ) : (
        <Dots />
      )}
      <div
        style={{
          display: "flex",
          fontSize: 30,
          justifyContent: "space-between",
          letterSpacing: "-0.02em"
        }}
      >
        <span>{SITE_NAME}</span>
        {portrait ? null : <span>josemukorivo.com</span>}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            fontSize: portrait ? 122 : getTitleSize(title),
            letterSpacing: "-0.05em",
            lineHeight: 0.98,
            marginLeft: "-0.04em",
            textWrap: "balance",
            whiteSpace: "pre-wrap"
          }}
        >
          {title}
        </div>
        {detail ? (
          <div
            style={{
              color: SOFT,
              display: "flex",
              fontSize: 30,
              letterSpacing: "-0.02em",
              marginTop: 34
            }}
          >
            {detail}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export async function createSocialImage({ detail, title, withPortrait }) {
  fontRequest ??= loadFont();

  const [fonts, portrait] = await Promise.all([
    fontRequest,
    withPortrait ? readFile(PORTRAIT) : null
  ]);

  return new ImageResponse(
    <SocialCard
      detail={detail}
      portrait={
        portrait
          ? `data:image/png;base64,${portrait.toString("base64")}`
          : undefined
      }
      title={title}
    />,
    { ...socialImageSize, fonts }
  );
}
