import { useState } from 'react';

export default function SafeImage({
  src,
  alt = 'Arihant luxury gift',
  className = '',
  fallback = '/images/hero-main.jpg',
  ...props
}) {
  const [failed, setFailed] = useState(false);

  return (
    <img
      src={failed || !src ? fallback : src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
      {...props}
    />
  );
}
