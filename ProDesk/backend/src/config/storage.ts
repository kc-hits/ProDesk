
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentFilePath = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFilePath);

export const STORAGE_ROOT = path.resolve(
  currentDirectory,
  "../../storage"
);

export const STORAGE_PATHS = {
  originalBeats: path.join(STORAGE_ROOT, "beats", "original"),
  beatPreviews: path.join(STORAGE_ROOT, "beats", "previews"),
  beatCovers: path.join(STORAGE_ROOT, "beats", "covers"),
  customOrders: path.join(STORAGE_ROOT, "custom-orders"),
};

// تبدیل کلید ذخیره‌سازی به مسیر امن
export const resolveStoragePath = (storageKey: string): string => {
  const resolvedPath = path.resolve(STORAGE_ROOT, storageKey);
  const relativePath = path.relative(STORAGE_ROOT, resolvedPath);

  if (
    relativePath.startsWith("..") ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error("Invalid storage key.");
  }

  return resolvedPath;
};
