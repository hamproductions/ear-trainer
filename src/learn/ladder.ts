export type Domain = "bass" | "chord" | "degree"

export const LADDER: Record<Domain, readonly (readonly string[])[]> = {
  bass: [["1", "4", "5", "6", "3"], ["2", "7"], ["♭7", "♭6"], ["♯4", "♭3"]],
  chord: [
    ["I", "IV", "V", "vi", "iii", "ii", "III"],
    ["iv", "V/7"],
    ["IVM7", "V7", "iii7", "vi7", "ii7", "III7", "IM7"],
    ["I7", "V7sus4", "II7"],
    ["♭VI", "♭VII", "I/3"],
    ["VI7", "iv6", "iiø7", "♯v°7", "♯ivø7", "♭III", "V7/4"],
  ],
  degree: [["1", "2", "3", "5", "6"], ["4", "7"], ["♭7", "♭6"], ["♯4", "♭3"], ["♭2"]],
}

export const DOMAINS: Domain[] = ["bass", "chord", "degree"]
export const openItems = (domain: Domain, rung: number) => LADDER[domain].slice(0, rung + 1).flat()
export const itemsOf = (domain: Domain) => LADDER[domain].flat()
export const topRung = (domain: Domain) => LADDER[domain].length - 1
