const http = require('http');

function testLogin() {
  const data = JSON.stringify({ username: 'admin', password: 'Demo@2026' });
  
  const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };

  const req = http.request(options, (res) => {
    console.log('Status:', res.statusCode);
    console.log('Headers:', JSON.stringify(res.headers));
    
    let body = '';
    res.on('data', (chunk) => {
      body += chunk;
    });
    
    res.on('end', () => {
      console.log('Body:', body);
      try {
        const json = JSON.parse(body);
        if (json.token) {
          testEmployees(json.token);
        }
      } catch (e) {
        console.error('Parse error:', e.message);
      }
    });
  });

  req.on('error', (e) => {
    console.error('Request error:', e.message);
  });

  req.write(data);
  req.end();
}

function testEmployees(token) {
  const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/employees',
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  };

  const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
      console.log('\nEmployees:', body);
    });
  });
  req.on('error', (e) => console.error('Employees error:', e.message));
  req.end();
}

testLogin();