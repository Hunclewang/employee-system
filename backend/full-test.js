const http = require('http');

const PORT = 3002;
let token = '';

function login() {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ username: 'admin', password: 'Demo@2026' });
    const req = http.request({
      hostname: '127.0.0.1',
      port: PORT,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': data.length }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        const json = JSON.parse(body);
        token = json.token;
        console.log('✅ 登录成功');
        resolve(token);
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function testAPI(name, path, method = 'GET', body = null) {
  return new Promise((resolve) => {
    const options = {
      hostname: '127.0.0.1',
      port: PORT,
      path,
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.success !== false && (json.data || json.message)) {
            console.log(`✅ ${name}: PASS`);
            if (json.data && Array.isArray(json.data)) {
              console.log(`   返回 ${json.data.length} 条数据`);
            } else if (json.data && typeof json.data === 'object') {
              console.log(`   返回数据: ${JSON.stringify(json.data).substring(0, 100)}...`);
            }
            resolve(true);
          } else {
            console.log(`❌ ${name}: FAIL - ${JSON.stringify(json)}`);
            resolve(false);
          }
        } catch (e) {
          if (data.includes('success') || data.includes('data')) {
            console.log(`✅ ${name}: PASS (raw response)`);
          } else {
            console.log(`❌ ${name}: FAIL - ${data.substring(0, 100)}`);
          }
          resolve(false);
        }
      });
    });
    req.on('error', (e) => {
      console.log(`❌ ${name}: ERROR - ${e.message}`);
      resolve(false);
    });
    if (body) {
      const bodyStr = JSON.stringify(body);
      req.write(bodyStr);
    }
    req.end();
  });
}

async function runTests() {
  console.log('\n=== HR系统功能测试 ===\n');
  
  await login();
  
  console.log('\n--- 基础功能测试 ---');
  await testAPI('健康检查', '/api/health');
  await testAPI('仪表盘统计', '/api/dashboard/stats');
  await testAPI('部门分布', '/api/dashboard/department-distribution');
  await testAPI('岗位分布', '/api/dashboard/position-level-distribution');
  await testAPI('入职离职趋势', '/api/dashboard/hire-resign-trend');
  
  console.log('\n--- 用户管理测试 ---');
  await testAPI('用户列表', '/api/users');
  await testAPI('部门列表', '/api/departments');
  await testAPI('数据字典', '/api/data-dicts');
  
  console.log('\n--- 员工管理测试 ---');
  await testAPI('员工列表', '/api/employees');
  await testAPI('经理列表', '/api/employees/managers/list');
  
  console.log('\n--- 审批流程测试 ---');
  await testAPI('待办列表', '/api/approvals/pending');
  await testAPI('我的申请', '/api/approvals/my');
  await testAPI('审批历史', '/api/approvals/history');
  
  console.log('\n=== 测试完成 ===\n');
}

runTests().catch(console.error);