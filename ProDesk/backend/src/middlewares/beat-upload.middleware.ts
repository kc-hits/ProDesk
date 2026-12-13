
import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { STORAGE_PATHS } from "../config/storage.js";

const allowedAudioExtensions = [
  ".mp3",
  ".wav",
  ".flac",
  ".m4a",
  ".ogg",
];

const allowedMimeTypes = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/flac",
  "audio/x-flac",
  "audio/mp4",
  "audio/ogg",
  "application/ogg",
];

const upload = multer({
  storage: multer.diskStorage({
    destination: async (_req, file, callback) => {
      const directories: Record<string, string> = {
        previewAudio: STORAGE_PATHS.beatPreviews,
        originalAudio: STORAGE_PATHS.originalBeats,
      };

      const directory = directories[file.fieldname];

      if (!directory) {
        callback(new Error("Invalid audio field."), "");
        return;
      }

      try {
        await mkdir(directory, { recursive: true });
        callback(null, directory);
      } catch (error) {
        callback(error as Error, "");
      }
    },

    filename: (_req, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();

      callback(null, `${randomUUID()}${extension}`);
    },
  }),

  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
      !allowedAudioExtensions.includes(extension) ||
      !allowedMimeTypes.includes(file.mimetype)
    ) {
      callback(new Error("Unsupported audio file format."));
      return;
    }

    callback(null, true);
  },

  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 2,
  },
});

export const uploadBeatAudio = upload.fields([
  { name: "previewAudio", maxCount: 1 },
  { name: "originalAudio", maxCount: 1 },
]);
