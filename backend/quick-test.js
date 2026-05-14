const http = require('http');

const req = http.request({
  hostname: '127.0.0.1',
  port: 3002,
  path: '/api/health',
  method: 'GET'
}, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log('Success! Status:', res.statusCode);
    console.log('Response:', body);
  });
});

req.on('error', (e) => {
  console.error('Error:', e.message);
  console.error('Error code:', e.code);
});

req.setTimeout(5000, () => {
  console.log('Timeout');
  req.destroy();
});

req.end();