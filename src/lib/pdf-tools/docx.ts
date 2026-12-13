/**
 * Minimal .docx (Office Open XML) writer for PDF to Word: paragraphs with bold/italic/sized runs, two heading
 * levels, alignment, page breaks and inline JPEG pictures. Opens in Word, Pages, LibreOffice and Google Docs.
 */
import { makeZip, type ZipEntry } from './zip';

export interface Run {
  text: string;
  bold?: boolean;
  italic?: boolean;
  /** Font size in points. */
  size?: number;
}

export type Block =
  | { kind: 'p'; runs: Run[]; style?: 'Heading1' | 'Heading2'; align?: 'center' | 'right'; pageBreakBefore?: boolean }
  | { kind: 'image'; jpeg: Uint8Array; widthPt: number; heightPt: number; pageBreakBefore?: boolean };

export interface PageSetup {
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const EMU_PER_PT = 12700;

/** Escape for XML text and drop characters XML 1.0 forbids. */
function x(s: string) {
  return s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function run(r: Run) {
  const props = [
    r.bold ? '<w:b/><w:bCs/>' : '',
    r.italic ? '<w:i/><w:iCs/>' : '',
    r.size ? `<w:sz w:val="${clampHalf(r.size)}"/><w:szCs w:val="${clampHalf(r.size)}"/>` : '',
  ].join('');
  return `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ''}<w:t xml:space="preserve">${x(r.text)}</w:t></w:r>`;
}
const clampHalf = (pt: number) => Math.min(288, Math.max(10, Math.round(pt * 2)));

function picture(id: number, rid: string, wPt: number, hPt: number) {
  const cx = Math.round(wPt * EMU_PER_PT);
  const cy = Math.round(hPt * EMU_PER_PT);
  return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/>`
    + `<wp:docPr id="${id}" name="Page ${id}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">`
    + `<pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="page${id}.jpeg"/><pic:cNvPicPr/></pic:nvPicPr>`
    + `<pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>`
    + `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>`
    + `</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}

export function buildDocx(blocks: Block[], page: PageSetup): Blob {
  const media: ZipEntry[] = [];
  const rels: string[] = [`<Relationship Id="rIdStyles" Type="${R}/styles" Target="styles.xml"/>`];
  const tw = (pt: number) => Math.round(pt * 20);
  const contentW = page.widthPt - page.marginPt * 2;
  const contentH = page.heightPt - page.marginPt * 2 - 4;

  const body = blocks.map((b) => {
    const brk = b.pageBreakBefore ? '<w:pageBreakBefore/>' : '';
    if (b.kind === 'image') {
      const n = media.length + 1;
      const rid = `rIdImg${n}`;
      media.push({ name: `word/media/image${n}.jpeg`, data: b.jpeg });
      rels.push(`<Relationship Id="${rid}" Type="${R}/image" Target="media/image${n}.jpeg"/>`);
      const k = Math.min(1, contentW / b.widthPt, contentH / b.heightPt);
      return `<w:p><w:pPr>${brk}<w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr>${picture(n, rid, b.widthPt * k, b.heightPt * k)}</w:p>`;
    }
    const style = b.style ? `<w:pStyle w:val="${b.style}"/>` : '';
    const jc = b.align ? `<w:jc w:val="${b.align}"/>` : '';
    return `<w:p><w:pPr>${style}${brk}${jc}</w:pPr>${b.runs.map(run).join('')}</w:p>`;
  }).join('');

  const landscape = page.widthPt > page.heightPt ? ' w:orient="landscape"' : '';
  const m = tw(page.marginPt);
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<w:document xmlns:w="${W}" xmlns:r="${R}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">`
    + `<w:body>${body || '<w:p/>'}<w:sectPr><w:pgSz w:w="${tw(page.widthPt)}" w:h="${tw(page.heightPt)}"${landscape}/>`
    + `<w:pgMar w:top="${m}" w:right="${m}" w:bottom="${m}" w:left="${m}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;

  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="${W}">`
    + `<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault>`
    + `<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`
    + `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>`
    + `<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/></w:rPr></w:style>`
    + `<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/></w:rPr></w:style>`
    + `</w:styles>`;

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">`
    + `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>`
    + `<Default Extension="xml" ContentType="application/xml"/>`
    + `<Default Extension="jpeg" ContentType="image/jpeg"/>`
    + `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>`
    + `<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>`
    + `</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
    + `<Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`;

  const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`
    + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`;

  return makeZip(
    [
      { name: '[Content_Types].xml', data: contentTypes },
      { name: '_rels/.rels', data: rootRels },
      { name: 'word/document.xml', data: document },
      { name: 'word/styles.xml', data: styles },
      { name: 'word/_rels/document.xml.rels', data: docRels },
      ...media,
    ],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  );
}
