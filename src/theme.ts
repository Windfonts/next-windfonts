import { createTheme, MantineColorsTuple } from '@mantine/core';

const wfColors: MantineColorsTuple = [
  '#f4f4f5',
  '#e6e6e6',
  '#cacaca',
  '#aeaeae',
  '#959597',
  '#868689',
  '#7e7e83',
  '#6c6c71',
  '#5f5f67',
  '#52525c',
];
const red: MantineColorsTuple = [
  '#fceded',
  '#f3d7d7',
  '#ecabab',
  '#e57d7b',
  '#df5653',
  '#dc3f3a',
  '#941515',
  '#c32620',
  '#ad201c',
  '#981616',
];

export const theme = createTheme({
  /* Put your mantine theme override here */
  colors: {
    wfColors,
    red,
  },
  primaryColor: 'wfColors',
});
