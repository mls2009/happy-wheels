'use client';

import { useState } from 'react';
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
  const locale = useLocale();
  const router = useRouter();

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