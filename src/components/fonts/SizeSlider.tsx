'use client';

import { Slider, SliderProps } from '@mantine/core';

export default function SizeSlider({
  size,
  setFontSize,
  sliderProps,
}: {
  size: number;
  setFontSize: (val: number) => void;
  sliderProps?: SliderProps;
}) {
  return (
    <div className="flex w-full items-center gap-3 text-sm">
      <span>大小</span>
      <Slider
        min={12}
        max={108}
        thumbSize={12}
        thumbChildren={<div className="h-full w-full bg-black"></div>}
        className="flex-1"
        size="xs"
        color="#000"
        value={size}
        onChange={(val) => setFontSize(val)}
        {...sliderProps}
      />
      <span>{size}</span>
    </div>
  );
}
