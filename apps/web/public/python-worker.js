/*
 * Runs the learner's Python, in a worker, with nothing of ours in reach.
 *
 * The same three rules as the SQL worker: no document so no cookies, every way
 * out of the worker taken away once the engine has loaded, and the page throws
 * the whole worker away after five seconds.
 *
 * A module worker here rather than a classic one, because Pyodide ships as an
 * ES module. It is still served from our own site as its own file.
 *
 * Pyodide is a whole Python, so it cannot be built fresh for every run the way
 * a small database can: loading it takes seconds. Instead every run starts in a
 * clean namespace and the one before it is thrown away, so nothing a learner
 * defines in one run can be seen in the next.
 */

let ready;

async function engine() {
  if (ready === undefined) {
    ready = (async () => {
      const { loadPyodide } = await import("/runtimes/pyodide/pyodide.mjs");
      const pyodide = await loadPyodide({ indexURL: "/runtimes/pyodide/" });
      // Loaded, so nothing below needs the network or our storage again.
      shutTheDoors();
      return pyodide;
    })();
  }
  return ready;
}

function shutTheDoors() {
  for (const name of ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "indexedDB", "caches"]) {
    try {
      Object.defineProperty(self, name, { value: undefined, configurable: false, writable: false });
    } catch {
      // Left alone rather than stopping the lesson. The time limit still holds.
    }
  }
}

self.onmessage = async (event) => {
  const { id, source } = event.data ?? {};
  let out = "";
  try {
    const pyodide = await engine();
    pyodide.setStdout({ batched: (text) => (out += `${text}\n`) });
    pyodide.setStderr({ batched: (text) => (out += `${text}\n`) });

    // A fresh namespace per run, so nothing from the last step is still
    // defined and a learner cannot pass a step with code they deleted.
    const namespace = pyodide.globals.get("dict")();
    try {
      await pyodide.runPythonAsync(source, { globals: namespace });
      self.postMessage({ id, ok: true, stdout: out });
    } finally {
      namespace.destroy();
    }
  } catch (error) {
    const message = String(error && error.message ? error.message : error);
    // Python's own traceback is long and the last line is the part a learner
    // can act on, so that is what goes up. The lesson's own fix is what gets
    // spoken; this only ever appears in the output panel.
    const lines = message.trim().split("\n");
    self.postMessage({ id, ok: true, stdout: out, error: lines[lines.length - 1] ?? message });
  }
};

self.postMessage({ id: "ready-check", ok: true, stdout: "", starting: true });
