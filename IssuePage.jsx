/*import React, { useState } from 'react';
import { 
  TextField, 
  Button, 
  Paper, 
  Typography, 
  Box,
  Alert,
  Snackbar,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Collapse,
  IconButton,
  Select,
  MenuItem,
  InputLabel,
  FormControl
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';

const IssuePage = () => {
  const [activeStep, setActiveStep] = useState(0);
  
  // Verification state
  const [verificationData, setVerificationData] = useState({
    regNumber: '',
    dob: '',
    college: 'psnacet'
  });
  
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [verificationError, setVerificationError] = useState(null);

  // Certificate form state
  const [formData, setFormData] = useState({
    issuer: '',
    student: '',
    degree: '',
    year: '',
    college_name: 'PSNACET'
  });
  
  const [loading, setLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');

  // Supported colleges
  const colleges = [
    { id: 'psnacet', name: 'PSNACET' },
    { id: 'other', name: 'Other University' }
  ];

  const showSnackbar = (message, severity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleVerificationChange = (e) => {
    const { name, value } = e.target;
    setVerificationData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const verifyStudent = async () => {
    setVerificationLoading(true);
    setVerificationError(null);
    
    try {
      // Validate inputs
      if (!verificationData.regNumber || !verificationData.dob) {
        throw new Error('Registration number and date of birth are required');
      }

      // Format date for PSNACET (DD-MM-YYYY)
      let formattedDob = verificationData.dob;
      if (verificationData.college === 'psnacet') {
        // Convert from various formats to DD-MM-YYYY
        if (verificationData.dob.includes('/')) {
          const parts = verificationData.dob.split('/');
          if (parts.length === 3) {
            formattedDob = `${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}-${parts[2]}`;
          }
        }
        
        // Final validation for PSNACET
        const dobRegex = /^\d{2}-\d{2}-\d{4}$/;
        if (!dobRegex.test(formattedDob)) {
          throw new Error('For PSNACET, date must be in DD-MM-YYYY format');
        }
      }

      const response = await axios.post('http://localhost:5000/api/verify-student', {
        regNumber: verificationData.regNumber.trim(),
        dob: formattedDob,
        college: verificationData.college
      }, {
        timeout: 10000 // 10 second timeout
      });

      if (response.data.status === 'all-clear') {
        showSnackbar('Student verified with no arrears', 'success');
        setVerificationStatus('verified');
        setActiveStep(1);
        
        // Auto-fill form data
        setFormData(prev => ({
          ...prev,
          college_name: 'PSNACET',
          student: response.data.studentName || prev.student || ''
        }));
      } else {
        setVerificationStatus('arrears');
        const errorMsg = response.data.message || 'Student has pending arrears';
        setVerificationError(errorMsg);
        showSnackbar(errorMsg, 'error');
      }
    } catch (error) {
      let errorMessage = 'Failed to verify student status';
      
      if (error.response) {
        // Handle specific HTTP error codes
        if (error.response.status === 400) {
          errorMessage = error.response.data.error || 'Invalid request data';
        } else if (error.response.status === 503) {
          errorMessage = 'PSNACET portal is under maintenance. Please try again later.';
        } else {
          errorMessage = error.response.data?.error || `Server error (${error.response.status})`;
        }
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. Please try again.';
      } else {
        errorMessage = error.message || errorMessage;
      }
      
      setVerificationError(errorMessage);
      showSnackbar(errorMessage, 'error');
      setVerificationStatus('error');
    } finally {
      setVerificationLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post('http://localhost:5000/api/issue', {
        issuer: formData.issuer,
        student: formData.student,
        certificate_data: {
          degree: formData.degree,
          year: formData.year,
          college_name: formData.college_name
        }
      }, {
        timeout: 10000
      });

      showSnackbar('Certificate issued successfully!', 'success');
      
      // Reset forms
      setFormData({
        issuer: '',
        student: '',
        degree: '',
        year: '',
        college_name: 'PSNACET'
      });
      
      setVerificationData({
        regNumber: '',
        dob: '',
        college: 'psnacet'
      });
      
      setVerificationStatus(null);
      setActiveStep(0);
    } catch (error) {
      let errorMessage = 'Failed to issue certificate';
      if (error.response) {
        errorMessage = error.response.data?.error || errorMessage;
      }
      showSnackbar(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  const steps = ['Verify Student', 'Issue Certificate'];

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 600, mx: 'auto', my: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Issue New Certificate
      </Typography>

      <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {activeStep === 0 && (
        <Box>
          <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
            PSNACET Student Verification
          </Typography>
          
          <TextField
            fullWidth
            label="Registration Number"
            name="regNumber"
            value={verificationData.regNumber}
            onChange={handleVerificationChange}
            margin="normal"
            required
            inputProps={{
              pattern: "[0-9]{6,20}",
              title: "Enter valid registration number"
            }}
          />
          
          <TextField
            fullWidth
            label="Date of Birth (DD-MM-YYYY)"
            name="dob"
            value={verificationData.dob}
            onChange={handleVerificationChange}
            margin="normal"
            required
            placeholder="DD-MM-YYYY"
            helperText="For PSNACET, use DD-MM-YYYY format"
            inputProps={{
              pattern: "\\d{2}-\\d{2}-\\d{4}|\\d{2}/\\d{2}/\\d{4}",
              title: "Enter date in DD-MM-YYYY or DD/MM/YYYY format"
            }}
          />
          
          <FormControl fullWidth margin="normal" required>
            <InputLabel>College/University</InputLabel>
            <Select
              name="college"
              value={verificationData.college}
              onChange={handleVerificationChange}
              label="College/University"
            >
              {colleges.map((college) => (
                <MenuItem key={college.id} value={college.id}>
                  {college.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <Box sx={{ mt: 3 }}>
            <Button 
              variant="contained" 
              size="large"
              fullWidth
              onClick={verifyStudent}
              disabled={
                verificationLoading || 
                !verificationData.regNumber || 
                !verificationData.dob
              }
              startIcon={verificationLoading ? <CircularProgress size={24} /> : null}
            >
              {verificationLoading ? 'Verifying...' : 'Verify Student'}
            </Button>
          </Box>

          <Collapse in={!!verificationError}>
            <Alert 
              severity="error"
              sx={{ mt: 2 }}
              action={
                <IconButton
                  aria-label="close"
                  color="inherit"
                  size="small"
                  onClick={() => setVerificationError(null)}
                >
                  <CloseIcon fontSize="inherit" />
                </IconButton>
              }
            >
              {verificationError}
            </Alert>
          </Collapse>
        </Box>
      )}

      {activeStep === 1 && (
        <form onSubmit={handleSubmit}>
          <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
            Certificate Details
          </Typography>
          
          {verificationStatus === 'verified' && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Student verified successfully. Please complete certificate details.
            </Alert>
          )}
          
          <TextField
            fullWidth
            label="Issuer Name"
            name="issuer"
            value={formData.issuer}
            onChange={handleChange}
            margin="normal"
            required
          />
          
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
            label="Year of Completion"
            name="year"
            value={formData.year}
            onChange={handleChange}
            margin="normal"
            required
            type="number"
            inputProps={{
              min: 2000,
              max: new Date().getFullYear()
            }}
          />
          
          <TextField
            fullWidth
            label="College Name"
            name="college_name"
            value={formData.college_name}
            onChange={handleChange}
            margin="normal"
            required
            disabled
          />
          
          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button 
              variant="outlined" 
              size="large"
              fullWidth
              onClick={() => setActiveStep(0)}
            >
              Back
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              size="large"
              fullWidth
              disabled={loading}
              startIcon={loading ? <CircularProgress size={24} /> : null}
            >
              {loading ? 'Issuing...' : 'Issue Certificate'}
            </Button>
          </Box>
        </form>
      )}

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbarSeverity} 
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Paper>
  );
};

export default IssuePage;*/
//the above is for new idea 

import React, { useState } from 'react';
import { 
  TextField, 
  Button, 
  Paper, 
  Typography, 
  Box,
  Alert,
  Snackbar,
  CircularProgress
} from '@mui/material';
import axios from 'axios';

const IssuePage = () => {
  const [formData, setFormData] = useState({
    issuer: '',
    student: '',
    degree: '',
    year: '',
    college_name: '',
    description: ''  // Added description field to match your screenshot
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post('http://localhost:5000/api/issue', {
        issuer: formData.issuer,
        student: formData.student,
        certificate_data: {
          degree: formData.degree,
          year: formData.year,
          college_name: formData.college_name,
          description: formData.description
        }
      });

      setSuccess({
        message: 'Certificate issued successfully!',
        blockIndex: response.data.block_index,
        certificateHash: response.data.certificate_hash,
        studentName: formData.student,  // Added to display in success message
        degreeName: formData.degree,
        year: formData.year
      });
      
      // Reset form after successful submission
      setFormData({
        issuer: '',
        student: '',
        degree: '',
        year: '',
        college_name: '',
        description: ''
      });

    } catch (error) {
      console.error('Error issuing certificate:', error);
      setError(error.response?.data?.error || error.message || 'Failed to issue certificate');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSuccess(null);
    setError(null);
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 600, mx: 'auto', my: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Issue New Certificate
      </Typography>
      
      <form onSubmit={handleSubmit}>
        <TextField
          fullWidth
          label="Issuer Name"
          name="issuer"
          value={formData.issuer}
          onChange={handleChange}
          margin="normal"
          required
        />
        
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
        
        <TextField
          fullWidth
          label="Description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          margin="normal"
          multiline
          rows={3}
        />
        
        <Box sx={{ mt: 3 }}>
          <Button 
            type="submit" 
            variant="contained" 
            size="large"
            fullWidth
            disabled={loading}
            startIcon={loading ? <CircularProgress size={24} /> : null}
          >
            {loading ? 'Issuing...' : 'Issue Certificate'}
          </Button>
        </Box>
      </form>

      <Snackbar
        open={!!success}
        autoHideDuration={10000}  // Increased duration for better readability
        onClose={handleCloseSnackbar}
      >
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          <Typography variant="h6">{success?.message}</Typography>
          <Box sx={{ mt: 1 }}>
            <Typography>Student: {success?.studentName}</Typography>
            <Typography>Degree: {success?.degreeName}</Typography>
            <Typography>Year: {success?.year}</Typography>
          </Box>
          <Box sx={{ mt: 2, fontFamily: 'monospace', fontSize: 14 }}>
            <Typography>Block Index: {success?.blockIndex}</Typography>
            <Typography>Hash: {success?.certificateHash}</Typography>
          </Box>
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert onClose={handleCloseSnackbar} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </Paper>
  );
};

export default IssuePage;