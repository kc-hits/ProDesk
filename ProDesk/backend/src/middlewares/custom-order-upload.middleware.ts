
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { STORAGE_PATHS } from "../config/storage.js";

fs.mkdirSync(STORAGE_PATHS.customOrders, {
  recursive: true,
});

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, STORAGE_PATHS.customOrders);
  },

  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    callback(null, `${crypto.randomUUID()}${extension}`);
  },
});

const allowedMimeTypes = new Set([
  "audio/mpeg",
  "audio/wav",
  "audio/mp4",
  "audio/x-wav",
  "audio/flac",
  "audio/ogg",
]);

export const customOrderUpload = multer({
  storage,

  limits: {
    fileSize: 100 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return callback(
        new Error("Only supported audio files are allowed."),
      );
    }

    callback(null, true);
  },
});
