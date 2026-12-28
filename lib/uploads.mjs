// The server's document library: text files in data/uploads, added by upload or
// dropped into the folder by hand. Nothing here deletes a file on its own. The
// only removal is remove(), for a file this process saved, by its receipt.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { indexPassages } from './search.mjs';

const MAX_LIBRARY_BYTES = 50 * 1024 * 1024;

export function createUploadStore(dir) {
  const receipts = new Map(); // receipt → file name
  let index = null;
  let indexed = '';

  const read = name => fs.readFileSync(path.join(dir, name), 'utf8');

  function files() {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter(name => /\.(md|txt)$/i.test(name)).flatMap(name => {
      const stat = fs.statSync(path.join(dir, name), { throwIfNoEntry: false });
      return stat?.isFile() ? [{ name, size: stat.size, mtimeMs: stat.mtimeMs }] : [];
    });
  }

  return {
    names: () => files().map(f => f.name),

    /**
     * Keep a document's text. Returns null when the library is full. A document
     * that is already there is reused, without a receipt: removing the upload
     * must not delete the copy that was there before it.
     * @returns {{ name: string, receipt: string | null } | null}
     */
    save(originalName, text) {
      const existing = files();
      const bytes = Buffer.byteLength(text);
      const twin = existing.find(f => f.size === bytes && read(f.name) === text);
      if (twin) return { name: twin.name, receipt: null };
      if (existing.reduce((sum, f) => sum + f.size, bytes) > MAX_LIBRARY_BYTES) return null;

      // Letters of any script survive: many of these file names are Arabic.
      const safe = path.basename(originalName).replace(/[^\p{L}\p{M}\p{N}.\-_]+/gu, '_').slice(-80);
      const extension = /\.(md|txt)$/i.test(safe) ? '' : '.txt';
      const name = `${Date.now()}-${crypto.randomInt(1e9)}-${safe}${extension}`;
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, name), text, { flag: 'wx' });
      const receipt = crypto.randomUUID();
      receipts.set(receipt, name);
      return { name, receipt };
    },

    remove(receipt) {
      const name = receipts.get(receipt);
      if (!name) return false;
      fs.rmSync(path.join(dir, name), { force: true });
      receipts.delete(receipt);
      return true;
    },

    /** The passages that best match, from every document except `skip`. */
    select(terms, budget, skip = []) {
      const current = files();
      const signature = current.map(f => `${f.name}:${f.size}:${f.mtimeMs}`).join('|');
      if (!index || signature !== indexed) {
        index = indexPassages(current.map(f => ({ name: f.name, text: read(f.name) })));
        indexed = signature;
      }
      return index.select(terms, budget, { skip });
    },
  };
}
