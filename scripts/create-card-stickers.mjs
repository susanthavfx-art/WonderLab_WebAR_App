// Generate original transparent PNG badge stickers for the Web AR card library.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { CARD_CATEGORIES, stickerPath } from "../src/lib/card-catalog.js";

const escape = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll("'", "&apos;");
await mkdir("public/template-stickers", { recursive: true });
for (const category of CARD_CATEGORIES) {
  const lines = category.title.replace(/ cards$/, "").split(" ");
  const middle = Math.ceil(lines.length / 2);
  const label =
    lines.length > 2
      ? [lines.slice(0, middle).join(" "), lines.slice(middle).join(" ")]
      : [lines.join(" ")];
  const icons = {
    christmas:
      '<path d="M256 90 200 205h112ZM256 128 187 237h138Z" fill="#357652"/><rect x="245" y="235" width="22" height="25" fill="#986846"/><circle cx="244" cy="169" r="8" fill="#f9c965"/>',
    "seasons-greetings":
      '<path d="M256 96v158M184 175h144M205 124l102 102M307 124 205 226" stroke="#648cc1" stroke-width="13" stroke-linecap="round"/><circle cx="256" cy="175" r="17" fill="#648cc1"/>',
    "new-year":
      '<circle cx="256" cy="175" r="14" fill="#e2a24d"/><path d="M256 95v52m0 56v52m-80-80h52m56 0h52m-137-57 35 35m44 44 35 35m0-114-35 35m-44 44-35 35" stroke="#de9752" stroke-width="11" stroke-linecap="round"/>',
    valentines:
      '<path d="M256 249C171 193 170 143 194 122c25-23 53-9 62 8 11-17 39-31 63-8 25 21 23 71-63 127Z" fill="#d66f91"/>',
    "sinhala-hindu-new-year":
      '<circle cx="256" cy="173" r="48" fill="#e2a84b"/><path d="M256 95v-19m0 195v-19m-78-79h-19m195 0h-19m-133-55-16-16m140 140-16-16m0-108 16-16M202 229l-16 16" stroke="#d68949" stroke-width="12" stroke-linecap="round"/>',
    vesak:
      '<path d="M199 130 256 98l57 32-11 91-46 40-46-40Z" fill="#e6b651" stroke="#955fa2" stroke-width="8"/><path d="M210 130h92M256 100v157" stroke="#fff4d3" stroke-width="8"/>',
    eid: '<path d="M282 94c-52 9-79 66-52 113 20 34 62 44 95 20-12 27-41 46-75 46-48 0-87-39-87-87 0-51 42-92 92-92 9 0 18 0 27 0Z" fill="#4c9f8f"/><circle cx="305" cy="128" r="11" fill="#e9bc67"/>',
    "mothers-day":
      '<circle cx="256" cy="174" r="25" fill="#ecb864"/><g fill="#d985a5"><circle cx="256" cy="122" r="31"/><circle cx="256" cy="226" r="31"/><circle cx="204" cy="174" r="31"/><circle cx="308" cy="174" r="31"/></g><circle cx="256" cy="174" r="23" fill="#f9d680"/>',
    "fathers-day":
      '<path d="m256 94 24 48 54 8-39 37 9 53-48-25-48 25 9-53-39-37 54-8Z" fill="#5e83b8"/>',
    halloween:
      '<ellipse cx="256" cy="177" rx="76" ry="64" fill="#e9894c"/><path d="M256 118v-28m-27 92-8-17m70 17-8-17m-55 40q38 32 77 0" fill="none" stroke="#674254" stroke-width="10" stroke-linecap="round"/>',
    birthday:
      '<rect x="193" y="168" width="126" height="70" rx="11" fill="#b29be1"/><path d="M190 168q16-28 33 0 16-28 33 0 16-28 33 0 15-28 30 0" fill="#fff"/><path d="M256 168v-50" stroke="#de9c75" stroke-width="9"/><path d="M256 109q-16 15 0 24 16-9 0-24" fill="#f5be63"/>',
    "wedding-invitation":
      '<circle cx="227" cy="169" r="51" fill="none" stroke="#dcb77c" stroke-width="18"/><circle cx="283" cy="183" r="51" fill="none" stroke="#bd8291" stroke-width="18"/>',
    "save-the-date":
      '<rect x="178" y="115" width="156" height="131" rx="15" fill="#fff" stroke="#786bae" stroke-width="10"/><path d="M180 148h152m-116-54v40m80-40v40" stroke="#786bae" stroke-width="10"/><path d="m256 212-25-23c-22-24 10-43 25-22 15-21 47-2 25 22Z" fill="#ca8baa"/>',
    "baby-announcement":
      '<ellipse cx="233" cy="209" rx="27" ry="37" fill="#83b6ce" transform="rotate(-25 233 209)"/><ellipse cx="286" cy="165" rx="27" ry="37" fill="#83b6ce" transform="rotate(25 286 165)"/><circle cx="206" cy="158" r="10" fill="#83b6ce"/><circle cx="314" cy="114" r="10" fill="#83b6ce"/>',
    anniversary:
      '<path d="M256 249C171 193 170 143 194 122c25-23 53-9 62 8 11-17 39-31 63-8 25 21 23 71-63 127Z" fill="#c48180"/><path d="M215 167c0-19 18-29 34-17" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>',
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${category.colors[0]}"/><stop offset="1" stop-color="${category.colors[1]}"/></linearGradient></defs>
    <rect x="16" y="16" width="480" height="480" rx="110" fill="url(#g)" stroke="#3b315b" stroke-width="9"/>
    <rect x="39" y="39" width="434" height="434" rx="87" fill="none" stroke="#fff" stroke-width="7" opacity=".72"/>
    <circle cx="256" cy="177" r="103" fill="#fff" opacity=".82"/>
    ${icons[category.id]}
    <text x="256" y="334" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="${label[0].length > 16 ? 27 : 34}" fill="#312a49">${escape(label[0])}</text>
    ${label[1] ? `<text x="256" y="376" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="${label[1].length > 16 ? 26 : 31}" fill="#312a49">${escape(label[1])}</text>` : ""}
    <text x="256" y="434" text-anchor="middle" font-family="sans-serif" font-size="20" letter-spacing="4" fill="#5c4c76">WONDERLAB • AR</text>
  </svg>`;
  await sharp(Buffer.from(svg))
    .png()
    .toFile(`public/${stickerPath(category.id)}`);
}
console.log(`Created ${CARD_CATEGORIES.length} original PNG sticker assets.`);
