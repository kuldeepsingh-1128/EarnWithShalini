const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 15 * 1024 * 1024;

export async function assertValidImageFile(file) {
  if (!file) throw new Error('Image file is missing.');
  if (!IMAGE_TYPES.has(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are allowed.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image size must be 5 MB or less.');
  }

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isPng =
    header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47;
  const isWebp =
    String.fromCharCode(...header.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...header.slice(8, 12)) === 'WEBP';

  if (!isJpeg && !isPng && !isWebp) {
    throw new Error('Invalid image file signature. Upload a valid JPEG, PNG, or WebP file.');
  }
}

export async function assertValidPdfFile(file) {
  if (!file) throw new Error('PDF file is missing.');
  if (file.type !== 'application/pdf') {
    throw new Error('Only PDF files are allowed.');
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new Error('PDF file size must be 15 MB or less.');
  }

  const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  const magic = String.fromCharCode(...header);
  if (magic !== '%PDF-') {
    throw new Error('Invalid PDF signature. Please select a valid PDF document.');
  }
}
