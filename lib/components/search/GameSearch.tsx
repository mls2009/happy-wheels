'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';

export default function GameSearch({ 
  placeholder = 'Search games...', 
  mobile = false 
}: { 
  placeholder?: string;
  mobile?: boolean;
}) {
  const [q, setQ] = useState('');
  const [items, setItems] = useState<Array<{ title: string; url: string; cover?: string }>>([]);
  const [loading, setLoading] = useState(false);
  const locale = useLocale();
  const router = useRouter();
  const timer = useRef<number | null>(null);

  const fetchSearch = (keyword: string) => {
    if (!keyword.trim()) { setItems([]); return; }
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(keyword)}&locale=${encodeURIComponent(locale as string)}`)
      .then((r) => r.json())
      .then((data) => setItems(data.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => fetchSearch(q), 200) as any;
    return () => { if (timer.current) window.clearTimeout(timer.current); };
  }, [q]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // 跳转到带 locale 的搜索页
    const loc = (locale as string) || 'en';
    router.push(`/${loc}/search?q=${encodeURIComponent(q)}`);
  };

  // 根据mobile属性决定显示类名
  const formClass = mobile 
    ? "flex items-center bg-navbar/60 border border-navbar-foreground/20 rounded-lg px-2 py-1 w-full"
    : "hidden md:flex items-center bg-navbar/60 border border-navbar-foreground/20 rounded-lg px-2 py-1 w-64";

  return (
    <div className="relative w-full">
      <form onSubmit={onSubmit} className={formClass}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className="bg-transparent outline-none text-navbar-foreground placeholder:text-navbar-foreground/50 w-full"
        />
      </form>
    </div>
  );
} 