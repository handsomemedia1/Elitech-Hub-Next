// Records the size of every picture used in articles, so the page can reserve
// its space and the text doesn't jump while pictures load. Runs before each build.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, extname } from "node:path";

const FOLDERS = ["/images/blog", "/assets/images/blog"];

/** Reads [width, height] from the file header, or null if it isn't recognised. */
function readSize(b) {
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") {
    const kind = b.toString("latin1", 12, 16);
    if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    if (kind === "VP8L") {
      const bits = b.readUInt32LE(21);
      return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
    }
  }
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.readUInt16BE(0) === 0xffd8) {
    let i = 2;
    while (i + 9 < b.length && b[i] === 0xff) {
      const marker = b[i + 1];
      const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
      if (isFrame) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

const lines = [];
for (const folder of FOLDERS) {
  const dir = join("public", folder);
  if (!existsSync(dir)) continue;
  const names = readdirSync(dir).sort();
  const all = new Set(names);
  for (const name of names) {
    if (!/\.(webp|jpe?g|png)$/i.test(name)) continue;
    const size = readSize(readFileSync(join(dir, name)));
    if (!size) continue;
    const webp = name.slice(0, -extname(name).length) + ".webp";
    // Third value: a lighter WebP copy of the same picture, when there is one.
    const entry = webp !== name && all.has(webp) ? [...size, `${folder}/${webp}`] : size;
    lines.push(`${JSON.stringify(`${folder}/${name}`)}: ${JSON.stringify(entry)}`);
  }
}

writeFileSync("src/data/imageSizes.json", `{\n${lines.join(",\n")}\n}\n`);
console.log(`Recorded ${lines.length} article image sizes`);
