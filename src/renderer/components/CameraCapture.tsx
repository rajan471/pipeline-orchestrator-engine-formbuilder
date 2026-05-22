import { useEffect, useRef, useState } from 'react';
import type { RendererProps } from '../ComponentRegistry.js';

export function CameraCaptureC({ name, label, onChange, error }: RendererProps): JSX.Element {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fallbackToUpload, setFallbackToUpload] = useState(false);

  useEffect(() => () => stream?.getTracks().forEach(t => t.stop()), [stream]);

  const start = async (): Promise<void> => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch {
      setFallbackToUpload(true);
    }
  };

  const capture = (): void => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d')!.drawImage(videoRef.current, 0, 0);
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      setPreview(url);
      onChange({ blob, kind: 'cameraCapture' });
      stream?.getTracks().forEach(t => t.stop());
      setStream(null);
    }, 'image/jpeg', 0.92);
  };

  return (
    <div className="fb-mb-3">
      <label className="fb-block fb-text-sm fb-font-medium fb-mb-1">{label}</label>
      {preview ? (
        <div>
          <img src={preview} alt="captured" className="fb-w-48 fb-rounded fb-mb-2" />
          <button type="button" onClick={() => { setPreview(null); setStream(null); }} className="fb-px-3 fb-py-1 fb-rounded fb-bg-gray-200 fb-text-gray-700 fb-text-sm">Retake</button>
        </div>
      ) : stream ? (
        <div>
          <video ref={videoRef} autoPlay playsInline className="fb-w-48 fb-rounded fb-mb-2" />
          <button type="button" onClick={capture} className="fb-px-3 fb-py-1 fb-rounded fb-bg-black fb-text-white fb-text-sm">Capture</button>
        </div>
      ) : fallbackToUpload ? (
        <input
          name={name}
          type="file"
          accept="image/*"
          capture="user"
          onChange={e => { const f = e.target.files?.[0]; if (f) onChange({ blob: f, kind: 'fallback' }); }}
          className="fb-text-sm"
        />
      ) : (
        <button type="button" onClick={start} className="fb-px-3 fb-py-1 fb-rounded fb-bg-black fb-text-white fb-text-sm">Open camera</button>
      )}
      {error && <span className="fb-text-xs fb-text-red-600 fb-mt-1 fb-block">{error}</span>}
    </div>
  );
}
