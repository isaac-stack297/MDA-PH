import "server-only";
import { DeleteObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2Env } from "./config";

function client() {
  const env = r2Env();
  if (!env) throw new Error("Cloudflare R2 is not configured. Set the R2_* variables (see SETUP-CMS.md).");
  const s3 = new S3Client({
    region: "auto",
    endpoint: env.endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId: env.accessKeyId, secretAccessKey: env.secretAccessKey },
    // R2 does not support the newer checksum headers the SDK adds by default.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return { s3, env };
}

export const r2Ready = () => r2Env() !== null;

export function publicUrl(key: string) {
  const env = r2Env();
  if (!env) throw new Error("Cloudflare R2 is not configured.");
  return `${env.publicBase}/${key}`;
}

/** A one-use address the browser can PUT the file to. The type and exact size are part of the signature. */
export async function presignUpload(key: string, contentType: string, size: number) {
  const { s3, env } = client();
  const cmd = new PutObjectCommand({ Bucket: env.bucket, Key: key, ContentType: contentType, ContentLength: size, CacheControl: "public, max-age=31536000, immutable" });
  return getSignedUrl(s3, cmd, { expiresIn: 600, signableHeaders: new Set(["content-type", "content-length", "cache-control"]) });
}

/** Confirms the file really arrived, and what it really is. */
export async function headObject(key: string): Promise<{ size: number; contentType: string } | null> {
  const { s3, env } = client();
  try {
    const r = await s3.send(new HeadObjectCommand({ Bucket: env.bucket, Key: key }));
    return { size: Number(r.ContentLength ?? 0), contentType: r.ContentType ?? "" };
  } catch (e) {
    const status = (e as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 404 || (e as Error).name === "NotFound") return null;
    throw e;
  }
}

export async function deleteObject(key: string) {
  const { s3, env } = client();
  await s3.send(new DeleteObjectCommand({ Bucket: env.bucket, Key: key }));
}
