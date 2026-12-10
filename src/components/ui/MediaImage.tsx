'use client';
import Image, { type ImageProps } from 'next/image';

type MediaImageProps = Omit<ImageProps, 'src' | 'loader' | 'unoptimized'> & { src: string | undefined };

/** Optimize only public application images. Private AI previews and arbitrary external
 * URLs stay in the browser rather than being fetched/cached by the server optimizer. */
export function MediaImage({ src, alt, ...props }: MediaImageProps) {
  const local = Boolean(src?.startsWith('/') && !src.startsWith('//'));
  const browserSource = Boolean(src && /^(https?:\/\/|blob:|data:image\/(?:png|jpeg|gif|webp);)/i.test(src));
  if (!src || (!local && !browserSource))
    return <span role="img" aria-label={alt || 'Ảnh không khả dụng'} className={props.className}>{alt}</span>;
  const publicImage = local && (src.startsWith('/api/v1/images/') || src.startsWith('/images/'));
  return <Image {...props} src={src} alt={alt} unoptimized={!publicImage} />;
}
