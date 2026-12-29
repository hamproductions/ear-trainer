import { readFileSync, writeFileSync } from "node:fs"

const BROWSER = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"
const signs = "♯♭♮°ø…→"
const ascii = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)).join("")
const written = [...new Set(readFileSync("src/ui/text.ts", "utf8"))].filter((letter) => letter < "\u0e00" || letter > "\u0e7f").join("")
const thai = [...new Set(readFileSync("src/ui/text-th.ts", "utf8") + "ไทย")].filter((letter) => letter >= "\u0e00" && letter <= "\u0e7f").join("")
const everything = [...new Set(ascii + signs + written)].sort().join("")

const FONTS = [
  { file: "plain-500", family: "Zen Kaku Gothic New:wght@500", text: everything },
  { file: "plain-700", family: "Zen Kaku Gothic New:wght@700", text: everything },
  { file: "thai-500", family: "Noto Sans Thai:wght@500", text: thai },
  { file: "thai-700", family: "Noto Sans Thai:wght@700", text: thai },
  { file: "hand", family: "Klee One:wght@600", text: `ABCDEFGMabdgimsu0123456789/()?.… ♯♭` },
  { file: "music", family: "Noto Music", text: "𝄞𝄢♯♭♮𝄪𝄫" },
]

for (const { file, family, text } of FONTS) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%3A/g, ":").replace(/%40/g, "@").replace(/%20/g, "+")}&text=${encodeURIComponent(text)}`, { headers: { "User-Agent": BROWSER } })).text()
  const [, address] = /url\((https:[^)]+)\)/.exec(css) ?? []
  if (!address) throw new Error(`no font for ${family}: ${css.slice(0, 200)}`)
  const data = Buffer.from(await (await fetch(address)).arrayBuffer())
  if (data.subarray(0, 4).toString() !== "wOF2") throw new Error(`${file} is not a woff2`)
  writeFileSync(`src/ui/fonts/${file}.woff2`, data)
  console.log(file, [...text].length, "signs", Math.round(data.length / 1024), "KB")
}
