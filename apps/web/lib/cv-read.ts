/** Reads a one-column CV back into HTML, so it can be translated and edited. */

interface Run {
  text: string
  bold: boolean
  italic: boolean
}

export interface Line {
  runs: Run[]
  left: number
  right: number
  size: number
}

const BULLET = /^[•▪◦●‣\uf000-\uf0ff]\s*/

const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")

const textOf = (runs: Run[]) => runs.map((run) => run.text).join("")

function runsToHtml(runs: Run[], plain = false) {
  const merged: Run[] = []
  for (const run of runs) {
    const last = merged.at(-1)
    // A space has no visible style, so it does not split a bold phrase.
    if (
      last &&
      (!run.text.trim() ||
        (last.bold === run.bold && last.italic === run.italic))
    )
      last.text += run.text
    else merged.push({ ...run })
  }
  return merged
    .map(({ text, bold, italic }) => {
      const html = escape(text.replace(/\s+/g, " "))
      if (plain) return html
      const styled = italic ? `<em>${html}</em>` : html
      return bold ? `<strong>${styled}</strong>` : styled
    })
    .join("")
    .trim()
}

export function linesToHtml(lines: Line[], pageWidth: number): string {
  // The size and the right edge of normal text, from the line lengths.
  const sizes = new Map<number, number>()
  for (const { size, runs } of lines)
    sizes.set(size, (sizes.get(size) ?? 0) + textOf(runs).length)
  const bodySize = [...sizes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0
  const leftEdge = Math.min(...lines.map((line) => line.left))
  const rightEdge = Math.max(...lines.map((line) => line.right))

  const isBold = (runs: Run[]) =>
    runs.every((run) => run.bold || !run.text.trim())
  const isCentered = ({ left, right }: Line) =>
    left > leftEdge + 20 && Math.abs((left + right) / 2 - pageWidth / 2) < 6
  // The largest bold lines are the sections; smaller ones are companies and schools.
  const sectionSize = Math.max(
    0,
    ...lines
      .filter((line) => isBold(line.runs) && !isCentered(line))
      .map((line) => line.size)
  )

  const blocks: {
    tag: string
    left: number
    centered: boolean
    runs: Run[]
  }[] = []
  let previous: Line | undefined
  for (const line of lines) {
    const runs = line.runs.map((run) => ({ ...run }))
    const bullet = BULLET.test(textOf(runs).trimStart())
    if (bullet) {
      while (runs[0] && !runs[0].text.replace(BULLET, "").trim()) runs.shift()
      if (runs[0]) runs[0].text = runs[0].text.replace(BULLET, "")
    }
    const text = textOf(runs)
    if (!text.trim()) continue

    const centered = isCentered(line)
    const tag = bullet
      ? "li"
      : !isBold(runs)
        ? "p"
        : line.size > bodySize * 1.5
          ? "h1"
          : !centered && line.size === sectionSize
            ? "h2"
            : "h3"

    // A line continues the one above when its first word did not fit there.
    const block = blocks.at(-1)
    const firstWord =
      ((line.right - line.left) / text.length) *
      (text.trimStart().split(/\s/)[0]!.length + 1)
    const wrapped = previous && previous.right + firstWord > rightEdge
    // Text under a bullet is indented; at the bullet itself a new paragraph starts.
    const afterList = block?.tag === "li" && line.left < block.left + 4
    const newLabel = runs[0]!.bold && !block?.runs.at(-1)?.bold
    if (
      block &&
      wrapped &&
      !afterList &&
      !bullet &&
      !centered &&
      !block.centered &&
      !newLabel &&
      (tag === "p" ? ["p", "li"].includes(block.tag) : tag === block.tag)
    ) {
      if (!/[-\s]$/.test(textOf(block.runs)))
        runs[0]!.text = ` ${runs[0]!.text}`
      block.runs.push(...runs)
    } else {
      blocks.push({ tag, left: line.left, centered, runs })
    }
    previous = line
  }

  return blocks
    .map(({ tag, centered, runs }) => {
      const html = runsToHtml(runs, tag[0] === "h")
      return tag === "li"
        ? `<li><p>${html}</p></li>`
        : `<${tag}${centered ? ' style="text-align: center"' : ""}>${html}</${tag}>`
    })
    .join("")
    .replace(/(?:<li>.*?<\/li>)+/g, (items) => `<ul>${items}</ul>`)
}

/** From the `macStyle` field of the embedded font, because some PDF printers remove the font names. */
function fontStyle({ name, data }: { name?: string; data?: Uint8Array }) {
  let macStyle = 0
  if (data) {
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
    for (let entry = 12; entry < 12 + 16 * view.getUint16(4); entry += 16) {
      if (view.getUint32(entry) === 0x68656164 /* head */)
        macStyle = view.getUint16(view.getUint32(entry + 8) + 44)
    }
  }
  return {
    bold: Boolean(macStyle & 1) || /bold|black|medium/i.test(name ?? ""),
    italic: Boolean(macStyle & 2) || /italic|oblique/i.test(name ?? ""),
  }
}

export async function readCv(url: string): Promise<string> {
  const pdfjs = await import("pdfjs-dist")
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString()
  const task = pdfjs.getDocument({ url, fontExtraProperties: true })
  try {
    const pdf = await task.promise
    const lines: Line[] = []
    const fonts = new Map<string, Omit<Run, "text">>()
    let width = 0
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number)
      width = page.getViewport({ scale: 1 }).width
      await page.getOperatorList() // Loads the fonts.
      const { items } = await page.getTextContent()
      let lineY: number | null = null
      for (const item of items) {
        if (!("str" in item) || !item.str) continue
        const [, , , size, x, y] = item.transform as number[]
        if (!fonts.has(item.fontName))
          fonts.set(
            item.fontName,
            fontStyle(page.commonObjs.get(item.fontName))
          )
        const run = { text: item.str, ...fonts.get(item.fontName)! }
        const line = lines.at(-1)
        if (line && lineY !== null && Math.abs(lineY - y!) < 3) {
          line.runs.push(run)
          if (run.text.trim()) line.right = x! + item.width
        } else if (run.text.trim()) {
          lines.push({
            runs: [run],
            left: x!,
            right: x! + item.width,
            size: Math.round(size! * 2) / 2,
          })
          lineY = y!
        }
      }
    }
    if (!lines.length) throw new Error("The PDF has no text")
    return linesToHtml(lines, width)
  } finally {
    await task.destroy()
  }
}
