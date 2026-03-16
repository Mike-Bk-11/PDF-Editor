// Diagnostic script: draws a coordinate grid on the sample PDF
// Run: node calibrate.mjs
// Opens the result so you can see exact field locations

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs';

const pdfBytes = fs.readFileSync('./PDF/BarronFS-Big10-94756587233.pdf');
const pdfDoc = await PDFDocument.load(pdfBytes);
const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
const page = pdfDoc.getPage(0);
const { width, height } = page.getSize();

console.log(`Page size: ${width} x ${height}`);

// Draw vertical grid lines every 50pts with labels
for (let x = 0; x <= width; x += 50) {
  page.drawLine({
    start: { x, y: 0 },
    end: { x, y: height },
    thickness: 0.3,
    color: rgb(1, 0, 0),
    opacity: 0.3,
  });
  page.drawText(String(x), {
    x: x + 1,
    y: 5,
    size: 5,
    font,
    color: rgb(1, 0, 0),
  });
}

// Draw horizontal grid lines every 50pts with labels
for (let y = 0; y <= height; y += 50) {
  page.drawLine({
    start: { x: 0, y },
    end: { x: width, y },
    thickness: 0.3,
    color: rgb(0, 0, 1),
    opacity: 0.3,
  });
  page.drawText(String(y), {
    x: 2,
    y: y + 1,
    size: 5,
    font,
    color: rgb(0, 0, 1),
  });
}

// Draw finer grid every 10pts (fainter)
for (let x = 0; x <= width; x += 10) {
  if (x % 50 !== 0) {
    page.drawLine({
      start: { x, y: 0 },
      end: { x, y: height },
      thickness: 0.15,
      color: rgb(1, 0, 0),
      opacity: 0.1,
    });
  }
}
for (let y = 0; y <= height; y += 10) {
  if (y % 50 !== 0) {
    page.drawLine({
      start: { x: 0, y },
      end: { x: width, y },
      thickness: 0.15,
      color: rgb(0, 0, 1),
      opacity: 0.1,
    });
  }
}

// Mark current coordinate config with colored rectangles
// DATE clear area (green)
page.drawRectangle({ x: 468, y: 750, width: 130, height: 16, color: rgb(0, 1, 0), opacity: 0.3 });
page.drawText('DATE-CLEAR', { x: 470, y: 752, size: 5, font, color: rgb(0, 0.5, 0) });

// DESCRIPTION clear area (yellow)
page.drawRectangle({ x: 25, y: 170, width: 562, height: 75, color: rgb(1, 1, 0), opacity: 0.3 });
page.drawText('DESC-CLEAR', { x: 27, y: 200, size: 5, font, color: rgb(0.5, 0.5, 0) });

// CERTIFICATE HOLDER clear area (cyan)
page.drawRectangle({ x: 25, y: 58, width: 270, height: 75, color: rgb(0, 1, 1), opacity: 0.3 });
page.drawText('HOLDER-CLEAR', { x: 27, y: 100, size: 5, font, color: rgb(0, 0.5, 0.5) });

// Mark text start points with red dots
const markPoint = (x, y, label) => {
  page.drawCircle({ x, y, size: 3, color: rgb(1, 0, 0) });
  page.drawText(label + ` (${x},${y})`, { x: x + 5, y: y - 2, size: 5, font, color: rgb(1, 0, 0) });
};

markPoint(480, 756, 'DATE');
markPoint(27, 228, 'DESC');
markPoint(27, 120, 'HOLDER');

const outBytes = await pdfDoc.save();
fs.writeFileSync('./PDF/calibration-grid.pdf', outBytes);
console.log('Saved calibration-grid.pdf — open it to see coordinate positions');
