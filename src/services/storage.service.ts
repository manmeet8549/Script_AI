import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { logger } from "@/lib/logger";

function getR2Client() {
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

function getBucket() {
  return process.env.R2_BUCKET_NAME!;
}

export const storageService = {
  async upload(key: string, body: Buffer | Uint8Array, contentType: string): Promise<string> {
    const client = getR2Client();
    await client.send(
      new PutObjectCommand({
        Bucket: getBucket(),
        Key: key,
        Body: body,
        ContentType: contentType,
      })
    );
    logger.info("File uploaded", { key, contentType });
    return key;
  },

  async delete(key: string): Promise<void> {
    const client = getR2Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: getBucket(),
        Key: key,
      })
    );
    logger.info("File deleted", { key });
  },

  async getSignedUrl(key: string, expiresIn = 3600): Promise<string> {
    const client = getR2Client();
    const command = new GetObjectCommand({
      Bucket: getBucket(),
      Key: key,
    });
    const url = await getSignedUrl(client, command, { expiresIn });
    return url;
  },

  async uploadSignedUrl(key: string, contentType: string, expiresIn = 3600): Promise<string> {
    const client = getR2Client();
    const command = new PutObjectCommand({
      Bucket: getBucket(),
      Key: key,
      ContentType: contentType,
    });
    const url = await getSignedUrl(client, command, { expiresIn });
    return url;
  },

  generateKey(prefix: string, filename: string): string {
    const timestamp = Date.now();
    const sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    return `${prefix}/${timestamp}-${sanitized}`;
  },
};
