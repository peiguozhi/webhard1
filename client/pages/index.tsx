import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import { Box, Typography, CircularProgress } from '@mui/material';

const HomePage: React.FC = () => {
  const router = useRouter();

  useEffect(() => {
    // Redirect to dashboard
    router.push('/dashboard');
  }, [router]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5'
      }}
    >
      <CircularProgress sx={{ mb: 2, color: '#1976d2' }} />
      <Typography variant="h6" color="textSecondary">
        正在跳转到仪表盘...
      </Typography>
    </Box>
  );
};

export default HomePage;