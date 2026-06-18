import { useState } from 'react';
import { 
  Container, AppBar, Toolbar, Typography, Box, Grid, Card, 
  CardContent, TextField, Button, Chip, Divider, CircularProgress, 
  IconButton, MenuItem, Select, FormControl, InputLabel
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import NotificationImportantIcon from '@mui/icons-material/NotificationImportant';
import LayersIcon from '@mui/icons-material/Layers';
import { useNotifications } from './hooks/useNotifications';
import './App.css';

export default function App() {
  const {
    token, allNotifications, priorityTopN, loading, sliceLimit, setSliceLimit,
    authenticateSystem, refreshFeed
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState('ALL');
  
  const [fields, setFields] = useState({
    clientID: localStorage.getItem('eval_client_id') || '',
    clientSecret: localStorage.getItem('eval_client_secret') || '',
    email: '',
    name: '',
    rollNo: '',
    accessCode: ''
  });

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    authenticateSystem(fields);
  };

  const renderNotificationCard = (item, idx, isPriority = false) => (
    <Card 
      variant="outlined" 
      className="fade-in"
      sx={{ 
        mb: 2, 
        borderLeft: 5, 
        borderColor: isPriority ? 'error.main' : 
                    item.Type?.toLowerCase() === 'placement' ? 'primary.main' :
                    item.Type?.toLowerCase() === 'result' ? 'success.main' : 'warning.main',
        backgroundColor: isPriority ? '#fffafb' : 'background.paper'
      }}
      key={item.ID || `notif-${isPriority ? 'prio' : 'gen'}-${idx}`}
    >
      <CardContent sx={{ '&:last-child': { pb: 2 } }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Chip 
            label={item.Type || 'General'} 
            size="small"
            color={
              item.Type?.toLowerCase() === 'placement' ? 'primary' :
              item.Type?.toLowerCase() === 'result' ? 'success' : 'warning'
            }
          />
          <Typography variant="caption" color="text.secondary">
            {item.Timestamp ? new Date(item.Timestamp).toLocaleString() : ''}
          </Typography>
        </Box>
        <Typography variant="body1" fontWeight="600" gutterBottom>
          {item.Message || 'No Message Context'}
        </Typography>
        <Divider sx={{ my: 1, borderStyle: 'dashed' }} />
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.disabled' }}>
            ID: {item.ID ? `${item.ID.substring(0, 8)}...` : 'Unknown'}
          </Typography>
          {item.priorityScore && (
            <Typography variant="caption" fontWeight="bold" color="secondary.main">
              Rank Score: {Math.round(item.priorityScore / 1000000000)}M
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );

  if (!token) {
    return (
      <Container maxWidth="sm" sx={{ mt: 4, mb: 4 }}>
        <Card raised sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" align="center" fontWeight="bold" gutterBottom>
              Evaluation Authentication Gate
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
              Enter your student parameters along with your Client ID & Secret credentials to log in.
            </Typography>
            
            <form onSubmit={handleAuthSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField label="Full Name" fullWidth size="small" required value={fields.name} onChange={e => setFields({...fields, name: e.target.value})} />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Registered Email" type="email" fullWidth size="small" required value={fields.email} onChange={e => setFields({...fields, email: e.target.value})} />
                </Grid>
                <Grid item xs={6}>
                  <TextField label="Roll Number" fullWidth size="small" required value={fields.rollNo} onChange={e => setFields({...fields, rollNo: e.target.value})} />
                </Grid>
                <Grid item xs={6}>
                  <TextField label="Access Code" type="password" fullWidth size="small" required value={fields.accessCode} onChange={e => setFields({...fields, accessCode: e.target.value})} />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Client ID" fullWidth size="small" required value={fields.clientID} onChange={e => setFields({...fields, clientID: e.target.value})} />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Client Secret" type="password" fullWidth size="small" required value={fields.clientSecret} onChange={e => setFields({...fields, clientSecret: e.target.value})} />
                </Grid>
              </Grid>
              <Button type="submit" variant="contained" fullWidth size="large" disabled={loading} sx={{ mt: 3, py: 1.2, fontWeight: 'bold' }}>
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Authorize Application'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </Container>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', pb: 5 }}>
      <AppBar position="static" color="inherit" elevation={1} sx={{ borderBottom: '1px solid #e0e0e0' }}>
        <Toolbar>
          <Typography variant="h6" fontWeight="bold" sx={{ flexGrow: 1, color: 'text.primary' }}>
            Campus Notifications Dashboard
          </Typography>
          {loading && <CircularProgress size={20} sx={{ mr: 2 }} />}
          <IconButton color="primary" onClick={refreshFeed} disabled={loading} sx={{ border: '1px solid #e0e0e0', borderRadius: 2 }}>
            <RefreshIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Grid container spacing={4}>
          
          <Grid item xs={12} md={5}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Box display="flex" alignItems="center">
                <NotificationImportantIcon color="error" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight="bold">Priority Inbox</Typography>
              </Box>
              
              <FormControl size="small" sx={{ minWidth: 90 }}>
                <InputLabel>Size (n)</InputLabel>
                <Select
                  value={sliceLimit}
                  label="Size (n)"
                  onChange={(e) => setSliceLimit(Number(e.target.value))}
                >
                  <MenuItem value={5}>Top 5</MenuItem>
                  <MenuItem value={10}>Top 10</MenuItem>
                  <MenuItem value={15}>Top 15</MenuItem>
                  <MenuItem value={20}>Top 20</MenuItem>
                </Select>
              </FormControl>
            </Box>
            
            {priorityTopN.length === 0 ? (
              <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 4 }}>
                No prioritized streams found. Click the refresh button.
              </Typography>
            ) : (
              priorityTopN.map((item, idx) => renderNotificationCard(item, idx, true))
            )}
          </Grid>

          <Grid item xs={12} md={7}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Box display="flex" alignItems="center">
                <LayersIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight="bold">General Campus Feed</Typography>
              </Box>
              <Chip label={`Total Pool: ${allNotifications.length}`} size="small" variant="outlined" />
            </Box>
            
            <Box display="flex" gap={1} mb={3} flexWrap="wrap">
              {['ALL', 'PLACEMENT', 'RESULT', 'EVENT'].map((category) => (
                <Chip
                  key={category}
                  label={category}
                  clickable
                  variant={activeFilter === category ? 'contained' : 'outlined'}
                  color={activeFilter === category ? 'primary' : 'default'}
                  onClick={() => setActiveFilter(category)}
                  sx={{ fontWeight: 'bold' }}
                />
              ))}
            </Box>

            {allNotifications.filter(i => activeFilter === 'ALL' || i.Type?.toUpperCase() === activeFilter).length === 0 ? (
              <Card variant="outlined" sx={{ p: 4, textAlign: 'center', borderStyle: 'dashed' }}>
                <Typography variant="body2" color="text.secondary">
                  No active notification objects match this category filter choice.
                </Typography>
              </Card>
            ) : (
              allNotifications
                .filter(i => activeFilter === 'ALL' || i.Type?.toUpperCase() === activeFilter)
                .map((item, idx) => renderNotificationCard(item, idx, false))
            )}
          </Grid>

        </Grid>
      </Container>
    </Box>
  );
}