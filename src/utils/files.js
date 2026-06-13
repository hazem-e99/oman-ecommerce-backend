const path = require("path");
const fs = require("fs");
const multer = require("multer");
const { id } = require("./ids");

const uploadsRoot = path.join(__dirname, "..", "..", "uploads");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function uploadFor(folder) {
  const target = path.join(uploadsRoot, folder);
  ensureDir(target);

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, target),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || "");
      cb(null, `${id(folder)}${ext}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (!file.mimetype.startsWith("image/")) {
        cb(new Error("Only image uploads are allowed"));
        return;
      }
      cb(null, true);
    },
  });
}

function fileUrl(folder, file) {
  if (!file) return "";
  return `/uploads/${folder}/${file.filename}`;
}

module.exports = { uploadFor, fileUrl, uploadsRoot };
