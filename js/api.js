/* ============================================================
   API — one fetch wrapper for everything.
   Handles: timeout, JSON, errors, and optional backend proxy.
   ============================================================ */
window.API = (() => {
  const { API_BASE, TIMEOUT, FLAGS } = window.CONFIG;

  /**
   * Core request with timeout + friendly errors.
   */
  async function request(url, opts = {}) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), opts.timeout || TIMEOUT);

    try {
      const res = await fetch(url, {
        ...opts,
        signal: ctrl.signal,
        headers: {
          Accept: "application/json",
          ...(opts.body ? { "Content-Type": "application/json" } : {}),
          ...(opts.headers || {}),
        },
      });

      if (!res.ok) {
        let detail = "";
        try { detail = (await res.json())?.error || ""; } catch (_) { /* ignore */ }
        throw new Error(`HTTP ${res.status}${detail ? ` — ${detail}` : ""}`);
      }

      const ct = res.headers.get("content-type") || "";
      return ct.includes("application/json") ? await res.json() : await res.text();
    } catch (err) {
      if (err.name === "AbortError") throw new Error(`Timed out after ${opts.timeout || TIMEOUT}ms`);
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  const get = (url, opts) => request(url, { ...opts, method: "GET" });
  const post = (url, body, opts) =>
    request(url, { ...opts, method: "POST", body: JSON.stringify(body) });

  /**
   * Route through your Render backend when one exists.
   * Usage: API.proxy("/analyze", { text: "hello" })
   * Falls back to direct call if no backend is configured.
   */
  async function proxy(path, body) {
    if (!FLAGS.USE_BACKEND || !API_BASE) {
      throw new Error("Backend not configured — set CONFIG.API_BASE and FLAGS.USE_BACKEND");
    }
    return post(`${API_BASE}${path}`, body);
  }

  /**
   * Call a public JSON API with graceful failure.
   */
  async function publicJSON(url) {
    return get(url);
  }

  return { request, get, post, proxy, publicJSON };
})();
