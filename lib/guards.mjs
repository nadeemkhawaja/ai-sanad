// Request checks shared by the Express server and the Vercel functions.

/**
 * Where a hostname points: 'private' (this machine or the LAN), 'blocked'
 * (link-local, which includes cloud metadata services, and unspecified
 * addresses) or 'public'. Expects `new URL(…).hostname`, which has already
 * normalised tricks like http://2130706433 to dotted form.
 */
export function hostKind(hostname) {
  let host = hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (host === 'localhost' || /\.(localhost|local)$/.test(host)) return 'private';

  // The URL parser writes ::ffff:127.0.0.1 as ::ffff:7f00:1.
  const mapped = host.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (mapped) {
    const [high, low] = mapped.slice(1).map(part => parseInt(part, 16));
    host = [high >> 8, high & 255, low >> 8, low & 255].join('.');
  }
  if (host.includes(':')) {
    if (host === '::1' || /^f[cd]/.test(host)) return 'private';
    if (host === '::' || /^fe[89ab]/.test(host)) return 'blocked';
    return 'public';
  }

  const ip = host.match(/^(\d{1,3})\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/);
  if (!ip) return 'public';
  const [a, b] = ip.slice(1).map(Number);
  if (a === 127 || a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31)) return 'private';
  if (a === 0 || (a === 169 && b === 254)) return 'blocked';
  return 'public';
}

/**
 * The chat endpoint for whatever someone typed as their model server:
 * "192.168.1.5:11434", "http://host:8000/v1", or a pasted "NAME=http://…" line.
 * Built from the parsed address, so a query string can't smuggle in a path.
 * @throws {TypeError} when it isn't a usable address
 */
export function chatEndpoint(typed) {
  const address = String(typed || '').trim().replace(/^[A-Za-z_]+=/, '');
  const url = new URL(/^https?:\/\//i.test(address) ? address : `http://${address}`);
  const base = url.pathname.replace(/\/+$/, '');
  return new URL(`${base.endsWith('/v1') ? base : '/v1'}/chat/completions`, url.origin);
}

/**
 * True when a browser sent this request from some other site. The API has no
 * login, so without this check any page open in the same browser could use up
 * the server's model quota, or add files with a form post, which needs no
 * CORS preflight.
 */
export function isCrossSite(headers) {
  const site = headers['sec-fetch-site'];
  if (site) return site !== 'same-origin' && site !== 'none';
  // Browsers leave Sec-Fetch-* out on plain http:// LAN addresses, which is
  // how other devices reach this app, so fall back to comparing the hosts.
  if (!headers.origin) return false;
  let origin;
  try { origin = new URL(headers.origin).host; } catch { return true; }
  const forwarded = String(headers['x-forwarded-host'] || '').split(',')[0].trim();
  return origin !== headers.host && origin !== forwarded;
}
