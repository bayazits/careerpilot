import path from "node:path";
import pdfMake from "pdfmake";
import type { TDocumentDefinitions } from "pdfmake/interfaces";
import type { CoverLetterPdfRequest } from "@/lib/cover-letter";
import { getAppLogger, toError } from "@/lib/logging/logger";

const logger = getAppLogger("cover-letter-pdf");

const fontDirectory = path.join(
  process.cwd(),
  "node_modules",
  "pdfmake",
  "fonts",
  "Roboto"
);

pdfMake.setFonts({
  Roboto: {
    normal: path.join(fontDirectory, "Roboto-Regular.ttf"),
    bold: path.join(fontDirectory, "Roboto-Medium.ttf"),
    italics: path.join(fontDirectory, "Roboto-Italic.ttf"),
    bolditalics: path.join(fontDirectory, "Roboto-MediumItalic.ttf"),
  },
});
pdfMake.setUrlAccessPolicy(() => false);
pdfMake.setLocalAccessPolicy((requestedPath) => {
  const resolvedPath = path.resolve(requestedPath);
  return resolvedPath === fontDirectory || resolvedPath.startsWith(`${fontDirectory}${path.sep}`);
});

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && Boolean(value.trim());
}

export async function POST(request: Request) {
  const startedAt = performance.now();

  try {
    const payload = (await request.json()) as Partial<CoverLetterPdfRequest>;
    const contact = payload.contact;

    if (
      !contact ||
      !isNonEmptyString(contact.fullName) ||
      !isNonEmptyString(contact.phone) ||
      !isNonEmptyString(contact.email) ||
      !isNonEmptyString(payload.date) ||
      !isNonEmptyString(payload.applicationTitle) ||
      !isNonEmptyString(payload.body)
    ) {
      return Response.json(
        { error: "Complete contact, date, title, and letter fields are required." },
        { status: 400 }
      );
    }

    const documentDefinition: TDocumentDefinitions = {
      pageSize: "A4",
      pageMargins: [57, 57, 57, 57],
      defaultStyle: {
        font: "Roboto",
        fontSize: 11,
        lineHeight: 1.3,
        color: "#202124",
      },
      content: [
        { text: contact.fullName },
        { text: contact.phone },
        { text: contact.email },
        {
          text: payload.date,
          alignment: "right",
          margin: [0, 14, 0, 18],
        },
        {
          text: payload.applicationTitle,
          bold: true,
          fontSize: 12,
          margin: [0, 0, 0, 18],
        },
        {
          text: payload.body,
          alignment: "justify",
        },
      ],
    };

    const pdfDocument = pdfMake.createPdf(documentDefinition);
    const pdfBuffer = await pdfDocument.getBuffer();
    const safeJobTitle = (payload.jobTitle || "cover-letter")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase();

    logger.info("Cover letter PDF generated", {
      route: "/api/cover-letter/pdf",
      durationMs: Math.round(performance.now() - startedAt),
      pdfByteCount: pdfBuffer.length,
    });

    return new Response(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeJobTitle || "cover-letter"}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    logger.error(toError(error), {
      route: "/api/cover-letter/pdf",
      durationMs: Math.round(performance.now() - startedAt),
    });
    return Response.json(
      { error: "Cover letter PDF generation failed." },
      { status: 500 }
    );
  }
}