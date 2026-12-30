import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import sharp from "sharp";

const root = process.argv[2];
if (!root) throw new Error("Usage: node scripts/build-city-policies.mjs <policy folder>");
const output = "public/city-policies";
const groups = new Map();
for (const file of fs.readdirSync(root, { recursive: true }).sort((a,b) => a.localeCompare(b, "zh", {numeric:true}))) {
  if (!/\.(png|jpe?g)$/i.test(file)) continue;
  const name = path.basename(file).split("__")[0];
  const year = Number((name.match(/20\d\d/) ?? file.match(/20\d\d/))?.[0]);
  const place = name.replace(/^.*?[）)]/, "").split(/科|特生|招生/)[0]
    .replace(/^.*?省|^(内蒙古|广西|山西|广东|黑龙江|贵州|福建|浙江|河北)/, "")
    .replace(/市市$/, "市").replace(/^(深圳|长沙)(?!市)/, "$1市")
    .replace("深圳市平山区", "深圳市坪山区").replace(/^深圳市盐田$/, "深圳市盐田区");
  if (/江苏省台州市|日照市居县/.test(name)) {
    console.warn("Check location:", file);
    continue;
  }
  const [, city, area] = place.match(/^(.+?)市(.*)$/) ?? ["", place, ""];
  if (!year || !/^[一-龥]{2,8}$/.test(city + area)) throw new Error(file);
  const key = city + ":" + area;
  if (!groups.has(key) || groups.get(key).year < year) groups.set(key, {city, area, year, files: []});
  if (groups.get(key).year === year) groups.get(key).files.push(file);
}
fs.mkdirSync(output, { recursive: true });
const manifest = {};
const tasks = [];
for (const {city, area, year, files} of groups.values()) {
  const pages = [];
  (manifest[city] ??= []).push({area, year, pages});
  for (const file of files) {
    const buffer = fs.readFileSync(path.join(root, file));
    const id = createHash("sha256").update(buffer).digest("hex").slice(0,16);
    if (pages.some(page => page.id === id)) continue;
    const page = { id };
    pages.push(page);
    tasks.push(async () => {
      const src = sharp(path.join(root, file));
      const {width,height} = await src.metadata();
      Object.assign(page, {width,height});
      for (const [suffix, size, quality] of [["", 820, 82], ["-hd", width, 92]]) {
        const target = path.join(output, id + suffix + ".webp");
        if (!fs.existsSync(target)) await src.clone().resize({width:size, withoutEnlargement:true}).webp({quality}).toFile(target);
      }
    });
  }
}
console.log(Object.keys(manifest).join(" "), Object.keys(manifest).length, groups.size, tasks.length);
await Promise.all(Array.from({length:4}, async () => { while (tasks.length) await tasks.shift()(); }));
fs.writeFileSync("lib/city-policies.json", JSON.stringify(manifest, null, 2) + "\n");
