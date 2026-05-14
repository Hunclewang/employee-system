const http = require('http');

async function loginAndTest() {
  const loginData = await makeRequest({
    hostname: 'localhost',
    port: 3001,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { username: 'admin', password: 'Demo@2026' });

  if (loginData.status !== 200) {
    console.error('登录失败:', loginData);
    return;
  }

  console.log('=== 登录成功 ===');
  console.log('用户:', loginData.data.user.name, '-', loginData.data.user.role);

  const token = loginData.data.token;
  const headers = { 'Authorization': `Bearer ${token}` };

  const deptResponse = await makeRequest({
    hostname: 'localhost',
    port: 3001,
    path: '/api/departments',
    method: 'GET',
    headers
  });

  console.log('\n=== 部门数据 ===');
  console.log('部门数量:', deptResponse.data.data.length);
  console.log('部门列表:', deptResponse.data.data.map(d => d.name).join(', '));

  const empResponse = await makeRequest({
    hostname: 'localhost',
    port: 3001,
    path: '/api/employees',
    method: 'GET',
    headers
  });

  console.log('\n=== 员工数据 ===');
  console.log('员工总数:', empResponse.data.total);
  console.log('前5名员工:', empResponse.data.data.slice(0, 5).map(e => e.name).join(', '));

  const activeCount = empResponse.data.data.filter(e => e.status === 'active').length;
  const resignedCount = empResponse.data.data.filter(e => e.status === 'resigned').length;
  console.log('在职:', activeCount, '| 离职:', resignedCount);

  const approvalResponse = await makeRequest({
    hostname: 'localhost',
    port: 3001,
    path: '/api/employees/approvals/history',
    method: 'GET',
    headers
  });

  console.log('\n=== 审批记录 ===');
  console.log('审批记录总数:', approvalResponse.data.total || approvalResponse.data.data?.length);
}

function makeRequest(options, data = null) {
  return new Promise((resolve) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });
    req.on('error', (e) => resolve({ status: 0, data: e.message }));
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

loginAndTest();