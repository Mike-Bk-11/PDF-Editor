// Fine calibration: tries specific coordinates and draws small markers
// Run: node calibrate2.mjs

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs';

const pdfBytes = fs.readFileSync('./PDF/BarronFS-Big10-94756587233.pdf');
const pdfDoc = await PDFDocument.load(pdfBytes);
const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
const page = pdfDoc.getPage(0);
const { width, height } = page.getSize();

console.log(`Page: ${width} x ${height}`);

// ========================================
// METHOD: Draw cross-hairs at test points
// ========================================
function crosshair(x, y, label, color = rgb(1, 0, 0)) {
  page.drawLine({ start: { x: x - 8, y }, end: { x: x + 8, y }, thickness: 0.5, color });
  page.drawLine({ start: { x, y: y - 8 }, end: { x, y: y + 8 }, thickness: 0.5, color });
  page.drawText(`${label}(${x},${y})`, { x: x + 3, y: y + 3, size: 4, font, color });
}

// ========================================
// DATE candidates
// ========================================
const dateTests = [
  [530, 760], [535, 758], [540, 756], [545, 760], [550, 758],
  [533, 762], [538, 764],
];
for (const [x, y] of dateTests) {
  crosshair(x, y, 'D', rgb(1, 0, 0));
}

// ========================================
// DESCRIPTION candidates (first line of text)
// ========================================
const descTests = [
  [37, 218], [37, 213], [37, 208], [37, 203], [37, 198],
  [37, 193], [37, 188],
];
for (const [x, y] of descTests) {
  crosshair(x, y, 'Desc', rgb(0, 0.6, 0));
}

// Also mark the bottom boundary of description text
const descBottomTests = [
  [37, 168], [37, 163], [37, 158], [37, 153], [37, 148],
];
for (const [x, y] of descBottomTests) {
  crosshair(x, y, 'DescBot', rgb(0.6, 0.3, 0));
}

// ========================================
// CERTIFICATE HOLDER candidates
// ========================================
const holderTests = [
  [37, 118], [37, 113], [37, 108], [37, 103], [37, 98],
  [37, 93], [37, 88],
];
for (const [x, y] of holderTests) {
  crosshair(x, y, 'H', rgb(0, 0, 1));
}

// ========================================
// Draw solid white test blocks and sample text at BEST GUESSES
// ========================================

// --- DATE: Try at (537, 759) ---
page.drawRectangle({ x: 528, y: 754, width: 80, height: 14, color: rgb(1, 1, 1) });
page.drawText('10/10/2026', { x: 537, y: 757, size: 8, font, color: rgb(0, 0, 0) });

// --- DESCRIPTION: Try at (37, 210), clear from y=148 to y=222 ---
page.drawRectangle({ x: 34, y: 148, width: 560, height: 74, color: rgb(1, 1, 1) });
const testDescLines = [
  'PROJECT: All 7-Eleven and Speedway convenient store locations.',
  'This is a test of the description wrapping to see if it fits.',
  'Line three of the description text area coordinates test.',
  'Line four checking if the vertical spacing is correct.',
  'Line five should still be inside the cleared area.',
  'Line six - bottom boundary test.',
  'Line seven - might overflow.',
];
let dy = 212;
for (const line of testDescLines) {
  page.drawText(line, { x: 37, y: dy, size: 6.5, font, color: rgb(0, 0, 0) });
  dy -= 8.5;
}

// --- CERT HOLDER: Try at (37, 104), clear from y=62 to y=115 ---
page.drawRectangle({ x: 34, y: 62, width: 258, height: 53, color: rgb(1, 1, 1) });
const holderLines = [
  'Test Certificate Holder Name, LLC',
  '1234 Main Street, Suite 100',
  'City, State 12345',
];
let hy = 104;
for (const line of holderLines) {
  page.drawText(line, { x: 37, y: hy, size: 7, font, color: rgb(0, 0, 0) });
  hy -= 10;
}

const outBytes = await pdfDoc.save();
fs.writeFileSync('./PDF/calibration-test.pdf', outBytes);
console.log('Saved calibration-test.pdf');
