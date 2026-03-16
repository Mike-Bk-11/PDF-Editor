import { modifyPdf } from './pdfService.js';
import { getEntityCoords } from './pdfCoordinates.js';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export const MAX_FILES = 100;

/**
 * Process multiple PDFs and stream results directly into a ZIP to avoid
 * holding all modified bytes in memory at once.
 *
 * @param {File[]} files - Raw browser File objects
 * @param {object} fields
 * @param {(processed: number, total: number) => void} onProgress
 * @param {object} [coords]
 * @param {string} [fontName]
 * @param {string} [entity]
 * @returns {Promise<void>}
 */
export async function processBatchToZip(files, fields, onProgress, coords, fontName, entity) {
  const zip = new JSZip();
  // Use provided coords, or load entity-specific coords, or fall back to defaults
  const finalCoords = coords || getEntityCoords(entity);

  for (let i = 0; i < files.length; i++) {
    const arrayBuf = await files[i].arrayBuffer();
    const freshBytes = new Uint8Array(arrayBuf);
    const modifiedBytes = await modifyPdf(freshBytes, fields, finalCoords, fontName);
    zip.file(files[i].name, modifiedBytes);
    onProgress?.(i + 1, files.length);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, 'modified-certificates.zip');
}

/**
 * Process a single PDF (used for preview after batch).
 */
export async function processSingle(file, fields, coords, fontName, entity) {
  const finalCoords = coords || getEntityCoords(entity);
  const arrayBuf = await file.arrayBuffer();
  const freshBytes = new Uint8Array(arrayBuf);
  return await modifyPdf(freshBytes, fields, finalCoords, fontName);
}
