const fs = require("fs");
const path = require("path");
const multer = require("multer");

const PROFILE_UPLOAD_DIR = path.join(__dirname, "..", "uploads", "profile");
const MAX_PROFILE_PHOTO_SIZE = 2 * 1024 * 1024; // 2 MB

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

fs.mkdirSync(PROFILE_UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(PROFILE_UPLOAD_DIR, { recursive: true });
    cb(null, PROFILE_UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : ".jpg";
    const userId = req.user?.id || "user";
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `profile-${userId}-${uniqueSuffix}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_PROFILE_PHOTO_SIZE,
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const mime = String(file.mimetype || "").toLowerCase();

    if (!ALLOWED_MIME_TYPES.has(mime) || !ALLOWED_EXTENSIONS.has(ext)) {
      const err = new Error("Format foto harus JPG, JPEG, PNG, atau WEBP.");
      err.statusCode = 400;
      return cb(err);
    }

    return cb(null, true);
  },
});

const uploadProfilePhoto = (req, res, next) => {
  upload.single("foto")(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          message: "Ukuran foto maksimal 2 MB.",
        });
      }

      return res.status(400).json({
        message: "Gagal mengunggah foto profil.",
      });
    }

    return res.status(err.statusCode || 400).json({
      message: err.message || "File foto tidak valid.",
    });
  });
};

module.exports = {
  PROFILE_UPLOAD_DIR,
  uploadProfilePhoto,
};
