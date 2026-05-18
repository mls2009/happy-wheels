'use client';

import { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <button
      onClick={scrollToTop}
      className={`btn_up fixed bottom-6 right-6 z-50 w-12 h-12 ${isVisible ? 'show' : ''}`}
      style={{ display: isVisible ? 'block' : 'none' }}
    >
      <span className="flex items-center justify-center">
        <ChevronUp className="w-6 h-6" />
      </span>
    </button>
  );
} 