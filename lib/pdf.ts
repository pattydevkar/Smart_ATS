import { extractText } from 'unpdf';

export async function extractTextFromPdf(pdfBuffer: Buffer): Promise<string> {
  try {
    // unpdf requires Uint8Array, not Node.js Buffer
    const uint8 = new Uint8Array(pdfBuffer);
    const { text } = await extractText(uint8, { mergePages: true });
    return typeof text === 'string' ? text : (text as string[]).join('\n');
  } catch (error: any) {
    console.error('Error parsing PDF with unpdf:', error);
    throw new Error('Failed to parse PDF resume. Please ensure it is a valid, unencrypted PDF file.');
  }
}

