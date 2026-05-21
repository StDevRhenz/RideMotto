import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import toast from 'react-hot-toast';
import { CROP_FRAME_SIZE, createCroppedImageFile, getBaseCropSize } from '@/utils/imageCrop';

export interface ImageCropDropzoneHandle {
  getProcessedFile: () => Promise<File | null>;
  clear: () => void;
}

interface ImageCropDropzoneProps {
  label?: string;
  hint?: string;
  initialPreviewUrl?: string;
  onChange: (payload: { file: File | null; previewUrl: string }) => void;
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  uploadArea: {
    border: '1.5px dashed #CBD5E1',
    borderRadius: '14px',
    backgroundColor: '#F8FAFC',
    padding: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  previewCircle: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    overflow: 'hidden',
    backgroundColor: '#DBEAFE',
    color: '#1E40AF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '16px',
    flexShrink: 0,
  },
  img: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  title: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#1E293B',
  },
  hint: {
    fontSize: '12px',
    color: '#94A3B8',
    marginTop: '2px',
  },
  cropPanel: {
    border: '1px solid #E5E7EB',
    borderRadius: '16px',
    padding: '14px',
    backgroundColor: '#FFFFFF',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  cropFrame: {
    width: `${CROP_FRAME_SIZE}px`,
    height: `${CROP_FRAME_SIZE}px`,
    borderRadius: '50%',
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#EEF2FF',
    boxShadow: 'inset 0 0 0 2px rgba(37, 99, 235, 0.22), 0 12px 26px rgba(15, 23, 42, 0.12)',
    touchAction: 'none',
    cursor: 'grab',
    flexShrink: 0,
  },
  cropImg: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    maxWidth: 'none',
    userSelect: 'none',
    pointerEvents: 'none',
  },
  zoomWrap: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  zoomLabel: {
    fontSize: '12px',
    fontWeight: 700,
    color: '#64748B',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    display: 'flex',
    gap: '8px',
  },
  actionButton: {
    flex: 1,
    padding: '8px 12px',
    borderRadius: '10px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#FFFFFF',
    color: '#334155',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
  },
};

const ImageCropDropzone = forwardRef<ImageCropDropzoneHandle, ImageCropDropzoneProps>(
  ({ label = 'Image', hint = 'Drag, crop, then save', initialPreviewUrl = '', onChange }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const cropImageRef = useRef<HTMLImageElement | null>(null);
    const dragStartRef = useRef<{ pointerId: number; x: number; y: number; offsetX: number; offsetY: number } | null>(null);

    const [dragActive, setDragActive] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState(() => initialPreviewUrl);
    const [cropSourceUrl, setCropSourceUrl] = useState<string | null>(null);
    const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
    const [cropZoom, setCropZoom] = useState(1);
    const [cropImageLoaded, setCropImageLoaded] = useState(false);
    const [cropBaseSize, setCropBaseSize] = useState<Pick<React.CSSProperties, 'width' | 'height'>>({});

    const isBlobPreview = previewUrl.startsWith('blob:');

    useEffect(() => {
      return () => {
        if (cropSourceUrl) URL.revokeObjectURL(cropSourceUrl);
        if (previewUrl.startsWith('blob:') && previewUrl !== cropSourceUrl) URL.revokeObjectURL(previewUrl);
      };
    }, [cropSourceUrl, previewUrl]);

    const reset = () => {
      if (cropSourceUrl) URL.revokeObjectURL(cropSourceUrl);
      if (previewUrl.startsWith('blob:') && previewUrl !== cropSourceUrl) URL.revokeObjectURL(previewUrl);
      setSelectedFile(null);
      setCropSourceUrl(null);
      setPreviewUrl('');
      setCropOffset({ x: 0, y: 0 });
      setCropZoom(1);
      setCropImageLoaded(false);
      setCropBaseSize({});
      if (inputRef.current) inputRef.current.value = '';
      onChange({ file: null, previewUrl: '' });
    };

    const setNewFile = (file?: File) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file.');
        return;
      }

      if (cropSourceUrl) URL.revokeObjectURL(cropSourceUrl);
      if (previewUrl.startsWith('blob:') && previewUrl !== cropSourceUrl) URL.revokeObjectURL(previewUrl);

      const nextUrl = URL.createObjectURL(file);
      setSelectedFile(file);
      setCropSourceUrl(nextUrl);
      setPreviewUrl(nextUrl);
      setCropOffset({ x: 0, y: 0 });
      setCropZoom(1);
      setCropImageLoaded(false);
      setCropBaseSize({});
      setDragActive(false);
      onChange({ file, previewUrl: nextUrl });
    };

    const applyCrop = async () => {
      const image = cropImageRef.current;
      if (!image) return;

      try {
        const cropped = await createCroppedImageFile(image, cropOffset, cropZoom);
        const croppedUrl = URL.createObjectURL(cropped);

        if (cropSourceUrl) URL.revokeObjectURL(cropSourceUrl);
        if (previewUrl.startsWith('blob:') && previewUrl !== cropSourceUrl) URL.revokeObjectURL(previewUrl);

        setSelectedFile(cropped);
        setCropSourceUrl(croppedUrl);
        setPreviewUrl(croppedUrl);
        setCropOffset({ x: 0, y: 0 });
        setCropZoom(1);
        setCropImageLoaded(false);
        onChange({ file: cropped, previewUrl: croppedUrl });
        toast.success('Image cropped.');
      } catch (error: unknown) {
        toast.error(error instanceof Error && error.message ? error.message : 'Unable to crop image.');
      }
    };

    useImperativeHandle(ref, () => ({
      getProcessedFile: async () => {
        if (!selectedFile) return null;
        if (!cropImageRef.current || !cropSourceUrl) return selectedFile;

        try {
          return await createCroppedImageFile(cropImageRef.current, cropOffset, cropZoom);
        } catch {
          return selectedFile;
        }
      },
      clear: reset,
    }));

    const cropImageStyle = useMemo(() => {
      return {
        ...styles.cropImg,
        ...cropBaseSize,
        transform: `translate(calc(-50% + ${cropOffset.x}px), calc(-50% + ${cropOffset.y}px)) scale(${cropZoom})`,
      };
    }, [cropBaseSize, cropOffset, cropZoom]);

    return (
      <div style={styles.wrapper}>
        <div
          style={{
            ...styles.uploadArea,
            borderColor: dragActive || previewUrl ? '#2563EB' : '#CBD5E1',
            backgroundColor: dragActive ? '#EFF6FF' : '#F8FAFC',
          }}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragActive(false);
            setNewFile(event.dataTransfer.files?.[0]);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(event) => setNewFile(event.target.files?.[0])}
          />

          <div style={styles.previewCircle}>
            {previewUrl ? <img src={previewUrl} alt="" style={styles.img} /> : 'IMG'}
          </div>

          <div>
            <div style={styles.title}>{label}</div>
            <div style={styles.hint}>{hint}</div>
          </div>
        </div>

        {cropSourceUrl && (
          <div style={styles.cropPanel}>
            <div
              style={styles.cropFrame}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                dragStartRef.current = {
                  pointerId: event.pointerId,
                  x: event.clientX,
                  y: event.clientY,
                  offsetX: cropOffset.x,
                  offsetY: cropOffset.y,
                };
              }}
              onPointerMove={(event) => {
                const start = dragStartRef.current;
                if (!start || start.pointerId !== event.pointerId) return;
                setCropOffset({
                  x: start.offsetX + event.clientX - start.x,
                  y: start.offsetY + event.clientY - start.y,
                });
              }}
              onPointerUp={(event) => {
                if (dragStartRef.current?.pointerId === event.pointerId) dragStartRef.current = null;
              }}
              onPointerCancel={(event) => {
                if (dragStartRef.current?.pointerId === event.pointerId) dragStartRef.current = null;
              }}
            >
              <img
                ref={cropImageRef}
                src={cropSourceUrl}
                alt=""
                draggable={false}
                onLoad={(event) => {
                  setCropBaseSize(getBaseCropSize(event.currentTarget));
                  setCropImageLoaded(true);
                }}
                style={cropImageStyle}
              />
            </div>

            <div style={styles.zoomWrap}>
              <label style={styles.zoomLabel}>Zoom</label>
              <input
                type="range"
                min={1}
                max={2.6}
                step={0.05}
                value={cropZoom}
                onChange={(event) => setCropZoom(Number(event.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            <div style={styles.actions}>
              <button type="button" style={styles.actionButton} onClick={applyCrop} disabled={!cropImageLoaded}>
                Use crop
              </button>
              <button
                type="button"
                style={{ ...styles.actionButton, color: '#B91C1C' }}
                onClick={reset}
              >
                Remove
              </button>
            </div>
          </div>
        )}

        {isBlobPreview && (
          <div style={{ fontSize: '11px', color: '#64748B', textAlign: 'center' }}>
            Final uploaded image will use the crop frame.
          </div>
        )}
      </div>
    );
  },
);

ImageCropDropzone.displayName = 'ImageCropDropzone';

export default ImageCropDropzone;
