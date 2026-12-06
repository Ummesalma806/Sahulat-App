import { v2 as cloudinary } from 'cloudinary'

// File memory se seedha Cloudinary par bhejta hai. Config yahin hota hai
// taake .env pehle load ho chuki ho.
export const uploadBuffer = (buffer, folder = 'sahulat/providers') => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  })
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (err, result) => (err ? reject(err) : resolve(result))
    )
    stream.end(buffer)
  })
}
