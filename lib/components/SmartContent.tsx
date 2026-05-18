'use client';

import Link from 'next/link';
import { ReactNode } from 'react';

interface SmartContentProps {
  content: string;
  className?: string;
}

export default function SmartContent({ content, className = '' }: SmartContentProps) {
  // 解析 markdown 风格的链接 [文本](链接)
  const parseContent = (text: string): ReactNode => {
    // 匹配 [文本](链接) 格式
    const linkPattern = /\[([^\]]+)\]\(([^)]+)\)/g;
    const parts: ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = linkPattern.exec(text)) !== null) {
      // 添加链接前的文本
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }

      const linkText = match[1];
      const linkUrl = match[2];
      
      // 判断是内部链接还是外部链接
      if (linkUrl.startsWith('/')) {
        // 内部链接使用 Next.js Link
        parts.push(
          <Link 
            key={match.index}
            href={linkUrl}
            className="text-feature-title underline hover:opacity-80 transition-opacity"
          >
            {linkText}
          </Link>
        );
      } else {
        // 外部链接使用普通 a 标签
        parts.push(
          <a 
            key={match.index}
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-feature-title underline hover:opacity-80 transition-opacity"
          >
            {linkText}
          </a>
        );
      }

      lastIndex = match.index + match[0].length;
    }

    // 添加剩余的文本
    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  return (
    <div className={className}>
      {parseContent(content)}
    </div>
  );
}