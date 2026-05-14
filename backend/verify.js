const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, './db/hr-system.db');

const verifyData = async () => {
  const SQL = await initSqlJs();
  
  if (!fs.existsSync(dbPath)) {
    console.error('数据库文件不存在');
    return;
  }
  
  const fileBuffer = fs.readFileSync(dbPath);
  const db = new SQL.Database(fileBuffer);
  
  console.log('=== 数据库数据验证 ===\n');
  
  const deptResult = db.exec("SELECT COUNT(*) as count FROM departments");
  console.log(`部门数量: ${deptResult[0].values[0][0]}`);
  
  const deptList = db.exec("SELECT id, name FROM departments");
  console.log('\n部门列表:');
  deptList[0].values.forEach(row => {
    console.log(`  ${row[0]}. ${row[1]}`);
  });
  
  const userResult = db.exec("SELECT COUNT(*) as count FROM users");
  console.log(`\n员工总数: ${userResult[0].values[0][0]}`);
  
  const activeResult = db.exec("SELECT COUNT(*) as count FROM users WHERE status = 'active'");
  console.log(`在职员工: ${activeResult[0].values[0][0]}`);
  
  const pendingResult = db.exec("SELECT COUNT(*) as count FROM users WHERE status = 'pending_resign'");
  console.log(`待离职: ${pendingResult[0].values[0][0]}`);
  
  const resignedResult = db.exec("SELECT COUNT(*) as count FROM users WHERE status = 'resigned'");
  console.log(`已离职: ${resignedResult[0].values[0][0]}`);
  
  const adminResult = db.exec("SELECT username, name, role FROM users WHERE role IN ('admin', 'hr', 'dept_leader')");
  console.log('\n管理员账号:');
  adminResult[0].values.forEach(row => {
    console.log(`  ${row[0]} - ${row[1]} (${row[2]})`);
  });
  
  const approvalResult = db.exec("SELECT COUNT(*) as count FROM approvals");
  console.log(`\n审批记录总数: ${approvalResult[0].values[0][0]}`);
  
  const pendingApproval = db.exec("SELECT COUNT(*) as count FROM approvals WHERE status = 'pending'");
  console.log(`待审批: ${pendingApproval[0].values[0][0]}`);
  
  const approvedApproval = db.exec("SELECT COUNT(*) as count FROM approvals WHERE status = 'approved'");
  console.log(`已通过: ${approvedApproval[0].values[0][0]}`);
  
  db.close();
  
  console.log('\n=== 自检结果 ===');
  const checkDept = deptResult[0].values[0][0] === 5 ? '✓' : '✗';
  const checkUser = userResult[0].values[0][0] === 21 ? '✓' : '✗';
  const checkApproval = approvalResult[0].values[0][0] === 2 ? '✓' : '✗';
  
  console.log(`${checkDept} 部门数量正确 (5个)`);
  console.log(`${checkUser} 员工数量正确 (21名)`);
  console.log(`${checkApproval} 审批记录正确 (2条)`);
  
  if (checkDept === '✓' && checkUser === '✓' && checkApproval === '✓') {
    console.log('\n✓ 所有数据验证通过！');
  } else {
    console.log('\n✗ 数据验证未通过');
  }
};

verifyData().catch(err => {
  console.error('验证失败:', err);
});