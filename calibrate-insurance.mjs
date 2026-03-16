import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs';

const pdfPath = './PDF/BarronFS-Big10-94756587233.pdf';
const pdfBytes = fs.readFileSync(pdfPath);
const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
const font = await pdfDoc.embedFont(StandardFonts.TimesRoman);
const page = pdfDoc.getPage(0);

// Draw horizontal guide lines every 10pt from y=220 to y=520
// This covers the insurance rows section
for (let y = 220; y <= 520; y += 10) {
  page.drawLine({
    start: { x: 20, y },
    end: { x: 595, y },
    thickness: 0.3,
    color: y % 50 === 0 ? rgb(1, 0, 0) : rgb(0.7, 0.7, 1),
  });
  page.drawText(String(y), { x: 2, y: y + 1, size: 5, font, color: rgb(1, 0, 0) });
}

// Draw vertical guide lines for the columns of interest
const vLines = [
  { x: 285, label: '285' },
  { x: 295, label: '295' },
  { x: 305, label: '305' },
  { x: 310, label: '310' },
  { x: 315, label: '315' },
  { x: 320, label: '320' },
  { x: 325, label: '325' },
  { x: 330, label: '330' },
  { x: 335, label: '335' },
  { x: 460, label: '460' },
  { x: 470, label: '470' },
  { x: 480, label: '480' },
  { x: 490, label: '490' },
  { x: 530, label: '530' },
  { x: 540, label: '540' },
  { x: 550, label: '550' },
  { x: 560, label: '560' },
];

for (const v of vLines) {
  page.drawLine({
    start: { x: v.x, y: 220 },
    end: { x: v.x, y: 520 },
    thickness: 0.3,
    color: rgb(0, 0.6, 0),
  });
  page.drawText(v.label, { x: v.x - 5, y: 515, size: 4, font, color: rgb(0, 0.5, 0) });
}

const modified = await pdfDoc.save();
fs.writeFileSync('./PDF/calibrate-insurance.pdf', modified);
console.log('Written PDF/calibrate-insurance.pdf');
