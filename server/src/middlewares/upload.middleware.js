

// ================================================================================
// ================================================================================
const multer         = require('multer');
const sharp          = require('sharp');
const path           = require('path');
const fs             = require('fs');
const crypto         = require('crypto');
const ApiError       = require('../utils/ApiError');

const UPLOADS_ROOT   = path.join(__dirname, '..', '..', 'uploads');
// ================================================================================


// ================================================================================
// multer instance (memory storage)
// --------------------------------------------------------------------------------
// Why memoryStorage?
//  Sharp needs the buffer to process the image before saving.
//  Files are kept in memory (max 5MB each), then written by processImage(s).
// ================================================================================
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new ApiError(400, 'Format d\'image non supporté. Utilisez JPEG, PNG ou WebP.'));
    }
    cb(null, true);
  },
});
// ================================================================================

// ================================================================================
// uploadSingle: middleware for a single image field (dynamic field name)
// --------------------------------------------------------------------------------
// Usage:
//   router.post('/', uploadSingle('image'), ...)
// ================================================================================
const uploadSingle = (field = 'image') => upload.single(field);
// ================================================================================


// ================================================================================
// uploadMultiple: middleware for multiple images (dynamic field + max count)
// --------------------------------------------------------------------------------
// Usage:
//   router.post('/', uploadMultiple('images', 10), ...)
// ================================================================================
const uploadMultiple = (field = 'images', maxCount = 10) => upload.array(field, maxCount);
// ================================================================================


// ================================================================================
// processImage: resize, convert to WebP, and save one image to disk
// --------------------------------------------------------------------------------
// Why?
//  Reduces file size (WebP is smaller).
//  Limits dimensions (1200x1200).
//  Generates a unique filename.
//  rotate() applies the EXIF orientation (sharp strips it otherwise).
//  limitInputPixels protects against decompression bombs.
//  A corrupted/fake image becomes a 400 instead of a 500.
//  folder is reduced to its basename to prevent path traversal.
// Returns the public relative path (e.g. /uploads/services/abc.webp).
// ================================================================================
const processImage = async (file, folder = 'static') => {

    if (!file) return null;

    const safeFolder = path.basename(folder);
    const uploadDir = path.join(UPLOADS_ROOT, safeFolder);
    await fs.promises.mkdir(uploadDir, { recursive: true });

    const filename = `${crypto.randomUUID()}.webp`;
    const filepath = path.join(uploadDir, filename);

    try {
        await sharp(file.buffer, { limitInputPixels: 50_000_000 }).rotate().resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(filepath);
    } catch {
        throw new ApiError(400, 'Image invalide ou corrompue.');
    }
    return `/uploads/${safeFolder}/${filename}`;

};
// ================================================================================


// ================================================================================
// deleteImage: remove a single image file from disk
// --------------------------------------------------------------------------------
// Why?
//  Prevents orphan files when a record is updated or deleted.
//  Ignores missing files (safe to call multiple times).
//  Only deletes files inside /uploads (external URLs and traversal ignored).
// Note: async, remember to await it.
// ================================================================================
const deleteImage = async (imagePath) => {

    if (!imagePath || typeof imagePath !== 'string') return;
    if (!imagePath.startsWith('/uploads/')) return ;

    const filepath = path.resolve(UPLOADS_ROOT, imagePath.slice('/uploads/'.length)) ;
    if (!filepath.startsWith(UPLOADS_ROOT + path.sep)) return ;

    try {
        await fs.promises.unlink(filepath) ;
    } catch (err) {
        if (err.code !== 'ENOENT') throw err ;
    }
     
};
// ================================================================================
 

// ================================================================================
// deleteImages: remove multiple image files from disk
// --------------------------------------------------------------------------------
// Why?
//  Same as deleteImage but for an array of paths.
// ================================================================================
const deleteImages = async (imagePaths) => {
  if (!Array.isArray(imagePaths)) return;
  await Promise.all(imagePaths.map((p) => deleteImage(p)));
};
// ================================================================================
 
// ================================================================================
// processImages: resize, convert to WebP, and save multiple images to disk
// --------------------------------------------------------------------------------
// Why?
//  Same as processImage but for an array of files.
//  Returns an array of relative paths (skips null/undefined entries).
//  If one image fails, the ones already saved are deleted (no orphans).
// ================================================================================
const processImages = async (files, folder = 'products') => {
  if (!Array.isArray(files) || files.length === 0) return [];

  const results = await Promise.allSettled(files.map((file) => processImage(file, folder)));
  const saved = results.filter((r) => r.status === 'fulfilled' && r.value).map((r) => r.value);
  const failed = results.find((r) => r.status === 'rejected');

  if (failed) {
    await deleteImages(saved);
    throw failed.reason;
  }
  return saved;
};
// ================================================================================

// ================================================================================
// uploadFields: middleware for multiple named image fields
// --------------------------------------------------------------------------------
// Why?
//   - Settings has 3 branding images (logo, favicon, banner), each in its own field.
//   - Multer's .fields() accepts an array of { name, maxCount }.
// Usage:
//   uploadFields([{ name: 'logo', maxCount: 1 }, { name: 'favicon', maxCount: 1 }])
// ================================================================================
const uploadFields = (fields) => upload.fields(fields);

module.exports = { uploadSingle, uploadMultiple, processImage, processImages, deleteImage, deleteImages, uploadFields } ;