import { ReactNode } from 'react';
import { Box, Container, Grid, GridCol } from '@mantine/core';
import StaticLayout from '@/components/StaticLayout';
import SideBar from '@/components/docs/SideBar';
import { TableOfContents } from '@/components/docs/TableOfContents';

export default function LayoutPage({ children }: { children: ReactNode }) {
  return (
    <StaticLayout>
      <Box bg="white" py={20} px={60} mih={600}>
        <Grid>
          <GridCol span={{ base: 0, sm: 4, md: 3 }}>
            <SideBar />
          </GridCol>
          <GridCol span={{ base: 12, sm: 8, md: 9, xl: 6 }}>
            {/*  prose 样式一定要引入 */}
            <Container className="prose">{children}</Container>
          </GridCol>
          <GridCol span={{ base: 0, xl: 3 }}>
            <TableOfContents />
          </GridCol>
        </Grid>
      </Box>
    </StaticLayout>
  );
}
