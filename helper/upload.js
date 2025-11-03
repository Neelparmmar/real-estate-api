import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { nanoid } from "nanoid";
import sharp from "sharp";

const client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const resizeImage = async (buffer) => {
  return sharp(buffer)
    .resize(1600, 900, { fit: "inside", withoutEnlargement: true })
    .toBuffer();
};
const uploadToS3 = async (buffer, mimetype, uploadedBy) => {
  const metadata = await sharp(buffer).metadata();
  try {
    const fileExtension = metadata?.format || "jpg";
    const key = `${nanoid()}.${fileExtension}`;
    const Location = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
    const params = {
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: mimetype,
      ACL: "public-read",
    };
    const command = new PutObjectCommand(params);
    await client.send(command);
    return { key, Location, uploadedBy };
  } catch (error) {
    console.error("Error uploading to S3:", error);
    throw new Error("Image upload to S3 failed");
  }
};
export const uploadImageToS3 = async (files, uploadedBy) => {
  const uploadedPromises = files.map(async (file) => {
    const resizedBuffer = await resizeImage(file.buffer);
    return uploadToS3(resizedBuffer, file.mimetype, uploadedBy);
  });
  return Promise.all(uploadedPromises);
};

export const deleteFromS3 = async (key) => {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
  };
  try {
    const command = new DeleteObjectCommand(params);
    await client.send(command);
  } catch (error) {
    console.error("Error deleting from S3:", error);
    throw new Error("Image deletion from S3 failed");
  }
};
