/*import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Alert,
  Tabs,
  Tab,
  Divider,
  Chip,
  CircularProgress,
  Snackbar
} from '@mui/material';
import axios from 'axios';

const VerifyPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [formData, setFormData] = useState({
    certificate_hash: '',
    student: '',
    degree: '',
    year: '',
    college_name: ''  // Changed to consistent snake_case naming
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setResult(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      let response;
      const baseUrl = 'http://localhost:5000/api';
      
      if (activeTab === 0) {
        // Hash verification
        if (!formData.certificate_hash.trim()) {
          throw new Error('Certificate hash is required');
        }
        response = await axios.get(
          `${baseUrl}/verify/${encodeURIComponent(formData.certificate_hash.trim())}`,
          {
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            }
          }
        );
      } else {
        // Form verification
        if (!formData.student.trim() || !formData.degree.trim() || !formData.year.trim()) {
          throw new Error('Please fill all required fields');
        }

        const certificateData = {
          student: formData.student.trim(),
          degree: formData.degree.trim(),
          year: formData.year.trim(),
          college_name: formData.college_name.trim()  // Updated to match state
        };

        response = await axios.post(
          `${baseUrl}/verify`,
          { certificate_data: certificateData },
          {
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            }
          }
        );
      }
      
      if (response.status === 200 || response.status === 201) {
        setResult(response.data);
        setSnackbarOpen(true);
      } else {
        throw new Error(response.data?.message || 'Verification failed');
      }
    } catch (err) {
      console.error('Verification error:', err);
      const errorMessage = err.response?.data?.error || 
                         err.response?.data?.message || 
                         err.message || 
                         'Verification failed. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Certificate Verification
        </Typography>
        
        <Paper elevation={3} sx={{ p: 3 }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange} 
            sx={{ mb: 3 }}
            variant="fullWidth"
          >
            <Tab label="Verify by Hash" />
            <Tab label="Verify by Details" />
          </Tabs>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}
          
          {result && (
            <Box sx={{ mb: 3 }}>
              <Alert 
                severity={result.valid ? "success" : "warning"} 
                sx={{ mb: 2 }}
                onClose={() => setResult(null)}
              >
                {result.valid ? "✅ Valid Certificate Found" : "❌ Certificate Not Found"}
              </Alert>
              
              {result.valid && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Certificate Details
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    <Chip 
                      label={`Block: #${result.block_index}`} 
                      color="primary" 
                      variant="outlined"
                    />
                    <Chip 
                      label={`Issuer: ${result.issuer}`} 
                      color="secondary" 
                      variant="outlined"
                    />
                    <Chip 
                      label={`Student: ${result.student}`} 
                      color="success" 
                      variant="outlined"
                    />
                  </Box>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    <strong>Hash:</strong> {result.certificate_hash}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    <strong>Issued:</strong> {new Date(result.timestamp * 1000).toLocaleString()}
                  </Typography>
                </Paper>
              )}
            </Box>
          )}

          <form onSubmit={handleSubmit}>
            {activeTab === 0 ? (
              <Box>
                <TextField
                  fullWidth
                  label="Certificate Hash"
                  name="certificate_hash"
                  value={formData.certificate_hash}
                  onChange={handleChange}
                  margin="normal"
                  required
                />
              </Box>
            ) : (
              <Box>
                <TextField
                  fullWidth
                  label="Student Name"
                  name="student"
                  value={formData.student}
                  onChange={handleChange}
                  margin="normal"
                  required
                />
                <TextField
                  fullWidth
                  label="Degree Name"
                  name="degree"
                  value={formData.degree}
                  onChange={handleChange}
                  margin="normal"
                  required
                />
                <TextField
                  fullWidth
                  label="Year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  margin="normal"
                  required
                />
                <TextField
                  fullWidth
                  label="College Name"
                  name="college_name"
                  value={formData.college_name}
                  onChange={handleChange}
                  margin="normal"
                  required
                />
              </Box>
            )}

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={24} /> : null}
                sx={{ minWidth: 200 }}
              >
                {loading ? 'Verifying...' : 'Verify Certificate'}
              </Button>
            </Box>
          </form>
        </Paper>

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          message={result?.valid ? "Verification successful!" : "Verification failed"}
        />
      </Box>
    </Container>
  );
};

export default VerifyPage;*/

import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Alert,
  Tabs,
  Tab,
  Divider,
  Chip,
  CircularProgress,
  Snackbar,
  Grid,
  Card,
  CardContent,
  Collapse,
  IconButton
} from '@mui/material';
import {
  Verified as VerifiedIcon,
  Warning as WarningIcon,
  Close as CloseIcon,
  ContentCopy as CopyIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import axios from 'axios';

const VerifyPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [formData, setFormData] = useState({
    certificate_hash: '',
    student: '',
    degree: '',
    year: '',
    college_name: ''
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [expandedDetails, setExpandedDetails] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setResult(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setResult(null);
    
    try {
      const endpoint = activeTab === 0 
        ? `/verify/${encodeURIComponent(formData.certificate_hash.trim())}`
        : '/verify';
      
      const config = {
        baseURL: 'http://localhost:5000/api',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      };

      const response = activeTab === 0
        ? await axios.get(endpoint, config)
        : await axios.post(endpoint, { 
            certificate_data: {
              student: formData.student.trim(),
              degree: formData.degree.trim(),
              year: formData.year.trim(),
              college_name: formData.college_name.trim()
            }
          }, config);

      if (response.data) {
        setResult({
          ...response.data,
          verifiedAt: new Date().toISOString()
        });
        setSnackbarOpen(true);
      }
    } catch (err) {
      console.error('Verification error:', err);
      setError(
        err.response?.data?.error || 
        err.response?.data?.message || 
        err.message || 
        'Verification failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyHash = () => {
    if (result?.certificate_hash) {
      navigator.clipboard.writeText(result.certificate_hash);
      setSnackbarOpen(true);
    }
  };

  const toggleDetails = () => {
    setExpandedDetails(!expandedDetails);
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  const handleClearForm = () => {
    setFormData({
      certificate_hash: '',
      student: '',
      degree: '',
      year: '',
      college_name: ''
    });
    setResult(null);
    setError('');
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
        Certificate Verification
      </Typography>
      
      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange}
          sx={{ mb: 3 }}
          variant="fullWidth"
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="Verify by Hash" />
          <Tab label="Verify by Details" />
        </Tabs>

        {error && (
          <Alert 
            severity="error" 
            sx={{ mb: 3 }} 
            action={
              <IconButton
                size="small"
                onClick={() => setError('')}
              >
                <CloseIcon fontSize="inherit" />
              </IconButton>
            }
          >
            {error}
          </Alert>
        )}
        
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {activeTab === 0 ? (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Certificate Hash"
                  name="certificate_hash"
                  value={formData.certificate_hash}
                  onChange={handleChange}
                  margin="normal"
                  required
                  placeholder="Enter the certificate hash (e.g., a648a51509e481f1ccc501f6f6301b84...)"
                />
              </Grid>
            ) : (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Student Name"
                    name="student"
                    value={formData.student}
                    onChange={handleChange}
                    margin="normal"
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Degree Name"
                    name="degree"
                    value={formData.degree}
                    onChange={handleChange}
                    margin="normal"
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Year"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    margin="normal"
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="College Name"
                    name="college_name"
                    value={formData.college_name}
                    onChange={handleChange}
                    margin="normal"
                  />
                </Grid>
              </>
            )}
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={handleClearForm}
              disabled={loading}
            >
              Clear
            </Button>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={24} /> : null}
              sx={{ minWidth: 200 }}
            >
              {loading ? 'Verifying...' : 'Verify Certificate'}
            </Button>
          </Box>
        </form>
      </Paper>

      {result && (
        <Card variant="outlined" sx={{ mb: 4 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              {result.valid ? (
                <VerifiedIcon color="success" sx={{ fontSize: 40, mr: 2 }} />
              ) : (
                <WarningIcon color="warning" sx={{ fontSize: 40, mr: 2 }} />
              )}
              <Typography variant="h5" component="div">
                {result.valid ? "Valid Certificate" : "Certificate Not Found"}
              </Typography>
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="subtitle1" color="text.secondary">
                  {result.valid ? "This certificate is valid and verified on the blockchain" : "No matching certificate found"}
                </Typography>
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  Verified at: {new Date(result.verifiedAt).toLocaleString()}
                </Typography>
              </Box>
              <IconButton onClick={toggleDetails}>
                {expandedDetails ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            </Box>

            <Collapse in={expandedDetails}>
              <Box sx={{ mt: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Certificate Details
                      </Typography>
                      <Divider sx={{ mb: 1 }} />
                      <Typography variant="body2">
                        <strong>Student:</strong> {result.student || 'N/A'}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Degree:</strong> {result.degree || 'N/A'}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Year:</strong> {result.year || 'N/A'}
                      </Typography>
                      <Typography variant="body2">
                        <strong>College:</strong> {result.college_name || 'N/A'}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Blockchain Data
                      </Typography>
                      <Divider sx={{ mb: 1 }} />
                      <Typography variant="body2">
                        <strong>Block Index:</strong> {result.block_index || 'N/A'}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Issuer:</strong> {result.issuer || 'N/A'}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Issued:</strong> {result.timestamp ? new Date(result.timestamp * 1000).toLocaleString() : 'N/A'}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                        <Typography variant="body2" sx={{ flexGrow: 1 }}>
                          <strong>Hash:</strong> {result.certificate_hash ? `${result.certificate_hash.substring(0, 24)}...` : 'N/A'}
                        </Typography>
                        <IconButton size="small" onClick={handleCopyHash}>
                          <CopyIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>
            </Collapse>
          </CardContent>
        </Card>
      )}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity="success"
          sx={{ width: '100%' }}
        >
          {result?.certificate_hash ? "Hash copied to clipboard!" : "Verification completed!"}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default VerifyPage;