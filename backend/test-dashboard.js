const http = require('http');

const PORT = 3002;

async function login() {
  return new Promise((resolve) => {
    const data = JSON.stringify({ username: 'admin', password: 'Demo@2026' });
    const req = http.request({
      hostname: '127.0.0.1',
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
        const json = JSON.parse(body);
        console.log('Login successful, token obtained');
        resolve(json.token);
      });
    });
    req.write(data);
    req.end();
  });
}

async function testDashboardAPI(token) {
  console.log('\n=== Testing Dashboard APIs ===\n');
  
  const apis = [
    { name: 'Stats', path: '/api/dashboard/stats' },
    { name: 'Department Distribution', path: '/api/dashboard/department-distribution' },
    { name: 'Position Level Distribution', path: '/api/dashboard/position-level-distribution' },
    { name: 'Hire Resign Trend', path: '/api/dashboard/hire-resign-trend' }
  ];

  for (const { name, path } of apis) {
    await new Promise((resolve) => {
      const req = http.request({
        hostname: '127.0.0.1',
        port: PORT,
        path: path,
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      }, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
          try {
            const json = JSON.parse(body);
            console.log(`${name}: ${json.success ? 'PASS' : 'FAIL'}`);
            if (json.success && json.data) {
              console.log('   Data:', JSON.stringify(json.data).substring(0, 200) + '...');
            }
          } catch (e) {
            console.log(`${name}: FAIL - ${body}`);
          }
          resolve();
        });
      });
      req.end();
    });
  }
}

async function run() {
  const token = await login();
  await testDashboardAPI(token);
}

run();