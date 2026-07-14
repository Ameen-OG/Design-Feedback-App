const sharp = require('sharp');
const fs = require('fs').promises;

class ImageService {
  /**
   * Crop a specific area from an image
   */
  static async cropImageAtPoint(imagePath, x, y, size = 300) {
    try {
      // Get image metadata
      const metadata = await sharp(imagePath).metadata();
      const { width, height } = metadata;

      // Convert percentage to pixels
      const pixelX = (x / 100) * width;
      const pixelY = (y / 100) * height;

      // Calculate crop dimensions
      const halfSize = size / 2;
      let left = Math.max(0, Math.round(pixelX - halfSize));
      let top = Math.max(0, Math.round(pixelY - halfSize));
      
      // Ensure crop doesn't exceed image boundaries
      if (left + size > width) {
        left = Math.max(0, width - size);
      }
      if (top + size > height) {
        top = Math.max(0, height - size);
      }

      // Crop the image
      const croppedBuffer = await sharp(imagePath)
        .extract({
          left: left,
          top: top,
          width: Math.min(size, width - left),
          height: Math.min(size, height - top)
        })
        .jpeg({ quality: 80 })
        .toBuffer();

      return croppedBuffer;
    } catch (error) {
      console.error('Error cropping image:', error);
      throw new Error('Failed to crop image');
    }
  }

  /**
   * Delete an image file
   */
  static async deleteImage(imagePath) {
    try {
      await fs.unlink(imagePath);
    } catch (error) {
      console.error('Error deleting image:', error);
    }
  }
}

module.exports = ImageService;