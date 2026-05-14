const Database = require('better-sqlite3');
const db = new Database('./data/example_db.sqlite');

console.log('=== Checking Database Data ===\n');

console.log('--- Departments ---');
const depts = db.prepare('SELECT * FROM departments').all();
console.log(`Total departments: ${depts.length}`);
if (depts.length > 0) {
  depts.forEach(d => console.log(`  ${d.id}: ${d.name} (parent_id: ${d.parent_id})`));
}

console.log('\n--- Users ---');
const users = db.prepare('SELECT id, name, department_id, position, level, status FROM users LIMIT 10').all();
console.log(`Total users: ${db.prepare('SELECT COUNT(*) FROM users').get().count}`);
console.log('Sample users:');
users.forEach(u => console.log(`  ${u.id}: ${u.name} (dept: ${u.department_id}, position: ${u.position}, level: ${u.level}, status: ${u.status})`));

console.log('\n--- Data Dict (position) ---');
const positions = db.prepare('SELECT * FROM data_dicts WHERE type = "position"').all();
console.log(`Total positions: ${positions.length}`);
positions.forEach(p => console.log(`  ${p.value}: ${p.label}`));

console.log('\n--- Data Dict (level) ---');
const levels = db.prepare('SELECT * FROM data_dicts WHERE type = "level"').all();
console.log(`Total levels: ${levels.length}`);
levels.forEach(l => console.log(`  ${l.value}: ${l.label}`));

console.log('\n--- User-Department Join Test ---');
const joinTest = db.prepare(`
  SELECT d.name as dept_name, COUNT(u.id) as count
  FROM departments d
  LEFT JOIN users u ON d.id = u.department_id AND u.status = "active"
  GROUP BY d.id, d.name
`).all();
console.log('Department user counts:');
joinTest.forEach(j => console.log(`  ${j.dept_name}: ${j.count} active users`));

db.close();