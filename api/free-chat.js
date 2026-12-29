// Vercel function: POST /api/free-chat. Keys come from Vercel env vars, see
// lib/free-providers.mjs.
import { freeChat, only } from '../lib/handlers.mjs';

export default only('POST', freeChat);
