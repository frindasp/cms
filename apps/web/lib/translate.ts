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

/** Keeps the formatting: only text is translated. */
export async function translateHtml(html: string, from: string, to: string, onProgress: OnProgress): Promise<string> {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  const nodes: Node[] = [];
  while (walker.nextNode()) if (walker.currentNode.nodeValue?.trim()) nodes.push(walker.currentNode);

  // shortcut: a sentence with bold or a link inside is translated in pieces; align the marks if that reads badly.
  const results = await translateInWorker(nodes.map((node) => node.nodeValue!), from, to, onProgress);
  nodes.forEach((node, i) => {
    // Keeps the spaces around it, which separate it from bold text or a link.
    node.nodeValue = node.nodeValue!.replace(/\S[\s\S]*\S|\S/, () => results[i]!);
  });
  return body.innerHTML;
}
