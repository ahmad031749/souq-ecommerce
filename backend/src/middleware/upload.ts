import multer from "multer";

// Memory storage only - files are streamed straight to Cloudinary (no local storage).
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/|^model\//.test(file.mimetype) || file.originalname.endsWith(".glb")) cb(null, true);
    else cb(new Error("Only image or 3D model files allowed"));
  }
});
