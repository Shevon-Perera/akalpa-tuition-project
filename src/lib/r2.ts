import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const R2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
})

const BUCKET = process.env.R2_BUCKET_NAME!
const PUBLIC_URL = process.env.R2_PUBLIC_URL!

// Generate a presigned PUT URL — browser uploads directly to R2
export async function getPresignedUploadUrl(
  key: string,
  contentType: string,
  expiresInSeconds = 3600
) {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  })
  const signedUrl = await getSignedUrl(R2, command, {
    expiresIn: expiresInSeconds,
  })
  return { signedUrl, publicUrl: `${PUBLIC_URL}/${key}` }
}

// Generate a presigned GET URL — time-limited read access for exam scripts
export async function getPresignedReadUrl(
  key: string,
  expiresInSeconds = 3600
) {
  const command = new GetObjectCommand({
    Bucket: BUCKET,
    Key: key,
  })
  return getSignedUrl(R2, command, { expiresIn: expiresInSeconds })
}

// Delete a file from R2
export async function deleteObject(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: BUCKET,
    Key: key,
  })
  await R2.send(command)
}

// Extract the R2 key from a full public URL
// e.g. "https://pub-xxx.r2.dev/student-photos/80000100.jpg" → "student-photos/80000100.jpg"
export function extractKeyFromUrl(url: string): string {
  return url.replace(`${PUBLIC_URL}/`, '')
}