import { build } from "esbuild";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";

const root = fileURLToPath(new URL("../", import.meta.url));
const exportDir = process.argv[2] === "--export" ? process.argv[3] : null;
const catalog = JSON.parse(await readFile(join(root, "lib/city-policies.json"), "utf8"));
const bundle = await build({
  absWorkingDir: root,
  stdin: {
    resolveDir: root, loader: "tsx", contents: `
      import { createRoot } from "react-dom/client";
      import AdmissionDemo from "./app/demo/admission/page";
      import { CoursePlanViewer } from "./components/CoursePlanViewer";
      import "./app/globals.css";
      import "./app/course-plan/course-plan.css";
      const root = createRoot(document.getElementById("preview"));
      if (location.pathname === "/course-plan" || location.pathname.endsWith("/plan.html")) {
        root.render(<CoursePlanViewer initialPayload={{
          student: "演示学员", courseLine: "python", targetClass: "英才班", score: "A+",
          region: "山东省青岛市", growth: { month: 3, day: 15, first: 5, second: 7, third: 9 }
        }} />);
      } else {
        AdmissionDemo({searchParams: Promise.resolve({city: "qingdao"})}).then(el => root.render(el));
      }
    `
  },
  bundle: true,
  jsx: "automatic",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: "admission-preview.js",
  write: false,
  external: ["/images/*"],
  plugins: [{
    name: "preview-links",
    setup(plugin) {
      if (exportDir) {
        plugin.onResolve({filter: /^@\/lib\/query-scope$/}, () => ({path: "return", namespace: "preview"}));
        plugin.onLoad({filter: /^return$/, namespace: "preview"}, () => ({
          contents: 'export const queryEntryPath = () => "./", queryResultPath = queryEntryPath;'
        }));
      }
      plugin.onResolve({filter: /^next\/link$/}, () => ({path: "link", namespace: "preview"}));
      plugin.onLoad({filter: /^link$/, namespace: "preview"}, () => ({
        loader: "jsx",
        resolveDir: root,
        contents: exportDir
          ? 'export default function Link(props) { return <a {...props} href="./plan.html" />; }'
          : 'export default function Link(props) { return <a {...props} />; }'
      }));
    }
  }]
});
const files = new Map(bundle.outputFiles.map(file => [
  file.path.endsWith(".css") ? "/admission-preview.css" : "/admission-preview.js",
  [file.path.endsWith(".css") ? "text/css" : "text/javascript", file.contents, gzipSync(file.contents)]
]));
const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>英才班录取流程 · 临时演示</title><link rel="stylesheet" href="/admission-preview.css"><div id="preview"></div><script defer src="/admission-preview.js"></script></html>`;
const assets = new Set([
  "/images/admission-header.svg", "/images/lab-logo-color.webp",
  "/images/course-plan/showcase/codemao.webp",
  "/images/course-plan/growth-map.webp", "/images/course-plan/python-yingcai-schedule.jpg",
  "/images/course-plan/plan-consensus-background.png"
]);
for (const id of ["07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19"]) {
  for (const size of ["card", "detail"]) {
    assets.add(`/images/course-plan/showcase/${id}-${size}.webp`);
  }
}
for (const group of catalog["青岛"]) {
  for (const {id} of group.pages) {
    assets.add(`/city-policies/${id}.webp`);
    assets.add(`/city-policies/${id}-hd.webp`);
  }
}
const admissionHtml = html.replace('<div id="preview">', '<div role="note" style="position:relative;z-index:1;text-align:center;padding:.5rem;background:#fff5e3;color:#794123;font:13px system-ui">演示数据，仅供体验，不提交学位预约</div><div id="preview">');
if (exportDir) {
  await mkdir(exportDir);
  for (const [path, page] of [["index.html", admissionHtml], ["plan.html", html]]) {
    await writeFile(join(exportDir, path), page.replaceAll('"/admission-preview.', '"./admission-preview.'));
  }
  // The portable preview must resolve all resources inside its own directory.
  for (const [path, [, bytes]] of files) {
    const output = Buffer.from(bytes).toString("utf8")
      .replaceAll("/images/", "./images/").replaceAll("/city-policies/", "./city-policies/")
      .replaceAll("/api/students/course-time", "./disabled");
    await writeFile(join(exportDir, path.slice(1)), output);
  }
  for (const path of assets) {
    const dest = join(exportDir, path.slice(1));
    await mkdir(dirname(dest), {recursive: true});
    await copyFile(join(root, "public", path.slice(1)), dest);
  }
  console.log(`Exported ${assets.size} assets to ${exportDir}`);
  process.exit(0);
}
const mime = { webp: "image/webp", svg: "image/svg+xml", jpg: "image/jpeg", png: "image/png" };
const server = createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") return res.writeHead(405).end();
  const pathname = (req.url ?? "/").split("?")[0];
  if (pathname === "/result") return res.writeHead(302, {Location: "/"}).end();
  let file = files.get(pathname);
  if (pathname === "/course-plan") file = ["text/html", html];
  if (pathname === "/" || pathname === "/demo/admission") {
    file = ["text/html", admissionHtml];
  }
  if (!file && assets.has(pathname)) {
    try {
      file = [mime[pathname.split(".").pop()], await readFile(join(root, "public", pathname.slice(1)))];
    } catch { return res.writeHead(404).end(); }
  }
  if (!file) return res.writeHead(404).end();
  const gzip = file[2] && /\bgzip\b/.test(req.headers["accept-encoding"] ?? "");
  res.writeHead(200, {
    ...(gzip ? {"Content-Encoding": "gzip"} : {}),
    ...(file[2] ? {Vary: "Accept-Encoding"} : {}),
    "Content-Type": file[0] + (file[0].startsWith("text/") ? "; charset=utf-8" : ""),
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow"
  }).end(req.method === "HEAD" ? undefined : gzip ? file[2] : file[1]);
});
server.listen(3187, "127.0.0.1");
// This is a temporary share, not a production process.
setTimeout(() => process.exit(0), 8 * 60 * 60 * 1000).unref();
