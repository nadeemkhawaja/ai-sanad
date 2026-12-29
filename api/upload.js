// Vercel function: POST /api/upload. Functions share no disk, so the text goes
// back to the browser and nothing is kept on the server.
import { only, receiveFile, uploadDocument } from '../lib/handlers.mjs';

export const config = { api: { bodyParser: false } };

const respond = uploadDocument(null);

export default only('POST', async (req, res) => {
  await new Promise((resolve, reject) => receiveFile(req, res, err => (err ? reject(err) : resolve())));
  await respond(req, res);
});
