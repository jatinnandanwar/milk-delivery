const cloudinary = require('cloudinary').v2;
const multer = require('multer');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Multer with memory storage
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});

// Helper function to upload buffer to Cloudinary
const uploadToCloudinary = async (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'milk-delivery',
        resource_type: 'auto',
        ...options,
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      }
    );

    // Convert buffer to stream
    const stream = require('stream');
    const bufferStream = new stream.PassThrough();
    bufferStream.end(buffer);
    bufferStream.pipe(uploadStream);
  });
};

// Middleware to handle file uploads and upload to Cloudinary
const uploadMiddleware = (fieldName) => {
  return async (req, res, next) => {
    upload.single(fieldName)(req, res, async (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: 'File upload error',
          error: err.message,
        });
      }

      if (req.file) {
        try {
          const url = await uploadToCloudinary(req.file.buffer, {
            resource_type: req.file.mimetype.startsWith('video/') ? 'video' : 'image',
          });
          req.file.path = url; // Store Cloudinary URL in req.file.path
        } catch (error) {
          return res.status(500).json({
            success: false,
            message: 'Error uploading file to Cloudinary',
            error: error.message,
          });
        }
      }

      next();
    });
  };
};

module.exports = { cloudinary, upload, uploadToCloudinary, uploadMiddleware };

