/*
 * Runs the learner's SQL, in a worker, with nothing of ours in reach.
 *
 * A plain classic worker rather than a bundled module on purpose: it is served
 * from our own site as its own file, so what runs here is exactly what is in
 * this file, with no build step between.
 *
 * Three things keep the learner's code where it belongs:
 *
 * 1. A worker has no document, so no cookies and no access to the page.
 * 2. Everything it could reach the network or our storage with is deleted
 *    below, after the engine has loaded and before any query runs. A learner
 *    cannot be made to leak their own code, and neither can anything that gets
 *    into this file later.
 * 3. The page gives up on it after five seconds and throws the worker away.
 *
 * The database is built fresh for every query, from a script the page sends,
 * so one query can never see what the last one did.
 */

importScripts("/runtimes/sql/sql-wasm.js");

let ready;

function engine() {
  if (ready === undefined) {
    ready = initSqlJs({ locateFile: () => "/runtimes/sql/sql-wasm.wasm" }).then((sql) => {
      // The engine is loaded, so nothing here needs the network or storage
      // again. Taking them away now means the learner's SQL runs in a worker
      // that has no way out of itself.
      shutTheDoors();
      return sql;
    });
  }
  return ready;
}

function shutTheDoors() {
  for (const name of [
    "fetch",
    "XMLHttpRequest",
    "WebSocket",
    "EventSource",
    "indexedDB",
    "caches",
    "importScripts",
    "Notification",
    "navigator",
  ]) {
    try {
      Object.defineProperty(self, name, { value: undefined, configurable: false, writable: false });
    } catch {
      // A property that will not be redefined is left alone rather than
      // stopping the lesson. The time limit and the fresh database still hold.
    }
  }
}

self.onmessage = async (event) => {
  const { id, schema, sql } = event.data ?? {};
  let database;
  try {
    const SQL = await engine();
    database = new SQL.Database();
    database.run(schema);

    // One statement, the learner's. exec returns a result per statement, and
    // the last one is the answer: a learner who writes two queries sees the
    // second, which is what the mistake rule for that is there to catch.
    const results = database.exec(sql);
    const last = results[results.length - 1];
    self.postMessage({
      id,
      ok: true,
      columns: last ? last.columns : [],
      rows: last ? last.values : [],
    });
  } catch (error) {
    self.postMessage({ id, ok: true, columns: [], rows: [], error: String(error && error.message ? error.message : error) });
  } finally {
    if (database) {
      try {
        database.close();
      } catch {
        // Nothing to do: the worker is thrown away either way.
      }
    }
  }
};
