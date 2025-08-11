import { useState } from 'react';

const defaultSize = 50;
export function useFontSetting(fw?:string) {
  const [txt, setTxt] = useState('');
  const [fontSize, setFontSize] = useState(defaultSize);
  const [fontWeight, setFontWeight] = useState(fw);
  const [backgroundColor, setBackgroundColor] = useState('');
  const [color, setColor] = useState('');
  return {
    txt,
    fontSize,
    fontWeight,
    setFontWeight,
    setBackgroundColor,
    backgroundColor,
    setSize: setFontSize,
    setTxt,
    color,
    setColor,
  };
}
