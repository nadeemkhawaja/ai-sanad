import { writeFileSync, unlinkSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app, { loadLibrary } from './app.js';
import { configuredProviders } from '../lib/free-providers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT_FILE = path.join(__dirname, '..', '.server-port');

// Defaults to port 3210. Set PORT=0 for a random free port (dev script does this).
const REQUESTED_PORT = Number(process.env.PORT ?? 3210);
const HOST = process.env.HOST || '0.0.0.0';

function lanAddresses() {
  const out = [];
  const ifaces = networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        out.push({ name, address: iface.address });
      }
    }
  }
  return out;
}

// Pick the most likely "real" LAN IP:
// 1) prefer en0 (macOS Wi-Fi/primary), then en1, eth0, wlan0
// 2) skip docker/vmnet/utun/bridge
// 3) prefer RFC1918 ranges (192.168/10/172.16-31)
function primaryIp() {
  const all = lanAddresses();
  const skip = /^(docker|vmnet|utun|bridge|veth|br-|tun|tap)/i;
  const preferred = ['en0', 'en1', 'eth0', 'wlan0'];
  const filtered = all.filter((i) => !skip.test(i.name));
  for (const name of preferred) {
    const hit = filtered.find((i) => i.name === name);
    if (hit) return hit;
  }
  const priv = filtered.find((i) =>
    /^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(i.address),
  );
  return priv || filtered[0] || null;
}

const server = app.listen(REQUESTED_PORT, HOST, (err) => {
  if (err) {
    console.error(err.code === 'EADDRINUSE'
      ? `\n  Port ${REQUESTED_PORT} is already in use. Stop the other server, or start this one with another PORT.\n`
      : `\n  Could not start: ${err.message}\n`);
    process.exit(1);
  }
  const { port } = server.address();
  try { writeFileSync(PORT_FILE, JSON.stringify({ port })); } catch {}
  // Name only addresses that answer: HOST may limit the server to one of them.
  const everywhere = HOST === '0.0.0.0' || HOST === '::';
  const primary = everywhere ? primaryIp() : null;
  console.log(`\n  ✅  Express server listening on ${HOST}:${port}`);
  if (primary) {
    console.log(`  🌐  Primary IP detected: ${primary.address} (${primary.name})`);
    console.log(`  →  http://${primary.address}:${port}`);
  }
  console.log(`  →  http://${everywhere || HOST === '127.0.0.1' ? 'localhost' : HOST}:${port}`);
  const others = everywhere ? lanAddresses().filter((i) => i.address !== primary?.address) : [];
  for (const { name, address } of others) {
    console.log(`     also: http://${address}:${port}   (${name})`);
  }
  const { LOCAL_LLM_BASE_URL, LOCAL_LLM_MODEL } = process.env;
  const free = configuredProviders();
  console.log(`  🧠  Local model: ${LOCAL_LLM_BASE_URL ? `${LOCAL_LLM_MODEL || 'llama3.2'} at ${LOCAL_LLM_BASE_URL}` : 'not configured'}`);
  console.log(`  🔑  Free-tier keys: ${free.length ? free.join(', ') : 'none, set at least one in .env'}`);
  // Read now rather than during the first reader's first question.
  setImmediate(() => console.log(`  📚  Library: ${loadLibrary().size.toLocaleString('en-US')} verses and hadith\n`));
});

function cleanup() {
  try { unlinkSync(PORT_FILE); } catch {}
  server.close(() => process.exit(0));
}
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
