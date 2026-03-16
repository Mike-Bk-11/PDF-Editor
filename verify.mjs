// Final verification with the production coordinates
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs';

const COORDINATES = {
  date: { x: 537, y: 748, fontSize: 8, clear: { x: 527, y: 738, width: 82, height: 22 } },
  description: { x: 37, y: 213, fontSize: 6.5, lineHeight: 8.5, maxWidth: 545, clear: { x: 24, y: 140, width: 570, height: 80 } },
  certificateHolder: { x: 37, y: 104, fontSize: 7, lineHeight: 10, maxWidth: 250, clear: { x: 24, y: 58, width: 268, height: 55 } },
};

const pdfBytes = fs.readFileSync('./PDF/BarronFS-Big10-94756587233.pdf');
const pdfDoc = await PDFDocument.load(pdfBytes);
const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
const page = pdfDoc.getPage(0);

// --- DATE ---
const dc = COORDINATES.date;
page.drawRectangle({ x: dc.clear.x, y: dc.clear.y, width: dc.clear.width, height: dc.clear.height, color: rgb(1, 1, 1) });
page.drawText('03/15/2026', { x: dc.x, y: dc.y, size: dc.fontSize, font, color: rgb(0, 0, 0) });

// --- DESCRIPTION ---
const desc = COORDINATES.description;
page.drawRectangle({ x: desc.clear.x, y: desc.clear.y, width: desc.clear.width, height: desc.clear.height, color: rgb(1, 1, 1) });
const descText = 'PROJECT: All 7-Eleven and Speedway convenient store locations.\nBarron Construction & Renovation LLC, Barron Facility Services LLC, 7-Eleven and Speedway shall be named as additional insured on the Commercial General Liability & Commercial Auto policies.\nThe General Liability (including Completed Operations) & Auto Policy include blanket automatic additional insured endorsement.';

// Wrap text
function wrapText(text, fnt, fontSize, maxWidth) {
  const lines = [];
  for (const para of text.split('\n')) {
    if (!para.trim()) { lines.push(''); continue; }
    const words = para.split(/\s+/);
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (fnt.widthOfTextAtSize(test, fontSize) > maxWidth && cur) { lines.push(cur); cur = w; }
      else cur = test;
    }
    if (cur) lines.push(cur);
  }
  return lines;
}

const descLines = wrapText(descText, font, desc.fontSize, desc.maxWidth);
let dy = desc.y;
for (const line of descLines) {
  page.drawText(line, { x: desc.x, y: dy, size: desc.fontSize, font, color: rgb(0, 0, 0) });
  dy -= desc.lineHeight;
}

// --- CERT HOLDER ---
const hc = COORDINATES.certificateHolder;
page.drawRectangle({ x: hc.clear.x, y: hc.clear.y, width: hc.clear.width, height: hc.clear.height, color: rgb(1, 1, 1) });
const holderText = 'Acme Corporation\n1500 Commerce Drive, Suite 200\nDallas, TX 75201';
let hy = hc.y;
for (const line of holderText.split('\n')) {
  page.drawText(line.trim(), { x: hc.x, y: hy, size: hc.fontSize, font, color: rgb(0, 0, 0) });
  hy -= hc.lineHeight;
}

fs.writeFileSync('./PDF/verification-final.pdf', await pdfDoc.save());
console.log('Saved verification-final.pdf');
