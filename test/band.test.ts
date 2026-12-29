import { describe, expect, test } from "bun:test"
import { existsSync, statSync } from "node:fs"
import { BAND } from "../src/audio/band"

describe("sound files", () => {
  test("every file of the band is there and small", () => {
    const files = new Set(Object.values(BAND).flatMap(({ files }) => Object.values(files)))
    expect(files.size).toBe(30)
    for (const file of files) expect(existsSync(`public/${file}`)).toBe(true)
    expect([...files].reduce((sum, file) => sum + statSync(`public/${file}`).size, 0)).toBeLessThan(1_500_000)
  })
})
