import { Button, ColorPicker, Popover } from '@mantine/core';
import { ReactElement, useState } from 'react';

export default function ColorPickerModal({
  children,
  value,
  onChange,
}: {
  children: ReactElement;
  value: string;
  onChange: (clr: string) => void;
}) {
  const [opened, setOpened] = useState(false);

  return (
    <Popover position="bottom" withArrow shadow="md" opened={opened} onChange={setOpened}>
      <Popover.Target>
        <Button px={6} onClick={() => setOpened(true)} variant="transparent">
          {children}
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <ColorPicker format="rgba" value={value} onChange={onChange} />
      </Popover.Dropdown>
    </Popover>
  );
}
