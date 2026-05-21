export const CROP_FRAME_SIZE = 176;
export const CROPPED_IMAGE_SIZE = 512;

export const getBaseCropSize = (image: HTMLImageElement) => {
  const aspect = image.naturalWidth / image.naturalHeight;

  return aspect >= 1
    ? { width: CROP_FRAME_SIZE * aspect, height: CROP_FRAME_SIZE }
    : { width: CROP_FRAME_SIZE, height: CROP_FRAME_SIZE / aspect };
};

export const createCroppedImageFile = async (
  image: HTMLImageElement,
  offset: { x: number; y: number },
  zoom: number,
): Promise<File> => {
  const canvas = document.createElement('canvas');
  canvas.width = CROPPED_IMAGE_SIZE;
  canvas.height = CROPPED_IMAGE_SIZE;
  const context = canvas.getContext('2d');

  if (!context) throw new Error('Unable to crop image.');

  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, CROPPED_IMAGE_SIZE, CROPPED_IMAGE_SIZE);

  const base = getBaseCropSize(image);
  const scale = CROPPED_IMAGE_SIZE / CROP_FRAME_SIZE;
  const drawWidth = base.width * zoom * scale;
  const drawHeight = base.height * zoom * scale;
  const drawX = CROPPED_IMAGE_SIZE / 2 - drawWidth / 2 + offset.x * scale;
  const drawY = CROPPED_IMAGE_SIZE / 2 - drawHeight / 2 + offset.y * scale;

  context.drawImage(image, drawX, drawY, drawWidth, drawHeight);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.92);
  });

  if (!blob) throw new Error('Unable to prepare image.');

  return new File([blob], `crop_${Date.now()}.jpg`, { type: 'image/jpeg' });
};
