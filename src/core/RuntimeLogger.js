export class RuntimeLogger {
  constructor({ maxEntries = 250 } = {}) { this.maxEntries = maxEntries; this.entries = []; }
  log(level, scope, message, details = null) {
    const entry = { time: new Date().toISOString(), level, scope, message: String(message), details: details == null ? null : serialize(details) };
    this.entries.push(entry);
    if (this.entries.length > this.maxEntries) this.entries.shift();
    const method = level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'info';
    console[method](`[${scope}] ${entry.message}`, details ?? '');
    window.dispatchEvent(new CustomEvent('tlm:log', { detail: entry }));
    return entry;
  }
  info(scope, message, details) { return this.log('info', scope, message, details); }
  warn(scope, message, details) { return this.log('warn', scope, message, details); }
  error(scope, error) { return this.log('error', scope, error?.message ?? error, error?.stack ?? error); }
  snapshot() { return this.entries.map((entry) => ({ ...entry })); }
}
function serialize(value) {
  if (value instanceof Error) return { name: value.name, message: value.message, stack: value.stack };
  try { return typeof value === 'string' ? value : JSON.parse(JSON.stringify(value)); }
  catch { return String(value); }
}
