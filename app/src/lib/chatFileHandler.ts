export type SupportedDocType = "image" | "pdf" | "word";

export interface PreparedAttachment {
  file: File;
  kind: SupportedDocType;
  previewUrl: string | null;
}

const MAX_FILE_SIZE_MB = 15;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const ALLOWED_CHAT_FILE_ACCEPT =
  "image/jpeg,image/png,image/webp,image/gif,application/pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export function detectFileKind(file: File): SupportedDocType | null {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  if (type.startsWith("image/") || /\.(jpe?g|png|webp|gif)$/.test(name)) {
    return "image";
  }
  if (type === "application/pdf" || name.endsWith(".pdf")) {
    return "pdf";
  }
  if (
    type === "application/msword" ||
    type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    name.endsWith(".doc") ||
    name.endsWith(".docx")
  ) {
    return "word";
  }
  return null;
}

export function prepareChatAttachment(
  file: File | undefined,
  previousPreviewUrl: string | null
): { attachment?: PreparedAttachment; error?: string } {
  if (previousPreviewUrl) {
    URL.revokeObjectURL(previousPreviewUrl);
  }

  if (!file) {
    return { error: "فایلی انتخاب نشده است." };
  }

  const kind = detectFileKind(file);
  if (!kind) {
    return {
      error: "فقط فایل‌های تصویر (JPG, PNG, WEBP)، PDF و Word (DOC, DOCX) پشتیبانی می‌شوند.",
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      error: `حجم فایل نباید بیشتر از ${MAX_FILE_SIZE_MB} مگابایت باشد.`,
    };
  }

  const previewUrl = kind === "image" ? URL.createObjectURL(file) : null;
  return {
    attachment: { file, kind, previewUrl },
  };
}

export function buildChatFormData(params: {
  message?: string;
  conversationId?: string | null;
  file?: File | null;
  tone?: string;
}): FormData {
  const formData = new FormData();
  if (params.message?.trim()) {
    formData.append("message", params.message.trim());
  }
  if (params.conversationId) {
    formData.append("conversationId", params.conversationId);
  }
  if (params.file) {
    formData.append("file", params.file);
    const kind = detectFileKind(params.file);
    if (kind) {
      formData.append("fileKind", kind);
    }
  }
  formData.append("tone", params.tone || "friendly");
  return formData;
}