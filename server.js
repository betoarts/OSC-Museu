import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { Client } from 'node-osc';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

// OSC Clients configuration
const oscClients = [
  new Client('172.30.4.106', 7000), // #skl001
  new Client('172.30.4.107', 7000), // #skl002
  new Client('172.30.4.108', 7000), // #skl003
];

// OSC Addresses
const OSC_ADDR_PLAY = '/composition/columns/2/connect';
const OSC_ADDR_STOP = '/composition/columns/1/connect';

// In production, serve the built Vite output
app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

io.on('connection', (socket) => {
  console.log('✅ User connected');

  socket.on('play', () => {
    console.log('▶️  Play command received');
    oscClients.forEach((client, index) => {
      client.send(OSC_ADDR_PLAY, 1, (err) => {
        if (err) console.error(`❌ Error sending Play to skl00${index + 1}:`, err);
        else console.log(`   → Sent Play to skl00${index + 1}`);
      });
    });
  });

  socket.on('stop', () => {
    console.log('⏹️  Stop command received');
    oscClients.forEach((client, index) => {
      client.send(OSC_ADDR_STOP, 1, (err) => {
        if (err) console.error(`❌ Error sending Stop to skl00${index + 1}:`, err);
        else console.log(`   → Sent Stop to skl00${index + 1}`);
      });
    });
  });

  socket.on('disconnect', () => {
    console.log('❎ User disconnected');
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🏀 NBA All-Star OSC Server`);
  console.log(`   Listening on port ${PORT}`);
  console.log(`   OSC Targets:`);
  console.log(`   → skl001: 172.30.4.106:7000`);
  console.log(`   → skl002: 172.30.4.107:7000`);
  console.log(`   → skl003: 172.30.4.108:7000\n`);
});
