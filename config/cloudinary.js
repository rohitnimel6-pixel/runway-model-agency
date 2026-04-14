import cloudinaryPkg from 'cloudinary'
import { CloudinaryStorage } from 'multer-storage-cloudinary'
import multer from 'multer'

const cloudinary = cloudinaryPkg.v2

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Storage for model images
const modelStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'models',
    allowed_formats: ['jpg', 'jpeg', 'png', 'avif', 'webp'],
    transformation: [{ width: 500, height: 600, crop: 'limit' }]
  }
});

// Storage for submission images
const submissionStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'submissions',
    allowed_formats: ['jpg', 'jpeg', 'png', 'avif', 'webp'],
    transformation: [{ width: 400, height: 500, crop: 'limit' }]
  }
});

const uploadModel = multer({ storage: modelStorage, limits: { fileSize: 10 * 1024 * 1024 } });
const uploadSubmission = multer({ storage: submissionStorage, limits: { fileSize: 10 * 1024 * 1024 } });

export { cloudinary, uploadModel, uploadSubmission };