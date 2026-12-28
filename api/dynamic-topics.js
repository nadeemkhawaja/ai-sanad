// Vercel function: GET and POST /api/dynamic-topics
//
// Vercel functions don't share a filesystem, so /tmp here is a best-effort
// cache that can reset at any time. Use an external store if these topics
// should last.
import { listTopics, only, saveTopic } from '../lib/handlers.mjs';

const file = '/tmp/topics.json';
const list = only('GET', listTopics(file));
const save = only('POST', saveTopic(file));

export default (req, res) => (req.method === 'POST' ? save : list)(req, res);
