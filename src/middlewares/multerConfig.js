import multer from 'multer';
import path from 'path';

// Set storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads/vehicles/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext).replace(/\s+/g, '-');
    cb(null, `images-${uniqueSuffix}-${baseName}${ext}`);
  },
});

// File filter (optional)
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG and JPG images are allowed'), false);
  }
};

// Export multer middleware for images upload (max 10 files)
const vehicleUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max per file
}).array('images', 10); // Field name must be "images"

const variantUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
}).array('images', 10);

export{vehicleUpload,variantUpload}
