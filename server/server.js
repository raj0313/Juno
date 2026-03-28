const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());


const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Example dashboard state
let dashboardData = {
  usersOnline: 5,
  cpuUsage: 32,
  revenueToday: 1200
};

// Emit current data to newly connected client
io.on('connection', socket => {
  console.log('Client connected:', socket.id);

  socket.emit('dashboard:update', dashboardData);

  socket.on('dashboard.updateRevenue', newValue =>{
    dashboardData.revenueToday = Number(newValue);
    io.emit('dashboard:update',dashboardData)
  })

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Simulate data changes every 3 seconds
setInterval(() => {
  dashboardData = {
    usersOnline: dashboardData.usersOnline + (Math.random() > 0.5 ? 1 : -1),
    cpuUsage: Math.max(0, Math.min(100, dashboardData.cpuUsage + (Math.random() * 10 - 5))),
   // revenueToday: dashboardData.revenueToday + Math.floor(Math.random() * 50),

  };

  io.emit('dashboard:update', dashboardData);
}, 3000);

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});