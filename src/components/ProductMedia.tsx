import React, { useState } from 'react';
import { StudioFootwearRender } from './StudioFootwearRender.tsx';

interface ProductMediaProps {
  src: string;
  alt: string;
  accentHex?: string;
  className?: string;
}

export const ProductMedia: React.FC<ProductMediaProps> = ({
  src,
  alt,
  accentHex,
  className = 'w-full h-full object-cover',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || src.startsWith('svg://') || hasError) {
    return (
      <StudioFootwearRender
        variant={src?.startsWith('svg://') ? src : 'svg://slide-recovery'}
        title={alt}
        accentHex={accentHex}
        className={className}
      />
    );
  }

  const framingClass = src.includes('images__7__06252ba4.jpg') ? 'object-[50%_72%]' : '';

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className={`${className} ${framingClass}`.trim()}
    />
  );
};
