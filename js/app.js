/* ============================================================
   APP — wires the UI to the logic. Usually no edits needed.
   ============================================================ */
(() => {
  const { $, toast, setLoading, showResults, hideResults, copy, download, esc } = window.UI;

  let lastResult = null;

  async function run() {
    const input = $("#userInput").value;
    const mode = $("#mode").value;

    setLoading(true, "Running…");
    const t0 = performance.now();

    try {
      const result = await window.Logic.run(input, mode);
      result.ms = result.ms ?? Math.round(performance.now() - t0);
      lastResult = result;

      showResults(result);
      toast("Done", "ok");
    } catch (err) {
      console.error(err);
      toast(err.message || "Something went wrong", "err");
      showResults({
        stats: [{ label: "Error", value: "!" }],
        output: String(err && err.message ? err.message : err),
        ms: Math.round(performance.now() - t0),
      });
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    $("#userInput").value = "";
    $("#mode").value = "analyze";
    $("#source").value = "local";
    hideResults();
    lastResult = null;
    toast("Reset");
  }

  // ---- events ----
  $("#runBtn").addEventListener("click", run);
  $("#clearBtn").addEventListener("click", () => {
    $("#userInput").value = "";
    $("#userInput").focus();
  });

  $("#copyBtn").addEventListener("click", () => copy($("#output").textContent));

  $("#exportBtn").addEventListener("click", () => {
    if (!lastResult) return toast("Nothing to export", "err");
    download(
      `nypo-result-${Date.now()}.json`,
      JSON.stringify({ ...lastResult, exportedAt: new Date().toISOString() }, null, 2)
    );
  });

  document.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const a = btn.dataset.action;
      if (a === "run") run();
      if (a === "reset") reset();
    });
  });

  // Ctrl/Cmd + Enter runs from anywhere
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      run();
    }
  });

  // warm the browser with a first paint
  console.log(`%c⚡ ${window.CONFIG.APP_NAME} v${window.CONFIG.VERSION}`, "color:#7c5cff;font-weight:bold");
})();
