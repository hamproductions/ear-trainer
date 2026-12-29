import { cpSync, existsSync, readFileSync, rmSync, statSync } from "node:fs"

rmSync("dist", { recursive: true, force: true })
const { outputs } = await Bun.build({ entrypoints: ["index.html"], outdir: "dist", minify: true, define: { "process.env.NODE_ENV": '"production"' }, naming: { asset: "assets/[name]-[hash].[ext]", chunk: "assets/[name]-[hash].[ext]" } })
cpSync("public", "dist", { recursive: true })
for (const file of ["og.jpg", "licenses.txt"]) cpSync(file, `dist/${file}`)
if (!existsSync("drills/dist/index.html")) throw new Error("build the single drills first: bun run build:drills")
cpSync("drills/dist", "dist/drills", { recursive: true })

const page = readFileSync("dist/index.html", "utf8")
for (const [, file] of page.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) if (!existsSync(`dist/${file}`)) throw new Error(`${file} is missing`)
for (const { path } of outputs) console.log(path.split("/dist/")[1], Math.round(statSync(path).size / 1024), "KB")
