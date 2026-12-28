// Turning an uploaded file into plain text. Shared by the Express server and
// the Vercel upload function.
import path from 'node:path';

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

/** A problem with the file itself. The message is written for the reader. */
export class DocumentError extends Error {
  statusCode = 400;
}

async function pdfText(buffer) {
  // Loaded on first use: it is large, and most sessions never open a PDF.
  const { PDFParse, PasswordException } = await import('pdf-parse');
  const parser = new PDFParse({ data: buffer });
  try {
    return (await parser.getText({ pageJoiner: '\n\n' })).text;
  } catch (err) {
    if (err instanceof PasswordException) {
      throw new DocumentError('This PDF is password protected. Save a copy without the password and try again.');
    }
    throw new DocumentError(`This PDF could not be read (${err.message}).`);
  } finally {
    await parser.destroy().catch(() => {});
  }
}

function plainText(buffer) {
  const utf16 = buffer[0] === 0xff && buffer[1] === 0xfe;
  const text = new TextDecoder(utf16 ? 'utf-16le' : 'utf-8').decode(buffer);
  if (text.includes('\0')) throw new DocumentError('This is not a plain text file.');
  return text;
}

/**
 * @param {string} name - original file name; its extension decides the parser
 * @param {Buffer} buffer
 * @throws {DocumentError}
 */
export async function extractText(name, buffer) {
  const extension = path.extname(name).toLowerCase();
  let text;
  if (extension === '.pdf') text = await pdfText(buffer);
  else if (extension === '.md' || extension === '.txt') text = plainText(buffer);
  else if (extension === '.doc' || extension === '.docx') {
    throw new DocumentError('Word documents are not supported. Save it as a PDF or a text file first.');
  } else throw new DocumentError('Unsupported file type. Use .pdf, .md or .txt.');

  if (text.trim()) return text;
  throw new DocumentError(extension === '.pdf'
    ? 'No text found in this PDF. It is probably a scan: run OCR on it first.'
    : 'This file is empty.');
}
