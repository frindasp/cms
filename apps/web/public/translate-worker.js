// Open-source translation in the browser: Transformers.js (Apache-2.0) with Helsinki-NLP's OPUS-MT models (Apache-2.0).
// It comes from a CDN, like the models do, because its npm package adds large server binaries that are never used here.
import { pipeline } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";

self.onmessage = async ({ data: { texts, from, to } }) => {
  try {
    let lastPost = 0;
    // About 110 MB per direction the first time; the browser caches it.
    const translate = await pipeline("translation", `Xenova/opus-mt-${from}-${to}`, {
      dtype: "q8",
      progress_callback: ({ status, loaded, total }) => {
        if (status !== "progress_total" || (Date.now() - lastPost < 250 && loaded < total)) return;
        lastPost = Date.now();
        self.postMessage({ progress: { step: "download", done: loaded, total } });
      },
    });
    // The models are trained on single sentences.
    const segmenter = new Intl.Segmenter(from, { granularity: "sentence" });
    const split = texts.map((text) => [...segmenter.segment(text)].map(({ segment }) => segment.trim()).filter(Boolean));
    const total = split.flat().length;
    let done = 0;
    const results = [];
    for (const sentences of split) {
      const translated = [];
      for (const sentence of sentences) {
        self.postMessage({ progress: { step: "translate", done: ++done, total } });
        translated.push((await translate(sentence))[0].translation_text);
      }
      results.push(translated.join(" "));
    }
    self.postMessage({ results });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
