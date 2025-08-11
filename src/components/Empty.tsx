import React, { ReactNode } from 'react';
import { DocEmptyShape } from './icons/DocShape';

export default function Empty({ children }: { children?: ReactNode }) {
  return (
    <div className="flex h-72 w-full flex-col items-center justify-center">
      <DocEmptyShape width={50} height={50} color="#ccc"></DocEmptyShape>
      <div className="mt-5 text-sm">{children || '这里是空的'}</div>
    </div>
  );
}
