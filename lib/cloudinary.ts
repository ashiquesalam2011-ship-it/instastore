const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!;

/**
 * Compresses an image file before uploading to save storage and bandwidth.
 */
async function compressImage(file: File): Promise<Blob | File> {
  // If it's not an image, don't try to compress
  if (!file.type.startsWith('image/')) return file;
  
  // Skip compression for GIFs as it breaks animation
  if (file.type === 'image/gif') return file;

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1200;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = (MAX_WIDTH / width) * height;
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob && blob.size < file.size) {
              resolve(blob);
            } else {
              resolve(file); // Return original if compression didn't help
            }
          },
          'image/jpeg',
          0.7
        );
      };
      img.onerror = () => resolve(file);
    };
    reader.onerror = () => resolve(file);
  });
}

export async function uploadToCloudinary(file: File, folder: string = 'instantstore'): Promise<string> {
  const optimizedFile = await compressImage(file);
  
  const formData = new FormData();
  formData.append('file', optimizedFile);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error('Upload failed');
  }

  const data = await response.json();
  
  // Return URL with auto-format and auto-quality transformations injected
  // This ensures minimum delivery bandwidth consumption
  return data.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
}

export function getCloudinaryUrl(publicId: string, transforms: string = ''): string {
  const baseTransforms = 'f_auto,q_auto';
  const combinedTransforms = transforms ? `${baseTransforms},${transforms}` : baseTransforms;
  
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${combinedTransforms}/${publicId}`;
}
