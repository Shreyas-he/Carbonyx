import { NextResponse } from "next/server";
import { extract_document_data } from "@/lib/gemini/client";
import {
  getCompanySnapshot,
  saveAiInteraction,
  storeRawDocumentBytes,
} from "@/lib/data/store";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a document file (PDF, PNG, JPG, or WEBP)." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          error: `Unsupported file format "${file.type || file.name}". Supported formats: PDF, PNG, JPG, WEBP.`,
        },
        { status: 415 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "File must be between 1 byte and 10 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Data = buffer.toString("base64");

    const snapshot = await getCompanySnapshot();
    const storageResult = await storeRawDocumentBytes({
      companyId: snapshot.company.id,
      fileName: file.name,
      mimeType: file.type,
      buffer,
    });

    const extraction = await extract_document_data({
      fileName: file.name,
      mimeType: file.type,
      base64Data,
    });

    await saveAiInteraction({
      company_id: snapshot.company.id,
      interaction_type: "document_extraction",
      prompt: `Extract fields from ${file.name} (${file.type})`,
      response_json: extraction.extracted as unknown as Record<string, unknown>,
      model_used: extraction.modelUsed,
      mode: extraction.mode,
    });

    return NextResponse.json({
      fileName: file.name,
      mimeType: file.type,
      fileSizeBytes: file.size,
      storageBucket: storageResult.storageBucket,
      storagePath: storageResult.storagePath,
      storageBackend: storageResult.backend,
      mode: extraction.mode,
      modelUsed: extraction.modelUsed,
      warning: extraction.warning ?? null,
      extracted: extraction.extracted,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Document extraction encountered an unexpected error.",
      },
      { status: 500 }
    );
  }
}
