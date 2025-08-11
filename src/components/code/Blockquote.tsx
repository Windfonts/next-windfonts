import type { BoxProps } from '@mantine/core';
import { Box } from '@mantine/core';

export const Blockquote = ({ ...others }: BoxProps) => <Box component="blockquote" {...others} />;
