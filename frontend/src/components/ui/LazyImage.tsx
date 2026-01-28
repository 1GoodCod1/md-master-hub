import React, { useState, useEffect, useRef, ImgHTMLAttributes } from 'react';
import { Box, Skeleton } from '@mui/material';

interface LazyImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'loading'> {
  src: string;
  alt: string;
  placeholder?: React.ReactNode;
  fallback?: string;
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  aspectRatio?: string;
  skeletonHeight?: number | string;
  skeletonWidth?: number | string;
  onLoad?: () => void;
  onError?: () => void;
}

export function LazyImage({
  src,
  alt,
  placeholder,
  fallback,
  objectFit = 'cover',
  aspectRatio,
  skeletonHeight,
  skeletonWidth,
  onLoad,
  onError,
  style,
  ...props
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
  }, [src]);

  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '50px',
        threshold: 0.01,
      }
    );

    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  // Определяем placeholder
  const renderPlaceholder = () => {
    if (placeholder) return placeholder;

    return (
      <Skeleton
        variant="rectangular"
        width={skeletonWidth || '100%'}
        height={skeletonHeight || '100%'}
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
        }}
      />
    );
  };

  const imageSrc = hasError && fallback ? fallback : src;

  return (
    <Box
      ref={containerRef}
      sx={{
        position: 'relative',
        width: '100%',
        overflow: 'hidden',
        aspectRatio: aspectRatio,
        ...style,
      }}
    >
      {!isLoaded && renderPlaceholder()}

      {/* Actual Image */}
      {isInView && (
        <Box
          component="img"
          ref={imgRef}
          src={imageSrc}
          alt={alt}
          onLoad={handleLoad}
          onError={handleError}
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit,
            opacity: isLoaded ? 1 : 0,
            transition: 'opacity 0.3s ease-in-out',
            cursor: props.onClick ? 'pointer' : 'default',
          }}
          {...(props.onClick && { onClick: props.onClick })}
          {...Object.fromEntries(Object.entries(props).filter(([key]) => !['style', 'onClick', 'objectFit', 'aspectRatio', 'skeletonHeight', 'skeletonWidth', 'placeholder', 'fallback'].includes(key)))}
        />
      )}
    </Box>
  );
}
