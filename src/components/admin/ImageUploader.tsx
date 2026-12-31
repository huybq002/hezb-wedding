'use client';

import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { storagePathsFromPublicUrls } from '@/lib/storage';
import { getBrowserClient } from '@/lib/supabase/browser';
import { acceptedImageTypes, clipboardImages, imageUrlsToFiles, uploadOptimizedImage } from './use-inline-images';

type Bucket = 'wedding-media';

function isEditable(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
}

export function ImageUploader({ bucket, label = 'Image', value = '', persistedValue = '', onUploaded, onBusyChange, cleanupUnsaved = true, pasteAnywhere = true, allowRemove = true, preserveOriginal = false }: { bucket: Bucket; label?: string; value?: string; persistedValue?: string; onUploaded: (url: string) => void; onBusyChange?: (busy: boolean) => void; cleanupUnsaved?: boolean; pasteAnywhere?: boolean; allowRemove?: boolean; preserveOriginal?: boolean }) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const valueRef = useRef(value);
  valueRef.current = value;
  const upload = useRef<(file: File) => Promise<void>>(async () => undefined);

  upload.current = async (file: File) => {
    if (busy) return;
    setError('');
    setBusy(true); onBusyChange?.(true);
    try {
      const previous = valueRef.current;
      const url = await uploadOptimizedImage(bucket, file, '', preserveOriginal);
      onUploaded(url);
      const client = getBrowserClient();
      if (client && cleanupUnsaved && previous && previous !== persistedValue) {
        const previousPaths = storagePathsFromPublicUrls([previous], bucket);
        if (previousPaths.length) {
          const cleanup = await client.storage.from(bucket).remove(previousPaths);
          if (cleanup.error) setError('Đã tải ảnh mới nhưng chưa xoá được ảnh cũ.');
        }
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Không tải được ảnh này.');
    } finally { setBusy(false); onBusyChange?.(false); }
  };

  function pasteSources(event: ClipboardEvent | React.ClipboardEvent): Promise<void> | void {
    if (busy) return;
    const sources = clipboardImages(event.clipboardData);
    if (!sources.files.length && !sources.urls.length) return;
    event.preventDefault();
    return (async () => {
      try {
        const [file] = sources.files.length ? sources.files : await imageUrlsToFiles(sources.urls.slice(0, 1));
        if (file) await upload.current(file);
      } catch (pasteError) { setError(pasteError instanceof Error ? pasteError.message : 'Không đọc được ảnh vừa dán.'); }
    })();
  }

  // Paste anywhere on the page (outside text fields) to set this image.
  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      if (isEditable(event.target)) return;
      void pasteSources(event);
    }
    if (!pasteAnywhere) return;
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [pasteAnywhere]);

  async function remove() {
    if (!value || busy) return;
    const client = getBrowserClient();
    setBusy(true); onBusyChange?.(true); setError('');
    try {
      if (client && cleanupUnsaved && value !== persistedValue) { const paths = storagePathsFromPublicUrls([value], bucket); if (paths.length) { const result = await client.storage.from(bucket).remove(paths); if (result.error) throw new Error(result.error.message); } }
      onUploaded('');
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : 'Không xoá được ảnh.');
    } finally { setBusy(false); onBusyChange?.(false); }
  }

  function pick(files: FileList | null | undefined) {
    const file = Array.from(files ?? []).find((item) => item.type.startsWith('image/'));
    if (file && !busy) void upload.current(file); else if (files?.length) setError('Chỉ nhận JPEG, PNG, WebP hoặc AVIF.');
  }

  return <div className="image-uploader">
    {value ? <div className="image-uploader-preview" style={{ backgroundImage: `url(${value})` }} aria-label="Current uploaded image" role="img" /> : null}
    <div className="image-uploader-actions"><label htmlFor={inputId}>{label}</label>{value && allowRemove ? <button className="icon-button" type="button" disabled={busy} onClick={() => { void remove(); }} aria-label="Remove image" title="Remove image"><Trash2 size={15} /></button> : null}</div>
    <div
      className={`image-dropzone${dragging ? ' is-dragging' : ''}${busy ? ' is-busy' : ''}`}
      role="button"
      tabIndex={0}
      aria-disabled={busy}
      onClick={() => { if (!busy) inputRef.current?.click(); }}
      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!busy) inputRef.current?.click(); } }}
      onPaste={(event) => { event.stopPropagation(); void pasteSources(event); }}
      onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => { event.preventDefault(); setDragging(false); pick(event.dataTransfer.files); }}
    >
      <ImagePlus size={20} aria-hidden="true" />
      <span>{busy ? 'Đang tối ưu và tải lên…' : 'Bấm để chọn, kéo thả ảnh vào đây hoặc dán bằng Ctrl+V'}</span>
    </div>
    <input id={inputId} ref={inputRef} type="file" accept={acceptedImageTypes.join(',')} hidden disabled={busy} onChange={(event) => { pick(event.target.files); event.currentTarget.value = ''; }} />
    {error ? <p className="field-error" role="alert">{error}</p> : null}
    <small>{preserveOriginal ? 'PNG hoặc ảnh QR gốc, tối đa 5 MB; giữ nguyên chất lượng để quét mã.' : 'JPEG, PNG, WebP hoặc AVIF, tối đa 20 MB; ảnh được nén còn dưới 5 MB.'}</small>
  </div>;
}
