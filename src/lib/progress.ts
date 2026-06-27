const KEY = "rbacfort.progress.v1";

export type Status = "exact" | "overbroad";

interface Progress {
  scenarios: Record<string, Status>;
}

function read(): Progress {
  if (typeof window === "undefined") return { scenarios: {} };
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Progress) : { scenarios: {} };
  } catch {
    return { scenarios: {} };
  }
}

function write(p: Progress) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

export function getStatus(id: string): Status | undefined {
  return read().scenarios[id];
}

export function setStatus(id: string, status: Status) {
  const p = read();
  // upgrade overbroad -> exact, never downgrade
  const cur = p.scenarios[id];
  if (cur === "exact") return;
  p.scenarios[id] = status;
  write(p);
}

export function getAll(): Record<string, Status> {
  return read().scenarios;
}
