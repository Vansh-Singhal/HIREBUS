import { FILE_BYTES, VIDEO_SECONDS } from './limits.js';

const MB = 1024 * 1024;
const MAX_EDGE = 1920;
const IMAGE_TYPES = ['image/webp', 'image/jpeg'];

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';
export const VIDEO_ACCEPT = 'video/mp4,video/webm';
export const PDF_ACCEPT = 'application/pdf';

// Rounded up, so a file just over the limit never looks equal to it.
const inMB = (bytes) => `${Math.ceil((bytes / MB) * 10) / 10} MB`;

const toBlob = (canvas, type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.82));

// Shrinks a photo before upload. Drawing it again also drops hidden details such as
// the place it was taken.
export const compressImage = async (file) => {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('This browser can’t read that image. Choose a JPEG, PNG or WebP.');
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const type of IMAGE_TYPES) {
    if (type === 'image/jpeg') {
      // JPEG has no transparency, and would turn it black.
      context.globalCompositeOperation = 'destination-over';
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    const blob = await toBlob(canvas, type);
    // A browser that can't write WebP answers with a PNG.
    if (blob?.type !== type) continue;
    if (blob.size > FILE_BYTES.image) break;
    const name = file.name.replace(/\.\w+$/, '') || 'photo';
    return new File([blob], `${name}.${type.split('/')[1]}`, { type });
  }
  throw new Error(`That image is too large. The limit is ${inMB(FILE_BYTES.image)}.`);
};

const videoSeconds = (file) => new Promise((resolve) => {
  const video = document.createElement('video');
  const url = URL.createObjectURL(file);
  const finish = (seconds) => {
    URL.revokeObjectURL(url);
    resolve(seconds);
  };
  video.preload = 'metadata';
  video.onloadedmetadata = () => finish(video.duration);
  video.onerror = () => finish(null);
  video.src = url;
});

// Checks a file here first, so nobody waits for an upload that will be refused.
// Resolves with the file to send.
export const prepareFile = async (file, kinds) => {
  const kind = file.type === 'application/pdf' ? 'pdf' : file.type.split('/')[0];
  if (!kinds.includes(kind)) {
    const names = { image: 'a JPEG, PNG or WebP image', video: 'an MP4 or WebM video', pdf: 'a PDF' };
    throw new Error(`Choose ${kinds.map((name) => names[name]).join(' or ')}.`);
  }
  if (kind === 'image') return compressImage(file);

  if (file.size > FILE_BYTES[kind]) {
    throw new Error(`That file is ${inMB(file.size)}. The limit is ${inMB(FILE_BYTES[kind])}.`);
  }
  if (kind === 'video') {
    // Recordings can lack a length. The server checks again.
    const seconds = await videoSeconds(file);
    if (Number.isFinite(seconds) && seconds > VIDEO_SECONDS + 0.5) {
      throw new Error(`That video is ${Math.round(seconds)} seconds long. The limit is ${VIDEO_SECONDS}.`);
    }
  }
  return file;
};
