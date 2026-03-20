import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType
} from "docx";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { getDocumentChrome, getDocumentTemplateLayout, groupAppendixItemsBySourceFamily, localizeReportSectionTitle } from "@/lib/document-templates";
import type { ExportReport } from "@/lib/types";

const PDF_THEME = {
  ink: rgb(0.1, 0.12, 0.15),
  steel: rgb(0.34, 0.39, 0.45),
  border: rgb(0.85, 0.87, 0.89),
  panel: rgb(0.97, 0.97, 0.95),
  panelAlt: rgb(0.94, 0.95, 0.93),
  accent: rgb(0.15, 0.22, 0.3)
};

type PdfCursor = {
  page: PDFPage;
  y: number;
};

type PdfLayout = {
  doc: PDFDocument;
  width: number;
  height: number;
  marginX: number;
  top: number;
  bottom: number;
  bodyFont: PDFFont;
  boldFont: PDFFont;
  pages: PDFPage[];
};

function formatDate(value: string, locale: string) {
  return new Date(value).toLocaleString(locale);
}

function sanitizeMultiline(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function splitTextIntoLines(text: string, font: PDFFont, size: number, maxWidth: number) {
  const words = sanitizeMultiline(text).split(" ").filter(Boolean);
  if (!words.length) return [""];

  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    const width = font.widthOfTextAtSize(next, size);
    if (width <= maxWidth || !current) {
      current = next;
      continue;
    }

    lines.push(current);
    current = word;
  }

  if (current) lines.push(current);
  return lines;
}

function addPdfPage(layout: PdfLayout) {
  const page = layout.doc.addPage([layout.width, layout.height]);
  layout.pages.push(page);
  return page;
}

function ensurePdfSpace(layout: PdfLayout, cursor: PdfCursor, requiredHeight: number) {
  if (cursor.y - requiredHeight >= layout.bottom) {
    return cursor;
  }

  return {
    page: addPdfPage(layout),
    y: layout.top
  };
}

function drawPdfParagraph(
  layout: PdfLayout,
  cursor: PdfCursor,
  text: string,
  options?: { size?: number; color?: ReturnType<typeof rgb>; bold?: boolean; gapAfter?: number; indent?: number }
) {
  const size = options?.size ?? 11;
  const color = options?.color ?? PDF_THEME.ink;
  const font = options?.bold ? layout.boldFont : layout.bodyFont;
  const indent = options?.indent ?? 0;
  const lineHeight = size * 1.65;
  const availableWidth = layout.width - layout.marginX * 2 - indent;
  const lines = splitTextIntoLines(text, font, size, availableWidth);
  const needed = lines.length * lineHeight + (options?.gapAfter ?? 10);
  let nextCursor = ensurePdfSpace(layout, cursor, needed);

  for (const line of lines) {
    nextCursor.page.drawText(line, {
      x: layout.marginX + indent,
      y: nextCursor.y,
      size,
      font,
      color
    });
    nextCursor = { ...nextCursor, y: nextCursor.y - lineHeight };
  }

  return { ...nextCursor, y: nextCursor.y - (options?.gapAfter ?? 10) };
}

function drawPdfDivider(layout: PdfLayout, cursor: PdfCursor, gapAfter = 16) {
  const nextCursor = ensurePdfSpace(layout, cursor, 20);
  nextCursor.page.drawLine({
    start: { x: layout.marginX, y: nextCursor.y },
    end: { x: layout.width - layout.marginX, y: nextCursor.y },
    thickness: 1,
    color: PDF_THEME.border
  });
  return { ...nextCursor, y: nextCursor.y - gapAfter };
}

function drawPdfMetadataGrid(layout: PdfLayout, cursor: PdfCursor, entries: Array<[string, string]>) {
  const rowHeight = 32;
  const totalHeight = entries.length * rowHeight + 18;
  let nextCursor = ensurePdfSpace(layout, cursor, totalHeight);
  const boxTop = nextCursor.y + 14;
  const boxHeight = entries.length * rowHeight + 8;

  nextCursor.page.drawRectangle({
    x: layout.marginX,
    y: boxTop - boxHeight,
    width: layout.width - layout.marginX * 2,
    height: boxHeight,
    color: PDF_THEME.panel,
    borderColor: PDF_THEME.border,
    borderWidth: 1
  });

  let rowY = nextCursor.y;
  for (const [label, value] of entries) {
    nextCursor.page.drawText(label.toUpperCase(), {
      x: layout.marginX + 16,
      y: rowY,
      size: 9,
      font: layout.boldFont,
      color: PDF_THEME.steel
    });
    const valueLines = splitTextIntoLines(value, layout.bodyFont, 10.5, layout.width - layout.marginX * 2 - 170);
    nextCursor.page.drawText(valueLines[0] ?? "", {
      x: layout.marginX + 150,
      y: rowY,
      size: 10.5,
      font: layout.bodyFont,
      color: PDF_THEME.ink
    });
    rowY -= rowHeight;
  }

  return { ...nextCursor, y: nextCursor.y - totalHeight };
}

function createDocxParagraph(
  text: string,
  options?: {
    heading?: (typeof HeadingLevel)[keyof typeof HeadingLevel];
    bold?: boolean;
    size?: number;
    spacingBefore?: number;
    spacingAfter?: number;
    color?: string;
  }
) {
  return new Paragraph({
    heading: options?.heading,
    spacing: {
      before: options?.spacingBefore,
      after: options?.spacingAfter ?? 140
    },
    children: [
      new TextRun({
        text,
        bold: options?.bold,
        size: options?.size,
        color: options?.color
      })
    ]
  });
}

function createDocxBullet(text: string) {
  return new Paragraph({
    text,
    bullet: { level: 0 },
    spacing: { after: 100 }
  });
}

function createDocxMetadataTable(report: ExportReport, uiLocale: "zh" | "en") {
  const chrome = getDocumentChrome(uiLocale);
  const rows = [
    [chrome.reportType, report.scope.reportType],
    ["Template", report.template],
    [chrome.scopeLabel, report.scope.scopeLabel],
    [chrome.generatedAt, report.scope.generatedAt],
    [chrome.preparedFrom, report.documentMeta.preparedFrom],
    [chrome.deliverableState, report.documentMeta.deliverableState]
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(([label, value]) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: 28, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.SINGLE, color: "D7DADF", size: 1 },
              bottom: { style: BorderStyle.SINGLE, color: "D7DADF", size: 1 },
              left: { style: BorderStyle.SINGLE, color: "D7DADF", size: 1 },
              right: { style: BorderStyle.SINGLE, color: "D7DADF", size: 1 }
            },
            shading: { fill: "F4F5F2" },
            children: [new Paragraph({ children: [new TextRun({ text: label, bold: true, size: 20, color: "6B7280" })] })]
          }),
          new TableCell({
            width: { size: 72, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.SINGLE, color: "D7DADF", size: 1 },
              bottom: { style: BorderStyle.SINGLE, color: "D7DADF", size: 1 },
              left: { style: BorderStyle.SINGLE, color: "D7DADF", size: 1 },
              right: { style: BorderStyle.SINGLE, color: "D7DADF", size: 1 }
            },
            children: [new Paragraph({ children: [new TextRun({ text: value, size: 20 })] })]
          })
        ]
      })
    )
  });
}

async function renderPdf(report: ExportReport, locale: string) {
  const uiLocale = locale.startsWith("zh") ? "zh" : "en";
  const doc = await PDFDocument.create();
  const bodyFont = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
  const layout: PdfLayout = {
    doc,
    width: 595.28,
    height: 841.89,
    marginX: 52,
    top: 780,
    bottom: 68,
    bodyFont,
    boldFont,
    pages: []
  };

  const templateMeta = getDocumentTemplateLayout(report.template, uiLocale);
  const chrome = getDocumentChrome(uiLocale);
  let cursor: PdfCursor = { page: addPdfPage(layout), y: layout.top };

  cursor = drawPdfParagraph(layout, cursor, chrome.productName, {
    size: 10,
    bold: true,
    color: PDF_THEME.steel,
    gapAfter: 12
  });
  cursor = drawPdfParagraph(layout, cursor, templateMeta.title, {
    size: 24,
    bold: true,
    color: PDF_THEME.accent,
    gapAfter: 10
  });
  cursor = drawPdfParagraph(layout, cursor, report.title, {
    size: 19,
    bold: true,
    gapAfter: 12
  });
  cursor = drawPdfParagraph(layout, cursor, templateMeta.subtitle, {
    size: 11.5,
    color: PDF_THEME.steel,
    gapAfter: 18
  });
  cursor = drawPdfMetadataGrid(layout, cursor, [
    [chrome.packageLabel, report.documentMeta.packageLabel],
    [chrome.deliverableState, report.documentMeta.deliverableState],
    [chrome.preparedFrom, report.documentMeta.preparedFrom],
    [chrome.generatedAt, formatDate(report.createdAt, locale)]
  ]);
  cursor = drawPdfDivider(layout, cursor, 18);
  cursor = drawPdfParagraph(layout, cursor, chrome.executiveSummary, {
    size: 14,
    bold: true,
    color: PDF_THEME.accent,
    gapAfter: 10
  });
  cursor = drawPdfParagraph(layout, cursor, report.summary, {
    size: 11.5,
    gapAfter: 20
  });
  cursor = drawPdfParagraph(layout, cursor, chrome.scopeSummary, {
    size: 14,
    bold: true,
    color: PDF_THEME.accent,
    gapAfter: 10
  });
  cursor = drawPdfMetadataGrid(layout, cursor, [
    [chrome.reportType, report.scope.reportType],
    [chrome.scopeLabel, report.scope.scopeLabel],
    [chrome.activeFilters, report.scope.activeFilters.length ? report.scope.activeFilters.join(", ") : chrome.noFilters],
    [chrome.localCoverage, report.scope.localCoverage],
    [chrome.publicWebCoverage, report.scope.publicWebCoverage]
  ]);

  cursor = drawPdfDivider(layout, cursor, 16);
  cursor = drawPdfParagraph(layout, cursor, chrome.dataBoundaries, {
    size: 14,
    bold: true,
    color: PDF_THEME.accent,
    gapAfter: 10
  });
  for (const boundary of report.scope.dataBoundaries) {
    cursor = drawPdfParagraph(layout, cursor, boundary, {
      size: 10.5,
      color: PDF_THEME.steel,
      indent: 14,
      gapAfter: 8
    });
  }

  for (const [index, section] of report.sections.entries()) {
    cursor = drawPdfDivider(layout, cursor, 16);
    cursor = drawPdfParagraph(layout, cursor, section.eyebrow ?? `Section ${String(index + 1).padStart(2, "0")}`, {
      size: 9,
      bold: true,
      color: PDF_THEME.steel,
      gapAfter: 8
    });
    cursor = drawPdfParagraph(layout, cursor, localizeReportSectionTitle(section.title, uiLocale), {
      size: 16,
      bold: true,
      color: PDF_THEME.accent,
      gapAfter: 10
    });
    cursor = drawPdfParagraph(layout, cursor, section.body, {
      size: 11.25,
      gapAfter: 12
    });
    for (const bullet of section.bullets ?? []) {
      cursor = drawPdfParagraph(layout, cursor, `• ${bullet}`, {
        size: 10.5,
        color: PDF_THEME.steel,
        indent: 12,
        gapAfter: 6
      });
    }
  }

  if (report.appendix?.length) {
    cursor = drawPdfDivider(layout, cursor, 18);
    cursor = drawPdfParagraph(layout, cursor, chrome.evidenceAppendix, {
      size: 15,
      bold: true,
      color: PDF_THEME.accent,
      gapAfter: 10
    });
    cursor = drawPdfParagraph(layout, cursor, chrome.appendixSupport, {
      size: 10,
      color: PDF_THEME.steel,
      gapAfter: 14
    });

    for (const group of groupAppendixItemsBySourceFamily(report)) {
      cursor = drawPdfParagraph(layout, cursor, group.title, {
        size: 13,
        bold: true,
        gapAfter: 8
      });

      for (const familyGroup of group.groups) {
        cursor = drawPdfParagraph(layout, cursor, `${chrome.sourceFamily}: ${familyGroup.sourceFamily}`, {
          size: 10.5,
          bold: true,
          color: PDF_THEME.accent,
          gapAfter: 6
        });

        for (const item of familyGroup.items) {
          cursor = drawPdfParagraph(
            layout,
            cursor,
            `${item.sourceName} · ${new Date(item.date).toLocaleDateString(locale)}`,
            { size: 10.5, bold: true, gapAfter: 6 }
          );
          cursor = drawPdfParagraph(layout, cursor, item.summary, {
            size: 9.75,
            color: PDF_THEME.steel,
            gapAfter: 5
          });
          cursor = drawPdfParagraph(
            layout,
            cursor,
            `${chrome.sourceType}: ${item.sourceType} | ${chrome.confidence}: ${typeof item.confidence === "number" ? `${item.confidence}%` : "N/A"} | ${chrome.link}: ${item.url}`,
            { size: 9, color: PDF_THEME.steel, gapAfter: 10 }
          );
        }
      }
    }
  }

  layout.pages.forEach((page, index) => {
    const footer = `${report.documentMeta.packageLabel} · ${templateMeta.title} · ${chrome.footerPage} ${index + 1} / ${layout.pages.length}`;
    page.drawLine({
      start: { x: layout.marginX, y: 44 },
      end: { x: layout.width - layout.marginX, y: 44 },
      thickness: 1,
      color: PDF_THEME.border
    });
    page.drawText(footer, {
      x: layout.marginX,
      y: 28,
      size: 8.5,
      font: bodyFont,
      color: PDF_THEME.steel
    });
  });

  return doc.save();
}

async function renderDocx(report: ExportReport, locale: string) {
  const uiLocale = locale.startsWith("zh") ? "zh" : "en";
  const templateMeta = getDocumentTemplateLayout(report.template, uiLocale);
  const chrome = getDocumentChrome(uiLocale);
  const children = [
    createDocxParagraph(chrome.productName, {
      bold: true,
      size: 20,
      color: "6B7280",
      spacingAfter: 120
    }),
    createDocxParagraph(templateMeta.title, {
      heading: HeadingLevel.TITLE,
      bold: true,
      size: 34,
      color: "1F344A",
      spacingAfter: 120
    }),
    createDocxParagraph(report.title, {
      bold: true,
      size: 28,
      spacingAfter: 100
    }),
    createDocxParagraph(templateMeta.subtitle, {
      size: 22,
      color: "4B5563",
      spacingAfter: 240
    }),
    createDocxMetadataTable(report, uiLocale),
    createDocxParagraph(chrome.executiveSummary, {
      heading: HeadingLevel.HEADING_1,
      spacingBefore: 260,
      spacingAfter: 120
    }),
    createDocxParagraph(report.summary, { spacingAfter: 180 }),
    createDocxParagraph(chrome.scopeSummary, {
      heading: HeadingLevel.HEADING_1,
      spacingBefore: 220,
      spacingAfter: 120
    }),
    ...[
      `${chrome.reportType}: ${report.scope.reportType}`,
      `${chrome.scopeLabel}: ${report.scope.scopeLabel}`,
      `${chrome.activeFilters}: ${report.scope.activeFilters.length ? report.scope.activeFilters.join(", ") : chrome.noFilters}`,
      `${chrome.localCoverage}: ${report.scope.localCoverage}`,
      `${chrome.publicWebCoverage}: ${report.scope.publicWebCoverage}`,
      `${chrome.generatedAt}: ${formatDate(report.scope.generatedAt, locale)}`
    ].map((item) => createDocxBullet(item)),
    createDocxParagraph(chrome.dataBoundaries, {
      heading: HeadingLevel.HEADING_1,
      spacingBefore: 220,
      spacingAfter: 120
    }),
    ...report.scope.dataBoundaries.map((item) => createDocxBullet(item)),
    ...report.sections.flatMap((section) => [
      createDocxParagraph(localizeReportSectionTitle(section.title, uiLocale), {
        heading: HeadingLevel.HEADING_2,
        spacingBefore: 220,
        spacingAfter: 120
      }),
      createDocxParagraph(section.body, { spacingAfter: section.bullets?.length ? 120 : 180 }),
      ...(section.bullets ?? []).map((item) => createDocxBullet(item))
    ])
  ];

  if (report.appendix?.length) {
    children.push(
      createDocxParagraph(chrome.evidenceAppendix, {
        heading: HeadingLevel.HEADING_1,
        spacingBefore: 260,
        spacingAfter: 120
      }),
      createDocxParagraph(chrome.appendixSupport, {
        size: 20,
        color: "6B7280",
        spacingAfter: 140
      })
    );

    for (const group of groupAppendixItemsBySourceFamily(report)) {
      children.push(
        createDocxParagraph(group.title, {
          heading: HeadingLevel.HEADING_2,
          spacingBefore: 180,
          spacingAfter: 100
        })
      );

      for (const familyGroup of group.groups) {
        children.push(
          createDocxParagraph(`${chrome.sourceFamily}: ${familyGroup.sourceFamily}`, {
            bold: true,
            size: 20,
            color: "1F344A",
            spacingBefore: 120,
            spacingAfter: 80
          })
        );

        for (const item of familyGroup.items) {
          children.push(
            createDocxParagraph(item.sourceName, {
              bold: true,
              size: 22,
              spacingAfter: 60
            }),
            createDocxParagraph(
              `${new Date(item.date).toLocaleDateString(locale)} | ${chrome.confidence}: ${
                typeof item.confidence === "number" ? `${item.confidence}%` : "N/A"
              }`,
              {
                size: 18,
                color: "6B7280",
                spacingAfter: 60
              }
            ),
            createDocxParagraph(item.summary, {
              size: 20,
              spacingAfter: 60
            }),
            createDocxParagraph(`${chrome.sourceType}: ${item.sourceType}`, {
              size: 18,
              color: "6B7280",
              spacingAfter: 40
            }),
            createDocxParagraph(`${chrome.link}: ${item.url}`, {
              size: 18,
              color: "1F344A",
              spacingAfter: 140
            })
          );
        }
      }
    }
  }

  const doc = new Document({
    creator: "Global CV Channel Intelligence & Market Entry Copilot",
    title: report.title,
    description: report.summary,
    sections: [
      {
        properties: {},
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: `${report.documentMeta.packageLabel} · ${templateMeta.title} · ${formatDate(report.createdAt, locale)}`,
                    color: "6B7280",
                    size: 18
                  })
                ]
              })
            ]
          })
        },
        children
      }
    ]
  });

  return Packer.toBuffer(doc);
}

export async function renderReportDocument(report: ExportReport, format: "pdf" | "docx", locale: "zh" | "en" = "zh") {
  const localeCode = locale === "zh" ? "zh-CN" : "en-US";
  if (format === "pdf") {
    return renderPdf(report, localeCode);
  }

  return renderDocx(report, localeCode);
}
