// Makes the Lahjio profile pictures for social media in brand/social/,
// as SVG (source) and PNG (ready to upload), from the classic smiling-face logo.
//
//   node scripts/make-social-logos.mjs
//
// The logo is drawn from simple shapes (two eye dots, a curved smile, a nose dot),
// so this script paints the PNG itself and needs no extra packages: only Node's
// built-in zlib to compress the image.

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const OUT = "brand/social";

// Logo colours (same as public/icon.svg)
const LIME = "#C8F26D";
const MIDNIGHT = "#13102B";
const INDIGO = "#5145E5";

// The face in a 200 x 200 box, moved up by 14 so it sits in the middle of a round crop.
const LIFT = 14;
const eyes = [
  { x: 74, y: 78 - LIFT, r: 13 },
  { x: 126, y: 78 - LIFT, r: 13 },
];
const nose = { x: 100, y: 124 - LIFT, r: 10 };
// The smile: two quadratic curves (M46 108 Q46 160 100 160 Q154 160 154 108), 16 thick, round ends
const smile = [
  [[46, 108 - LIFT], [46, 160 - LIFT], [100, 160 - LIFT]],
  [[100, 160 - LIFT], [154, 160 - LIFT], [154, 108 - LIFT]],
];
const SMILE_HALF_WIDTH = 8;

// One file per platform. "pad" adds space around the face (LinkedIn shows a square, not a circle).
const targets = [
  { name: "lahjio-facebook-1080", size: 1080, pad: 0, note: "Facebook profile picture (shown as a circle)" },
  { name: "lahjio-instagram-1080", size: 1080, pad: 0, note: "Instagram profile picture (shown as a circle)" },
  { name: "lahjio-whatsapp-640", size: 640, pad: 0, note: "WhatsApp / WhatsApp Business profile picture (shown as a circle)" },
  { name: "lahjio-linkedin-400", size: 400, pad: 12, note: "LinkedIn company logo (shown as a square)" },
];

// ---------- SVG ----------

function svgFor({ size, pad, note }) {
  const box = 200 + pad * 2;
  const d = smile
    .map(([a, c, b], i) => `${i === 0 ? `M${a[0]} ${a[1]} ` : ""}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`)
    .join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${-pad} ${-pad} ${box} ${box}">
  <!-- Lahjio ${note}. Classic smiling face: eyes = the dots of ت, smile = the bowl of ن, nose = its dot. -->
  <rect x="${-pad}" y="${-pad}" width="${box}" height="${box}" fill="${LIME}"/>
  <circle cx="${eyes[0].x}" cy="${eyes[0].y}" r="${eyes[0].r}" fill="${MIDNIGHT}"/>
  <circle cx="${eyes[1].x}" cy="${eyes[1].y}" r="${eyes[1].r}" fill="${MIDNIGHT}"/>
  <path d="${d}" fill="none" stroke="${MIDNIGHT}" stroke-width="${SMILE_HALF_WIDTH * 2}" stroke-linecap="round"/>
  <circle cx="${nose.x}" cy="${nose.y}" r="${nose.r}" fill="${INDIGO}"/>
</svg>
`;
}

// ---------- PNG painting ----------

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// The smile as many short straight pieces, so we can measure distance to it
function smilePoints() {
  const pts = [];
  for (const [a, c, b] of smile) {
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const u = 1 - t;
      pts.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
    }
  }
  return pts;
}

function distToSegment(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

// How much of a pixel a shape covers, from the distance to its edge (smooth edges)
const cover = (edgeDistancePx) => Math.max(0, Math.min(1, 0.5 - edgeDistancePx));

function paint({ size, pad }) {
  const box = 200 + pad * 2;
  const unitsPerPx = box / size;
  const pts = smilePoints();
  const bg = hex(LIME);
  const ink = hex(MIDNIGHT);
  const indigo = hex(INDIGO);
  const pixels = Buffer.alloc(size * size * 3);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Centre of this pixel in logo units
      const ux = (x + 0.5) * unitsPerPx - pad;
      const uy = (y + 0.5) * unitsPerPx - pad;

      // Midnight parts: eyes and smile
      let inkCover = 0;
      for (const e of eyes) inkCover = Math.max(inkCover, cover((Math.hypot(ux - e.x, uy - e.y) - e.r) / unitsPerPx));
      if (uy > 90 - LIFT) {
        let d = Infinity;
        for (let i = 1; i < pts.length; i++) d = Math.min(d, distToSegment(ux, uy, pts[i - 1], pts[i]));
        inkCover = Math.max(inkCover, cover((d - SMILE_HALF_WIDTH) / unitsPerPx));
      }
      const noseCover = cover((Math.hypot(ux - nose.x, uy - nose.y) - nose.r) / unitsPerPx);

      const o = (y * size + x) * 3;
      for (let k = 0; k < 3; k++) {
        let v = bg[k] * (1 - inkCover) + ink[k] * inkCover;
        v = v * (1 - noseCover) + indigo[k] * noseCover;
        pixels[o + k] = Math.round(v);
      }
    }
  }
  return pixels;
}

// ---------- PNG file ----------

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function pngFile(size, rgb) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // 8 bits per colour
  header[9] = 2; // RGB, no transparency
  // Each row starts with a 0 byte ("no filter")
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) rgb.copy(raw, y * (size * 3 + 1) + 1, y * size * 3, (y + 1) * size * 3);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------- Write the files ----------

fs.mkdirSync(OUT, { recursive: true });
for (const t of targets) {
  fs.writeFileSync(path.join(OUT, `${t.name}.svg`), svgFor(t));
  fs.writeFileSync(path.join(OUT, `${t.name}.png`), pngFile(t.size, paint(t)));
  console.log(`${t.name}: ${t.size} x ${t.size}`);
}
