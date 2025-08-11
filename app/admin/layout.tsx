import { ReactNode } from 'react';
import { GridCol, Grid, Box, Container, Card, MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import Layout from '@/components/StaticLayout';
import Sidebar from '@/components/admin/SideBar';
import '@mantine/notifications/styles.css';

export default function LayoutPage({ children }: { children: ReactNode }) {
  return (
    <Layout>
      <MantineProvider>
        <Notifications />
        <ModalsProvider>
          <Box bg="white" py={24} mih={600}>
            <Container size="xl">
              <Grid>
                <GridCol span={2} component={Card}>
                  <Sidebar />
                </GridCol>
                <GridCol span={10}>{children}</GridCol>
              </Grid>
            </Container>
          </Box>
        </ModalsProvider>
      </MantineProvider>
    </Layout>
  );
}
