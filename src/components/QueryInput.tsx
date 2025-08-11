'use client';

import { Button, Modal, Paper, Text, Input } from '@mantine/core';
import { useMemo, useState } from 'react';

export default function QueryInput(props:{ chars:string, text?: string }) {
  const { chars } = props;
  const [opened, setOpened] = useState(false);
  const [value, setValue] = useState('');

  const matchVal = useMemo(() => {
    if (!value) return chars;
    const fil = chars.split('').filter(it => value.split('').includes(it));
    return fil.length ? fil.join('') : '没有匹配到文字';
  }, [value]);

  return (
    <>
      <Modal size="1000" opened={opened} onClose={() => setOpened(false)} title="缺失文字" className="overflow-auto">
        <h2>注：如果显示出现乱码代表当前系统没有支持该字符的字体包或者解码方式不支持</h2>
        <Input mt="16" placeholder="检索文字" value={value} onChange={(e) => setValue(e.target.value.trim())} />
        <Paper mt="lg" shadow="xs" p="xl">
          <Text className="break-words">{matchVal}</Text>
        </Paper>
      </Modal>
      <Button onClick={() => setOpened(true)}> {props.text || '显示缺失文字'}</Button>
    </>
  );
}
