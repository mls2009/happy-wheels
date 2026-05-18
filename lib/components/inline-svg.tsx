'use client';

import { useEffect, useState } from 'react';

type InlineSvgProps = {
  src: string;
  className?: string;
  title?: string;
};

export default function InlineSvg({ src, className, title }: InlineSvgProps) {
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch(src)
      .then((res) => (res.ok ? res.text() : Promise.reject(res.status)))
      .then((text) => {
        if (mounted) setSvg(text);
      })
      .catch(() => setSvg(null));
    return () => {
      mounted = false;
    };
  }, [src]);

  if (!svg) return null;

  return (
    <span
      className={className}
      aria-hidden
      title={title}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
} 