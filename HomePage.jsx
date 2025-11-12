import React from 'react';
import { Box, Container, Typography, Paper } from '@mui/material';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import HowToRegIcon from '@mui/icons-material/HowToReg';

const HomePage = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4, textAlign: 'center' }}>
        <Typography variant="h3" component="h1" gutterBottom>
          CertiBlock
        </Typography>
        <Typography variant="h5" component="h2" gutterBottom>
          Blockchain Certificate Verification
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 6 }}>
        <Paper elevation={3} sx={{ p: 4, width: 300, textAlign: 'center' }}>
          <HowToRegIcon color="primary" sx={{ fontSize: 60 }} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Issue Certificates
          </Typography>
          <Typography sx={{ mt: 2 }}>
            Securely issue tamper-proof digital certificates.
          </Typography>
        </Paper>

        <Paper elevation={3} sx={{ p: 4, width: 300, textAlign: 'center' }}>
          <VerifiedUserIcon color="primary" sx={{ fontSize: 60 }} />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Verify Certificates
          </Typography>
          <Typography sx={{ mt: 2 }}>
            Instantly verify certificate authenticity.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default HomePage;