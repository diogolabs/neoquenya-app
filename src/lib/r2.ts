import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

let cachedClient: S3Client | null = null;

export function getR2Client(): S3Client {
  if (cachedClient) return cachedClient;

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, and R2_SECRET_ACCESS_KEY must be configured."
    );
  }

  cachedClient = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  return cachedClient;
}

export async function uploadAudioToR2(params: {
  key: string;
  body: Buffer | Uint8Array;
  contentType?: string;
}): Promise<void> {
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) {
    throw new Error("R2_BUCKET_NAME must be configured.");
  }

  const client = getR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType ?? "audio/mpeg",
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
}

export function buildPublicR2Url(
  r2Key: string,
  version: number,
  baseUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? ""
): string {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const cleanKey = r2Key.replace(/^\/+/, "");
  return cleanBase
    ? `${cleanBase}/${cleanKey}?v=${version}`
    : `/${cleanKey}?v=${version}`;
}
