// Vercel function: GET /api/status
import { getStatus, only } from '../lib/handlers.mjs';

export default only('GET', getStatus({ inCloud: true }));
