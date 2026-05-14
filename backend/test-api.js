const http = require('http');

function testHealth() {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: 3001,
      path: '/api/health',
      method: 'GET'
    }, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        console.log('Health Check:', res.statusCode, body);
        resolve(res.statusCode === 200);
      });
    });
    req.on('error', (e) => {
      console.error('Connection error:', e.message);
      reject(e);
    });
    req.end();
  });
}

testHealth().then(() => {
  console.log('Backend is running');
}).catch(() => {
  console.log('Backend is NOT running');
});