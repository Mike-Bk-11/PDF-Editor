import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import DEFAULT_COORDINATES from './pdfCoordinates.js';

// All available standard PDF fonts
export const FONT_OPTIONS = [
  'Courier',
  'CourierBold',
  'CourierBoldOblique',
  'CourierOblique',
  'Helvetica',
  'HelveticaBold',
  'HelveticaBoldOblique',
  'HelveticaOblique',
  'TimesRoman',
  'TimesRomanBold',
  'TimesRomanBoldItalic',
  'TimesRomanItalic',
];

/**
 * Wrap text to fit within maxWidth using the given font and fontSize.
 */
function wrapText(text, font, fontSize, maxWidth) {
  const lines = [];
  const paragraphs = text.split('\n');

  for (const paragraph of paragraphs) {
    if (paragraph.trim() === '') {
      lines.push('');
      continue;
    }

    const words = paragraph.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = font.widthOfTextAtSize(testLine, fontSize);

      if (testWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

function clearField(page, clearConfig) {
  page.drawRectangle({
    x: clearConfig.x,
    y: clearConfig.y,
    width: clearConfig.width,
    height: clearConfig.height,
    color: rgb(1, 1, 1),
  });
}

/**
 * Modify a PDF's Date, Description, and Certificate Holder fields.
 *
 * @param {Uint8Array|ArrayBuffer} pdfBytes - Original PDF file bytes
 * @param {{ date: string, description: string, certificateHolder: string }} fields
 * @param {object} [coords] - Optional coordinate overrides
 * @param {string} [fontName] - Optional font name (from StandardFonts)
 * @returns {Promise<Uint8Array>} - Modified PDF bytes
 */
export async function modifyPdf(pdfBytes, fields, coords, fontName) {
  const { date, description, certificateHolder } = fields;
  const bytes = new Uint8Array(
    pdfBytes instanceof ArrayBuffer ? pdfBytes : pdfBytes.buffer.slice(pdfBytes.byteOffset, pdfBytes.byteOffset + pdfBytes.byteLength)
  );

  const coordinates = coords || DEFAULT_COORDINATES;
  const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const font = await pdfDoc.embedFont(StandardFonts[fontName || 'TimesRoman']);
  const page = pdfDoc.getPage(0);

  // --- Date field ---
  if (date) {
    const dateCoords = coordinates.date;
    clearField(page, dateCoords.clear);
    page.drawText(date, {
      x: dateCoords.x,
      y: dateCoords.y,
      size: dateCoords.fontSize,
      font,
      color: rgb(0, 0, 0),
    });
  }

  // --- Description of Operations ---
  if (description) {
    const descCoords = coordinates.description;
    clearField(page, descCoords.clear);
    const descLines = wrapText(description, font, descCoords.fontSize, descCoords.maxWidth);
    let descY = descCoords.y;
    for (const line of descLines) {
      page.drawText(line, {
        x: descCoords.x,
        y: descY,
        size: descCoords.fontSize,
        font,
        color: rgb(0, 0, 0),
      });
      descY -= descCoords.lineHeight;
    }
  }

  // --- Certificate Holder ---
  if (certificateHolder) {
    const holderCoords = coordinates.certificateHolder;
    clearField(page, holderCoords.clear);
    const holderLines = certificateHolder.split('\n');
    let holderY = holderCoords.y;
    for (const line of holderLines) {
      page.drawText(line.trim(), {
        x: holderCoords.x,
        y: holderY,
        size: holderCoords.fontSize,
        font,
        color: rgb(0, 0, 0),
      });
      holderY -= holderCoords.lineHeight;
    }
  }

  // --- Insurance Rows (ADDL INSD, SUBR WVD, Policy EFF, Policy EXP) ---
  const insuranceRows = ['insuranceA', 'insuranceC', 'insuranceB', 'insuranceD', 'insuranceE'];
  for (const rowKey of insuranceRows) {
    const rowFields = fields[rowKey];
    const rowCoords = coordinates[rowKey];
    if (!rowFields || !rowCoords) continue;

    // ADDL INSD
    if (rowFields.addlInsd !== undefined) {
      clearField(page, rowCoords.addlInsd.clear);
      if (rowFields.addlInsd) {
        page.drawText('Y', {
          x: rowCoords.addlInsd.x,
          y: rowCoords.addlInsd.y,
          size: rowCoords.addlInsd.fontSize,
          font,
          color: rgb(0, 0, 0),
        });
      }
    }

    // SUBR WVD
    if (rowFields.subrWvd !== undefined) {
      clearField(page, rowCoords.subrWvd.clear);
      if (rowFields.subrWvd) {
        page.drawText('Y', {
          x: rowCoords.subrWvd.x,
          y: rowCoords.subrWvd.y,
          size: rowCoords.subrWvd.fontSize,
          font,
          color: rgb(0, 0, 0),
        });
      }
    }

    // Policy EFF
    if (rowFields.policyEff) {
      clearField(page, rowCoords.policyEff.clear);
      page.drawText(rowFields.policyEff, {
        x: rowCoords.policyEff.x,
        y: rowCoords.policyEff.y,
        size: rowCoords.policyEff.fontSize,
        font,
        color: rgb(0, 0, 0),
      });
    }

    // Policy EXP
    if (rowFields.policyExp) {
      clearField(page, rowCoords.policyExp.clear);
      page.drawText(rowFields.policyExp, {
        x: rowCoords.policyExp.x,
        y: rowCoords.policyExp.y,
        size: rowCoords.policyExp.fontSize,
        font,
        color: rgb(0, 0, 0),
      });
    }
  }

  return await pdfDoc.save();
}
