export interface TranslateProgress {
  step: "download" | "translate";
  /** Bytes of the model, or the number of the sentence. */
  done: number;
  total: number;
}

type OnProgress = (progress: TranslateProgress) => void;

async function translateInWorker(texts: string[], from: string, to: string, onProgress: OnProgress): Promise<string[]> {
  const worker = new Worker("/translate-worker.js", { type: "module" });
  try {
    return await new Promise((resolve, reject) => {
      worker.onmessage = ({ data }) => {
        if (data.progress) onProgress(data.progress);
        else if (data.error) reject(new Error(data.error));
        else resolve(data.results);
      };
      worker.onerror = (event) => reject(new Error(event.message || "The translation worker did not start"));
      worker.postMessage({ texts, from, to });
    });
  } finally {
    worker.terminate();
  }
}

/** The models drop a dash or a label's colon, and then mix up what is around it, such as two dates. */
const SEPARATOR = /(\s+[–—]\s+|:\s+|\s*\((?=[^()]*[–—])|\)\s*$)/;

/** Not punctuation, and not a list of names such as "AutoCAD, SketchUp (+ LayOut), V-Ray". */
const isTranslatable = (text: string) =>
  /\p{L}{2}/u.test(text) && !(text.includes(",") && !/(?<![\p{L}\d-])\p{Ll}/u.test(text));

/** "February 2026" in the other language. The models swap the words or change the year. */
function translateDate(text: string, from: string, to: string): string | undefined {
  if (/^(present|sekarang)$/i.test(text.trim())) return to === "id" ? "Sekarang" : "Present";
  const [, name, year] = /^\s*(\p{L}+) (\d{4})\s*$/u.exec(text) ?? [];
  if (!name) return undefined;
  const month = (index: number, locale: string) => new Date(2000, index).toLocaleString(locale, { month: "long" });
  const index = Array.from({ length: 12 }, (_, i) => month(i, from).toLowerCase()).indexOf(name.toLowerCase());
  return index < 0 ? undefined : `${month(index, to)} ${year}`;
}

const isCaps = (text: string) => /\p{Lu}{3}/u.test(text) && text === text.toUpperCase();

/** Keeps the formatting: only text is translated, and not inside elements that match `skip`. */
export async function translateHtml(
  html: string,
  from: string,
  to: string,
  skip: string | undefined,
  onProgress: OnProgress,
): Promise<string> {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  const nodes: Node[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeValue?.trim() && !(skip && node.parentElement?.closest(skip))) nodes.push(node);
  }

  // shortcut: a sentence with bold or a link inside is translated in pieces; align the marks if that reads badly.
  const parts = nodes.map((node) => node.nodeValue!.split(SEPARATOR));
  const needsModel = (text: string) => isTranslatable(text) && !translateDate(text, from, to);
  const texts = parts.flat().filter(needsModel);
  const results = await translateInWorker(
    // The models read a word in capitals as a name and leave it.
    texts.map((text) => (isCaps(text) ? text.trim()[0] + text.trim().slice(1).toLowerCase() : text)),
    from,
    to,
    onProgress,
  );
  let next = 0;
  const translated = (part: string) => {
    if (!needsModel(part)) return translateDate(part, from, to) ?? part;
    const result = results[next++]!;
    // Keeps the spaces around it, which separate it from bold text or a link.
    return part.replace(/\S[\s\S]*\S|\S/, (text) => (isCaps(text) ? result.toUpperCase() : result));
  };
  nodes.forEach((node, i) => {
    node.nodeValue = parts[i]!.map(translated).join("");
  });
  return body.innerHTML;
}
