// Vercel function: POST /api/local. In the cloud this only works with a model
// server that is reachable from the internet, not with one on your network.
import { localChat, only } from '../lib/handlers.mjs';

export default only('POST', localChat({ inCloud: true }));
