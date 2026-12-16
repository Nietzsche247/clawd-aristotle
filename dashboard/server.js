const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = 3000;

// Mock team status data
const getTeamStatus = () => ({
  agents: [
    { name: 'Aristotle', role: 'CEO', status: 'online' },
    { name: 'Daedalus', role: 'Engineer', status: 'busy' },
    { name: 'Thales', role: 'Systems', status: 'standby' }
  ],
  taskQueue: []
});

// Serve static files from the public directory
app.use(express.static('public'));

// API endpoint for status
app.get('/api/status', (req, res) => {
  res.json(getTeamStatus());
});

// Root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected');
  
  // Send initial status
  socket.emit('status-update', getTeamStatus());
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Broadcast status updates every 5 seconds
setInterval(() => {
  io.emit('status-update', getTeamStatus());
}, 5000);

// Start the server
server.listen(PORT, () => {
  console.log(`Aristotle Enterprise Dashboard running on http://localhost:${PORT}`);
  console.log('Real-time updates enabled via Socket.IO');
});
