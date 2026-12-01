// Tiny bridge so page links can drive the terminal without bundling it (the terminal loads lazily).
const queue: string[] = [];
let live = false;

/** Run a command in the terminal (used by Work links). Queued if the terminal hasn't loaded yet. */
export function runInTerminal(cmd: string) {
  if (live) window.dispatchEvent(new CustomEvent("term:run", { detail: cmd }));
  else {
    queue.push(cmd);
    window.dispatchEvent(new Event("term:wake"));
  }
}

/** Called by the mounted terminal: marks it live and hands over commands sent before it loaded. */
export function connectTerminal() {
  live = true;
  return queue.splice(0);
}

export function disconnectTerminal() {
  live = false;
}
