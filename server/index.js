const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');

const app = express();

// Configuration
const PORT = process.env.SERVER_PORT || 3001;
const MAX_UPLOAD_SIZE = 500 * 1024 * 1024; // 500MB max

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'HEAD', 'PUT', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Content-Length'],
}));

// Raw body parser for upload endpoint
app.use('/api/upload', express.raw({ 
  type: '*/*', 
  limit: MAX_UPLOAD_SIZE,
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: Date.now(),
    version: '1.0.0'
  });
});

// Ping endpoint - quick response for latency measurement
app.head('/api/ping', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.status(200).end();
});

app.get('/api/ping', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.json({ 
    status: 'pong',
    timestamp: Date.now()
  });
});

// Download endpoint - generate random data for speed test
app.get('/api/download', (req, res) => {
  const bytes = parseInt(req.query.bytes) || 1048576; // Default 1MB
  const maxBytes = 500 * 1024 * 1024; // Max 500MB
  const actualBytes = Math.min(bytes, maxBytes);
  const chunkSize = 65536; // 64KB chunks
  
  // Set headers for download
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Length', actualBytes);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  let sent = 0;
  let isClosed = false;
  
  // Handle client disconnect
  req.on('close', () => {
    isClosed = true;
  });
  
  const sendChunk = () => {
    if (isClosed || sent >= actualBytes) {
      if (!isClosed) res.end();
      return;
    }
    
    const remaining = actualBytes - sent;
    const size = Math.min(chunkSize, remaining);
    
    try {
      const chunk = crypto.randomBytes(size);
      const canContinue = res.write(chunk);
      sent += size;
      
      if (canContinue) {
        setImmediate(sendChunk);
      } else {
        res.once('drain', sendChunk);
      }
    } catch (err) {
      console.error('Download error:', err.message);
      if (!isClosed) res.end();
    }
  };
  
  sendChunk();
});

// Upload endpoint - receive data and discard (PUT method)
app.put('/api/upload', (req, res) => {
  const receivedBytes = req.rawBody ? req.rawBody.length : 0;
  
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  
  res.json({ 
    success: true, 
    bytes: receivedBytes,
    timestamp: Date.now()
  });
});

// Also support POST for compatibility
app.post('/api/upload', (req, res) => {
  const receivedBytes = req.rawBody ? req.rawBody.length : 0;
  
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  
  res.json({ 
    success: true, 
    bytes: receivedBytes,
    timestamp: Date.now()
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`╔════════════════════════════════════════════════╗`);
  console.log(`║     SpeedTest Pro Backend Server v1.0.0        ║`);
  console.log(`╠════════════════════════════════════════════════╣`);
  console.log(`║  Port:        ${PORT}                          ║`);
  console.log(`║  Max Upload:  ${(MAX_UPLOAD_SIZE / 1024 / 1024).toFixed(0)}MB                      ║`);
  console.log(`╚════════════════════════════════════════════════╝`);
  console.log('');
  console.log('Endpoints:');
  console.log('  GET  /api/health   - Health check');
  console.log('  HEAD /api/ping     - Ping test (latency)');
  console.log('  GET  /api/download - Download test (random data)');
  console.log('  PUT  /api/upload   - Upload test (discard data)');
});
