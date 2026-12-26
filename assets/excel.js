// Makes a real Excel file on the person's own device. Each sheet is [name, rows]; the first row is the heading.
// Cells may be words, numbers or dates. Nothing is sent anywhere.
const enc = new TextEncoder(), table = Uint32Array.from({ length: 256 }, (_, n) => { for (let i = 8; i--;) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const zip = files => {
  const parts = [], dir = []; let at = 0, size = 0;
  for (const [name, text] of files) {
    const n = enc.encode(name), d = enc.encode(text), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), sum = crc(d);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 33, true); h.setUint32(14, sum, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 33, true); c.setUint32(16, sum, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, at, true);
    parts.push(h, n, d); dir.push(c, n); at += 30 + n.length + d.length; size += 46 + n.length;
  }
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return new Blob([...parts, ...dir, e], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
};
const safe = t => String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const col = i => (i > 25 ? col(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + i % 26);
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', X = 'http://schemas.openxmlformats.org/', M = `xmlns="${X}spreadsheetml/2006/main"`, R = `${X}officeDocument/2006/relationships`;
const cell = (v, i, r) => { const a = col(i) + (r + 1);
  if (v == null || v === '') return '';
  if (v instanceof Date) return `<c r="${a}" s="2"><v>${Math.floor((v - v.getTimezoneOffset() * 6e4) / 864e5) + 25569}</v></c>`;
  if (typeof v == 'number') return `<c r="${a}" s="3"><v>${v}</v></c>`;
  return `<c r="${a}" s="${r ? 3 : 1}" t="inlineStr"><is><t xml:space="preserve">${safe(v)}</t></is></c>`; };
const sheet = rows => { const n = Math.max(...rows.map(r => r.length)), wide = i => Math.min(60, Math.max(10, ...rows.map(r => r[i] instanceof Date ? 13 : Math.max(...String(r[i] ?? '').split('\n').map(t => t.length)) + 3)));
  return `${HEAD}<worksheet ${M}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${Array.from({ length: n }, (_, i) => `<col min="${i + 1}" max="${i + 1}" width="${wide(i)}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r, y) => `<row r="${y + 1}">${r.map((v, i) => cell(v, i, y)).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${col(n - 1)}${rows.length}"/></worksheet>`; };
export const excel = sheets => zip([
  ['[Content_Types].xml', `${HEAD}<Types xmlns="${X}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
  ['_rels/.rels', `${HEAD}<Relationships xmlns="${X}package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml', `${HEAD}<workbook ${M} xmlns:r="${R}"><sheets>${sheets.map(([n], i) => `<sheet name="${safe(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
  ['xl/_rels/workbook.xml.rels', `${HEAD}<Relationships xmlns="${X}package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
  ['xl/styles.xml', `${HEAD}<styleSheet ${M}><numFmts count="1"><numFmt numFmtId="164" formatCode="d mmm yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF134877"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="164" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top" horizontal="left"/></xf><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>`],
  ...sheets.map(([, rows], i) => [`xl/worksheets/sheet${i + 1}.xml`, sheet(rows)])]);
