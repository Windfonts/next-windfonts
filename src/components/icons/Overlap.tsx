import React from 'react';
import type { SVGProps } from 'react';

export function Overlap(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 72 72" {...props}>
      <defs>
        <path id="openmojiOverlappingWhiteAndBlackSquares0" d="M60 12H28v32h32z"></path>
      </defs>
      <use href="#openmojiOverlappingWhiteAndBlackSquares0"></use>
      <path fill="#fff" stroke="#fff" strokeWidth={2} d="M44 28H12v32h32z"></path>
      <path fill={props.fill} d="M60 12H28v32h32z"></path>
      <g fill="none" stroke="#000" strokeLinejoin="round" strokeWidth={2}>
        <path strokeLinecap="round" d="M24.5 28H12v32h32V48"></path>
        <use href="#openmojiOverlappingWhiteAndBlackSquares0"></use>
      </g>
    </svg>
  );
}
