const http = require('http');
const PORT = 3001;

setTimeout(() => {
  console.log('Testing health endpoint...');
  const req = http.request({
    hostname: 'localhost',
    port: PORT,
    path: '/api/health',
    method: 'GET'
  }, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
      console.log('Health Check:', res.statusCode, body);
      if (res.statusCode === 200) {
        testLogin();
      }
    });
  });
  req.on('error', (e) => {
    console.error('Error:', e.message);
  });
  req.end();
}, 1000);

function testLogin() {
  console.log('Testing login...');
  const data = JSON.stringify({ username: 'admin', password: 'Demo@2026' });
  const req = http.request({
    hostname: 'localhost',
    port: PORT,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  }, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
      console.log('Login Status:', res.statusCode);
      console.log('Login Response:', body);
      try {
        const json = JSON.parse(body);
        if (json.token) {
          testEmployees(json.token);
        }
      } catch (e) {
        console.log('Parse error:', e.message);
      }
    });
  });
  req.on('error', (e) => {
    console.error('Login Error:', e.message);
  });
  req.write(data);
  req.end();
}

function testEmployees(token) {
  console.log('Testing employees endpoint...');
  const req = http.request({
    hostname: 'localhost',
    port: PORT,
    path: '/api/employees',
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` }
  }, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
      console.log('Employees Status:', res.statusCode);
      try {
        const json = JSON.parse(body);
        console.log('Employees count:', json.total);
        console.log('First 5 employees:', json.data.slice(0, 5).map(e => e.name).join(', '));
      } catch (e) {
        console.log('Employees Response:', body);
      }
    });
  });
  req.on('error', (e) => {
    console.error('Employees Error:', e.message);
  });
  req.end();
}