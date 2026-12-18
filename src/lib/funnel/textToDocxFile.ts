import { Document, Packer, Paragraph, TextRun } from "docx";

const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/**
 * Converte texto colado pelo candidato em um arquivo .docx válido em memória,
 * preservando compatibilidade total com o contrato de upload S3 da applin-api.
 */
export async function createDocxFileFromPastedText(
  rawText: string,
  filename = "curriculo-colado.docx"
): Promise<File> {
  const lines = rawText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim());

  const paragraphs = lines.map(
    (line) =>
      new Paragraph({
        children: [new TextRun(line || " ")],
      })
  );

  const doc = new Document({
    sections: [
      {
        children:
          paragraphs.length > 0
            ? paragraphs
            : [new Paragraph({ children: [new TextRun(rawText.trim())] })],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  return new File([blob], filename, { type: DOCX_MIME });
}
