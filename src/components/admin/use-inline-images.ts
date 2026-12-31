'use client';

import { useCallback, useRef } from 'react';
import { maxImageSourceBytes, maxImageStoredBytes, optimizeImage } from '@/lib/image-optimization';
import { storagePathsFromPublicUrls, type MediaBucket } from '@/lib/storage';
import { getBrowserClient } from '@/lib/supabase/browser';

export const acceptedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

const folders: Record<MediaBucket, string> = { 'wedding-media': 'media' };

/** Optimizes an image and uploads it to a public bucket; returns the public URL. */
export async function uploadOptimizedImage(bucket: MediaBucket, file: File, prefix = '', preserveOriginal = false): Promise<string> {
  if (!acceptedImageTypes.includes(file.type)) throw new Error('Use JPEG, PNG, WebP or AVIF.');
  if (file.size > maxImageSourceBytes) throw new Error('Images must be 20 MB or smaller before optimization.');
  const optimized = preserveOriginal ? file : await optimizeImage(file);
  if (optimized.size > maxImageStoredBytes) throw new Error('This image is still larger than 5 MB after optimization.');
  const client = getBrowserClient();
  if (!client) return URL.createObjectURL(optimized);
  const path = `${folders[bucket]}/${prefix}${crypto.randomUUID()}-${optimized.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
  const result = await client.storage.from(bucket).upload(path, optimized, { contentType: optimized.type, upsert: false });
  if (result.error) throw new Error(result.error.message.includes('Bucket not found') ? 'Storage bucket is missing. Apply the Supabase migrations before uploading media.' : result.error.message);
  return client.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

/** Tracks images inserted into Markdown so ones deleted from the text are removed from Storage. */
export function useInlineImages(bucket: MediaBucket) {
  const urlsRef = useRef<string[]>([]);
  const upload = useCallback(async (file: File) => {
    const url = await uploadOptimizedImage(bucket, file, 'inline-');
    urlsRef.current = [...urlsRef.current, url];
    return url;
  }, [bucket]);
  const cleanup = useCallback((previousValue: string, nextValue: string) => {
    const removed = urlsRef.current.filter((url) => previousValue.includes(url) && !nextValue.includes(url));
    if (!removed.length) return;
    const client = getBrowserClient();
    const paths = storagePathsFromPublicUrls(removed, bucket);
    if (client && paths.length) void client.storage.from(bucket).remove(paths);
    urlsRef.current = urlsRef.current.filter((url) => !removed.includes(url));
  }, [bucket]);
  return { upload, cleanup };
}

export type ClipboardImages = { files: File[]; urls: string[] };

/** Reads images from a paste/drop: real image files first, else <img src> from copied web content. */
export function clipboardImages(data: DataTransfer | null): ClipboardImages {
  const files = Array.from(data?.files ?? []).filter((file) => file.type.startsWith('image/'));
  if (files.length || !data) return { files, urls: [] };
  const html = data.getData('text/html');
  if (!html || data.getData('text/plain').trim()) return { files: [], urls: [] };
  const urls = Array.from(new DOMParser().parseFromString(html, 'text/html').querySelectorAll('img'))
    .map((image) => image.getAttribute('src') ?? '')
    .filter((src) => /^(https?:|data:image\/)/i.test(src));
  return { files: [], urls: Array.from(new Set(urls)) };
}

/** Downloads copied web images in the browser; sites that block cross-origin reads raise a clear error. */
export async function imageUrlsToFiles(urls: string[]): Promise<File[]> {
  const files: File[] = [];
  for (const url of urls) {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      if (!response.ok || !blob.type.startsWith('image/')) throw new Error('not an image');
      const name = (url.startsWith('data:') ? '' : decodeURIComponent(new URL(url).pathname.split('/').pop() ?? '')) || `pasted.${blob.type.split('/')[1] ?? 'png'}`;
      files.push(new File([blob], name, { type: blob.type }));
    } catch {
      throw new Error('That website blocks copying its image directly. Right-click the image, choose "Copy image" (or save it) and paste again.');
    }
  }
  return files;
}
