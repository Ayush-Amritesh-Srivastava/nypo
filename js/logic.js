/* ============================================================
   LOGIC — ⭐ REPLACE THIS FILE WITH YOUR REAL SOLUTION ⭐
   Everything else (UI, API, styling) stays untouched.

   Contract: run(input, mode) -> Promise<{ stats, output }>
     - input : string from the textarea
     - mode  : "analyze" | "summarize" | "extract"
     - stats : [{ label, value }]  -> renders as stat cards
     - output: string              -> renders in the code block
   ============================================================ */
window.Logic = (() => {
  const { SAMPLE, FLAGS } = window.CONFIG;

  /** word / char / sentence counts — swap for your real algorithm */
  function analyze(text) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    const chars = text.length;

    return {
      stats: [
        { label: "Words", value: words.length },
        { label: "Characters", value: chars },
        { label: "Sentences", value: sentences.length },
        { label: "Read time", value: `${Math.max(1, Math.ceil(words.length / 200))} min` },
      ],
      output: JSON.stringify(
        {
          mode: "analyze",
          words: words.length,
          characters: chars,
          sentences: sentences.length,
          uniqueWords: new Set(words.map((w) => w.toLowerCase().replace(/[^\w]/g, ""))).size,
          topWords: topN(words, 5),
        },
        null,
        2
      ),
    };
  }

  /** naive extractive summary — first + last sentence, highest-scored middle */
  function summarize(text) {
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const stop = new Set("the a an and or of to in is it for on with as at by be this that from".split(" "));
    const freq = {};
    text.toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter((w) => w && !stop.has(w))
      .forEach((w) => (freq[w] = (freq[w] || 0) + 1));

    const scored = sentences.map((s, i) => {
      const score =
        s.split(/\s+/).reduce((acc, w) => acc + (freq[w.toLowerCase()] || 0), 0) /
        Math.max(1, s.split(/\s+/).length);
      return { i, s, score };
    });

    const keep = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.max(1, Math.ceil(sentences.length / 3)))
      .sort((a, b) => a.i - b.i)
      .map((x) => x.s);

    return {
      stats: [
        { label: "Original", value: `${sentences.length} sent` },
        { label: "Summary", value: `${keep.length} sent` },
        { label: "Compression", value: `${Math.round((1 - keep.length / Math.max(1, sentences.length)) * 100)}%` },
        { label: "Words saved", value: Math.max(0, text.split(/\s+/).length - keep.join(" ").split(/\s+/).length) },
      ],
      output: keep.join(" "),
    };
  }

  /** pull out numbers, emails, urls, dates */
  function extract(text) {
    const out = {
      emails: text.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || [],
      urls: text.match(/https?:\/\/[^\s)]+/g) || [],
      numbers: (text.match(/-?\d[\d,.]*%?/g) || []).slice(0, 40),
      dates:
        text.match(/\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b/g) || [],
      capitalized: [...new Set((text.match(/\b[A-Z][a-z]{2,}\b/g) || []).slice(0, 30))],
    };

    return {
      stats: [
        { label: "Emails", value: out.emails.length },
        { label: "URLs", value: out.urls.length },
        { label: "Numbers", value: out.numbers.length },
        { label: "Dates", value: out.dates.length },
      ],
      output: JSON.stringify(out, null, 2),
    };
  }

  function topN(words, n) {
    const freq = {};
    words
      .map((w) => w.toLowerCase().replace(/[^\w]/g, ""))
      .filter(Boolean)
      .forEach((w) => (freq[w] = (freq[w] || 0) + 1));
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([word, count]) => ({ word, count }));
  }

  /**
   * Call the backend LLM (Groq → Gemini auto-fallback).
   * Requires: .env keys + `npm run server` + FLAGS.USE_BACKEND = true
   */
  async function askLLM(text, mode) {
    const prompt = (window.CONFIG.LLM_PROMPT || "{input}")
      .replace("{mode}", mode)
      .replace("{input}", text);
    const r = await API.proxy("/llm", { prompt, max_tokens: 600 });
    return r.reply;
  }

  /**
   * PUBLIC ENTRY POINT
   */
  async function run(input, mode) {
    // Demo mode: instant, no network — use to rehearse the pitch
    if (FLAGS.DEMO_MODE && !input.trim()) {
      return {
        stats: SAMPLE.items.map(({ label, value }) => ({ label, value })),
        output: SAMPLE.text,
        source: "sample",
      };
    }

    const text = input || SAMPLE.text;
    const t0 = performance.now();

    // ⭐ LLM path — flip FLAGS.USE_LLM to true to use it
    if (FLAGS.USE_LLM) {
      try {
        const reply = await askLLM(text, mode);
        return {
          stats: [
            { label: "Provider", value: "LLM" },
            { label: "Mode", value: mode },
            { label: "Input chars", value: text.length },
            { label: "Latency", value: `${Math.round(performance.now() - t0)} ms` },
          ],
          output: reply,
          ms: Math.round(performance.now() - t0),
          source: "llm",
        };
      } catch (err) {
        // fall through to local logic so the demo never dies
        console.warn("LLM unavailable, using local logic:", err.message);
      }
    }

    let result;
    if (mode === "summarize") result = summarize(text);
    else if (mode === "extract") result = extract(text);
    else result = analyze(text);

    result.ms = Math.round(performance.now() - t0);
    result.source = "local";
    return result;
  }

  return { run, analyze, summarize, extract };
})();
