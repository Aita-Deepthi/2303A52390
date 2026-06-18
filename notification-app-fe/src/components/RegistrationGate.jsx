import React, { useState } from 'react';
import { Card, CardContent, Typography, TextField, Button, Box, Alert } from '@mui/material';
import { logAPI } from '../utils/logger';

export default function RegistrationGate({ onRegistrationSuccess }) {
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    mobileNo: '',
    githubUsername: '',
    rollNo: '',
    accessCode: ''
  });
  const [credentials, setCredentials] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch('http://4.224.186.213/evaluation-service/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) throw new Error('Registration failed. Check your connection or parameters.');
      
      const data = await response.json(); // contains clientID and clientSecret
      setCredentials(data);
      
      // Save locally to pre-fill the authentication inputs
      localStorage.setItem('eval_client_id', data.clientID);
      localStorage.setItem('eval_client_secret', data.clientSecret);
      
      await logAPI('info', 'auth', 'New developer successfully registered profile on evaluation network.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Card variant="outlined" sx={{ mt: 4, mb: 4 }}>
      <CardContent>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Step 1: Evaluation System Registration
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Fill this profile configuration to obtain your unique credentials directly from the evaluation API server.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {credentials ? (
          <Alert severity="success" sx={{ mb: 2 }}>
            <Typography variant="subtitle2" fontWeight="bold">Save these immediately! They will not be shown again:</Typography>
            <Box component="pre" sx={{ bgcolor: 'grey.100', p: 1, my: 1, fontFamily: 'monospace', fontSize: '0.85rem' }}>
              {JSON.stringify(credentials, null, 2)}
            </Box>
            <Button variant="outlined" fullWidth color="success" onClick={onRegistrationSuccess} sx={{ mt: 1 }}>
              Proceed to Authentication Login Panel
            </Button>
          </Alert>
        ) : (
          <form onSubmit={handleSubmit}>
            <Box display="flex" flexDirection="column" gap={1.5}>
              <TextField label="Full Name" size="small" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <TextField label="College Email" type="email" size="small" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              <TextField label="Mobile Number" size="small" required value={formData.mobileNo} onChange={e => setFormData({...formData, mobileNo: e.target.value})} />
              <TextField label="GitHub Username" size="small" required value={formData.githubUsername} onChange={e => setFormData({...formData, githubUsername: e.target.value})} />
              <TextField label="Roll Number" size="small" required value={formData.rollNo} onChange={e => setFormData({...formData, rollNo: e.target.value})} />
              <TextField label="Access Code" type="password" size="small" required value={formData.accessCode} onChange={e => setFormData({...formData, accessCode: e.target.value})} />
              <Button type="submit" variant="contained" color="secondary" sx={{ mt: 1 }}>
                Register Account Profile
              </Button>
            </Box>
          </form>
        )}
      </CardContent>
    </Card>
  );
}