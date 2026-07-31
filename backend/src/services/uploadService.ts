import cloudinary from "../config/cloudinary";

/** Streams a file buffer to Cloudinary. Local storage is never used. */
export const uploadToCloudinary = (
  buffer: Buffer,
  folder: string,
  resourceType: "image" | "raw" = "image"
): Promise<{ url: string; publicId: string }> =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `ecommerce/${folder}`, resource_type: resourceType },
      (err, result) => {
        if (err || !result) return reject(err);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });

export const deleteFromCloudinary = async (publicId: string) => {
  try { await cloudinary.uploader.destroy(publicId); } catch { /* non-fatal */ }
};
