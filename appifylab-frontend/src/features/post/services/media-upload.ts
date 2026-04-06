import type { CreateImageUploadSessionResponse } from "./post.api";

export async function uploadImageToCloudinaryDirect(
  session: CreateImageUploadSessionResponse,
  file: File,
): Promise<void> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", session.apiKey);
  formData.append("timestamp", String(session.timestamp));
  formData.append("signature", session.signature);
  formData.append("folder", session.folder);
  formData.append("public_id", session.publicId);

  const response = await fetch(session.uploadUrl, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(payload?.error?.message ?? "Direct media upload failed");
  }
}
