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

export function ImageUploader({ bucket, label = 'Image', value = '', persistedValue = '', onUploaded }: { bucket: Bucket; label?: string; value?: string; persistedValue?: string; onUploaded: (url: string) => void }) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const valueRef = useRef(value);
  valueRef.current = value;
  const upload = useRef<(file: File) => Promise<void>>(async () => undefined);

  upload.current = async (file: File) => {
    setError('');
    setBusy(true);
    try {
      const previous = valueRef.current;
      const url = await uploadOptimizedImage(bucket, file);
      onUploaded(url);
      const client = getBrowserClient();
      if (client && previous && previous !== persistedValue) {
        const previousPaths = storagePathsFromPublicUrls([previous], bucket);
        if (previousPaths.length) {
          const cleanup = await client.storage.from(bucket).remove(previousPaths);
          if (cleanup.error) setError('The new image was uploaded, but the previous image could not be removed.');
        }
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Unable to upload this image.');
    } finally { setBusy(false); }
  };

  function pasteSources(event: ClipboardEvent | React.ClipboardEvent): Promise<void> | void {
    const sources = clipboardImages(event.clipboardData);
    if (!sources.files.length && !sources.urls.length) return;
    event.preventDefault();
    return (async () => {
      try {
        const [file] = sources.files.length ? sources.files : await imageUrlsToFiles(sources.urls.slice(0, 1));
        if (file) await upload.current(file);
      } catch (pasteError) { setError(pasteError instanceof Error ? pasteError.message : 'Unable to read the pasted image.'); }
    })();
  }

  // Paste anywhere on the page (outside text fields) to set this image.
  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      if (isEditable(event.target)) return;
      void pasteSources(event);
    }
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, []);

  async function remove() {
    if (!value) return;
    const client = getBrowserClient();
    setBusy(true); setError('');
    try {
      if (client && value !== persistedValue) { const paths = storagePathsFromPublicUrls([value], bucket); if (paths.length) { const result = await client.storage.from(bucket).remove(paths); if (result.error) throw new Error(result.error.message); } }
      onUploaded('');
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : 'The image could not be removed.');
    } finally { setBusy(false); }
  }

  function pick(files: FileList | null | undefined) {
    const file = Array.from(files ?? []).find((item) => item.type.startsWith('image/'));
    if (file) void upload.current(file); else if (files?.length) setError('Use JPEG, PNG, WebP or AVIF.');
  }

  return <div className="image-uploader">
    {value ? <div className="image-uploader-preview" style={{ backgroundImage: `url(${value})` }} aria-label="Current uploaded image" role="img" /> : null}
    <div className="image-uploader-actions"><label htmlFor={inputId}>{label}</label>{value ? <button className="icon-button" type="button" onClick={() => { void remove(); }} aria-label="Remove image" title="Remove image"><Trash2 size={15} /></button> : null}</div>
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
      <span>{busy ? 'Optimizing and uploading...' : 'Click to choose, drag an image here, or paste with Ctrl+V'}</span>
    </div>
    <input id={inputId} ref={inputRef} type="file" accept={acceptedImageTypes.join(',')} hidden disabled={busy} onChange={(event) => { pick(event.target.files); event.currentTarget.value = ''; }} />
    {error ? <p className="field-error" role="alert">{error}</p> : null}
    <small>JPEG, PNG, WebP or AVIF, up to 20 MB before optimization; stored at 5 MB or less.</small>
  </div>;
}
