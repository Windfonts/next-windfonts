'use client';

import { Chip, Code } from '@mantine/core';
import { useState } from 'react';
import { Copy } from '@/components/icons/Copy';

export default function CodeChip({ content }: { content: string }) {
  const [copied, setCopied] = useState(false);
  const handleClick = () => {
    if (typeof window === 'undefined' || !navigator.clipboard) {
      // Clipboard API not supported or running on server - fallback handled silently
      return;
    }
    setCopied(true);
    navigator.clipboard.writeText(content);
    setTimeout(() => {
      setCopied(false);
    }, 1000);
  };
  return (
    <div className="relative overflow-auto">
      <Chip
        checked={copied}
        onClick={handleClick}
        radius="sm"
        size="sm"
        className="absolute right-0 top-0"
      >
        <Copy />
      </Chip>
      <Code block>{content}</Code>
    </div>
  );
}
