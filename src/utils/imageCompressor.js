import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { firebaseConfig } from '../api/firebase';

const appId = firebaseConfig.projectId;

/**
 * Resizes, compresses, and uploads a file to Firebase Storage.
 * @param {any} storage The Firebase storage instance.
 * @param {File} file The file object to compress and upload.
 * @param {string} userId The current user ID for storage path.
 * @param {string} recordId The unique ID of the Firestore document for storage path.
 * @param {string} type The type of image (e.g., 'pre-ops', 'post-ops', 'follow-up').
 * @returns {Promise<string>} The public download URL of the uploaded image.
 */
export const compressImageAndUpload = (storage, file, userId, recordId, type) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);

  reader.onload = (event) => {
    const img = new Image();
    img.src = event.target.result;

    img.onload = async () => {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 1200; // Max width for web optimization
      const scaleFactor = Math.min(1, MAX_WIDTH / img.width);

      canvas.width = img.width * scaleFactor;
      canvas.height = img.height * scaleFactor;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Convert canvas to a compressed Blob (JPEG quality 0.8)
      canvas.toBlob(async (blob) => {
        if (!blob) {
          return reject(new Error("Image compression failed."));
        }

        try {
          // Define storage path: artifacts/{appId}/users/{userId}/images/{recordId}/{type}/{fileName}
          const uniqueFileName = `${Date.now()}_${file.name}`;
          const path = `artifacts/${appId}/users/${userId}/images/${recordId}/${type}/${uniqueFileName}`;
          const imageRef = storageRef(storage, path);

          // Upload the compressed blob
          await uploadBytes(imageRef, blob);

          // Get the public URL
          const downloadURL = await getDownloadURL(imageRef);
          resolve(downloadURL);
        } catch (uploadError) {
          reject(uploadError);
        }
      }, 'image/jpeg', 0.8); // 0.8 is a good balance between quality and size
    };
    img.onerror = (error) => reject(new Error("Error loading image for compression."));
  };
  reader.onerror = (error) => reject(error);
});