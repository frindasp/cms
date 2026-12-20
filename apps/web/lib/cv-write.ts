import type { Content, TDocumentDefinitions } from "pdfmake/interfaces"

const MARGIN = 48
const WIDTH = 595.28 - 2 * MARGIN

const styles: TDocumentDefinitions["styles"] = {
  h1: { fontSize: 18, bold: true, margin: [0, 0, 0, 2] },
  h2: { fontSize: 11, bold: true, margin: [0, 8, 0, 3] },
  h3: { bold: true, margin: [0, 4, 0, 0] },
  p: { margin: [0, 0, 0, 3] },
}

interface Format {
  bold?: boolean
  italics?: boolean
  link?: string
  color?: string
}

/** A flat list, because pdfmake drops the format of text nested more than once. */
function inline(
  node: Node,
  format: Format = {}
): (Format & { text: string })[] {
  if (node.nodeType === Node.TEXT_NODE)
    return [{ ...format, text: node.nodeValue ?? "" }]
  if (node.nodeName === "BR") return [{ text: "\n" }]
  const own: Format =
    node.nodeName === "STRONG"
      ? { bold: true }
      : node.nodeName === "EM"
        ? { italics: true }
        : node.nodeName === "A"
          ? { link: (node as HTMLAnchorElement).href, color: "#0563c1" }
          : {}
  return [...node.childNodes].flatMap((child) =>
    inline(child, { ...format, ...own })
  )
}

const rule = (): Content => ({
  canvas: [{ type: "line", x1: 0, y1: 0, x2: WIDTH, y2: 0, lineWidth: 0.7 }],
  margin: [0, 0, 0, 4],
})

function block(element: Element): Content[] {
  const tag = element.tagName.toLowerCase()
  if (tag === "hr") return [rule()]
  if (tag === "ul" || tag === "ol") {
    const items = [...element.children].map((item) => ({
      stack: [...item.children].flatMap(block),
    }))
    if (tag === "ol") return [{ ol: items, margin: [6, 2, 0, 3] }]
    // pdfmake draws its bullets as shapes; as text they survive copying and reading the PDF back.
    const rows = items.map((item) => ({
      columns: [
        { text: "•", width: 12 },
        { ...item, width: "*" },
      ],
    }))
    return [{ stack: rows, margin: [6, 2, 0, 3] }]
  }
  const alignment = ((element as HTMLElement).style.textAlign || "left") as
    "left" | "center" | "right" | "justify"
  const inList = element.parentElement?.tagName === "LI"
  const text: Content = {
    text: inline(element),
    style: tag,
    alignment,
    ...(inList ? { margin: 0 } : {}),
  }
  // A section heading has a line under it, as on the original CV.
  return tag === "h2"
    ? [{ stack: [text, rule()], unbreakable: true, headlineLevel: 1 }]
    : [text]
}

/** Makes a PDF with real, selectable text from the HTML of the editor. */
export async function writeCv(html: string, lang: string): Promise<Blob> {
  const [{ default: pdfMake }, { default: fonts }] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
  ])
  pdfMake.addVirtualFileSystem(fonts)
  const { body } = new DOMParser().parseFromString(html, "text/html")
  return pdfMake
    .createPdf({
      pageSize: "A4",
      pageMargins: [MARGIN, 34, MARGIN, 34],
      language: lang,
      info: { title: body.querySelector("h1")?.textContent ?? "CV" },
      // Ligatures such as "fi" would lose a letter when the text is copied or read by a recruiting system.
      defaultStyle: {
        fontSize: 9.2,
        lineHeight: 1.1,
        fontFeatures: { liga: false } as never,
      },
      styles,
      content: [...body.children].flatMap(block),
    })
    .getBlob()
}
