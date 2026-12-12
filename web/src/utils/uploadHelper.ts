import { api } from '../services/api';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImageFile(file: File): Promise<string> {
  const base64 = await fileToBase64(file);
  const res = await api.uploadImage({
    base64,
    mimeType: file.type || 'image/jpeg',
  });
  return res.url;
}
