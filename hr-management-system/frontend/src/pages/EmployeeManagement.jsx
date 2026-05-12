import { useEffect, useState, useRef } from 'react';
import api from '../utils/api';
import { useConfirm } from '../components/ConfirmDialog';
import useAuthStore from '../stores/authStore';
import * as XLSX from 'xlsx';

const EmployeeManagement = () => {
  const { user } = useAuthStore();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [levels, setLevels] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0 });
  const [searchForm, setSearchForm] = useState({ name: '', department_id: '', status: [] });
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState([]);
  const [showResignModal, setShowResignModal] = useState(false);
  const [resignEmployee, setResignEmployee] = useState(null);
  const [resignReason, setResignReason] = useState('');
  const fileInputRef = useRef(null);
  
  const { confirm, Dialog: ConfirmDialog } = useConfirm();

  const [formData, setFormData] = useState({
    name: '',
    employee_id: '',
    gender: '',
    department_id: '',
    manager_id: '',
    position: '',
    level: '',
    hire_date: '',
    phone: '',
    email: '',
  });
  const [error, setError] = useState('');

  const statusOptions = [
    { value: 'active', label: '在职' },
    { value: 'inactive', label: '停用' },
    { value: 'resigned', label: '离职' },
  ];

  useEffect(() => {
    fetchDepartments();
    fetchDataDicts();
    fetchManagers();
    fetchEmployees();
  }, [pagination.page, pagination.pageSize]);

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data.data);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  const fetchDataDicts = async () => {
    try {
      const res = await api.get('/data-dicts');
      setPositions(res.data.data.position || []);
      setLevels(res.data.data.level || []);
    } catch (error) {
      console.error('Failed to fetch data dicts:', error);
    }
  };

  const fetchManagers = async () => {
    try {
      const res = await api.get('/employees/managers/list');
      setManagers(res.data.data);
    } catch (error) {
      console.error('Failed to fetch managers:', error);
    }
  };

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: searchForm.name,
        department_id: searchForm.department_id,
        status: searchForm.status.length > 0 ? searchForm.status.join(',') : undefined,
      };
      const res = await api.get('/employees', { params });
      setEmployees(res.data.data);
      setPagination((prev) => ({ ...prev, total: res.data.total }));
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, page: 1 }));
    fetchEmployees();
  };

  const handleReset = () => {
    setSearchForm({ name: '', department_id: '', status: [] });
    setPagination((prev) => ({ ...prev, page: 1 }));
    fetchEmployees();
  };

  const toggleStatusFilter = (status) => {
    setSearchForm((prev) => {
      const newStatus = prev.status.includes(status)
        ? prev.status.filter((s) => s !== status)
        : [...prev.status, status];
      return { ...prev, status: newStatus };
    });
  };

  const openCreateModal = () => {
    setEditingEmployee(null);
    setFormData({
      name: '',
      employee_id: '',
      gender: '',
      department_id: '',
      manager_id: '',
      position: '',
      level: '',
      hire_date: '',
      phone: '',
      email: '',
    });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name || '',
      employee_id: employee.employee_id || '',
      gender: employee.gender || '',
      department_id: employee.department_id || '',
      manager_id: employee.manager_id || '',
      position: employee.position || '',
      level: employee.level || '',
      hire_date: employee.hire_date ? new Date(employee.hire_date).toISOString().split('T')[0] : '',
      phone: employee.phone || '',
      email: employee.email || '',
    });
    setError('');
    setShowModal(true);
  };

  const openDetailModal = async (employee) => {
    try {
      const res = await api.get(`/employees/${employee.id}`);
      setSelectedEmployee({ ...res.data.employee, approvals: res.data.approvals || [] });
      setShowDetailModal(true);
    } catch (error) {
      console.error('Failed to get employee detail:', error);
      setSelectedEmployee({ ...employee, approvals: [] });
      setShowDetailModal(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name) {
      setError('姓名不能为空');
      return;
    }

    if (!formData.department_id) {
      setError('部门不能为空');
      return;
    }

    if (formData.phone && !/^1[3-9]\d{9}$/.test(formData.phone)) {
      setError('手机号格式不正确');
      return;
    }

    try {
      if (editingEmployee) {
        await api.put(`/employees/${editingEmployee.id}`, formData);
      } else {
        await api.post('/employees', formData);
      }
      setShowModal(false);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.error || '操作失败');
    }
  };

  const handleResign = (employee) => {
    const safeEmployee = {
      id: employee.id,
      name: employee.name || '未知',
      department_name: employee.department_name || '-',
      employee_id: employee.employee_id || '-',
      ...employee
    };
    setResignEmployee(safeEmployee);
    setResignReason('');
    setShowResignModal(true);
  };

  const handleResignSubmit = async () => {
    try {
      if (!resignEmployee || !resignEmployee.id) {
        alert('请选择要提交离职申请的员工');
        return;
      }
      await api.post(`/employees/${resignEmployee.id}/resign`, { reason: resignReason });
      setShowResignModal(false);
      setResignEmployee(null);
      setResignReason('');
      fetchEmployees();
      alert('离职申请已提交，请等待审批');
    } catch (err) {
      alert(err.response?.data?.error || '操作失败');
    }
  };

  const handleExport = async () => {
    try {
      let dataToExport;
      
      if (selectedEmployeeIds.length > 0) {
        dataToExport = employees.filter(e => selectedEmployeeIds.includes(e.id));
      } else {
        const params = {
          name: searchForm.name,
          department_id: searchForm.department_id,
          status: searchForm.status.length > 0 ? searchForm.status.join(',') : undefined,
        };
        const res = await api.get('/employees/export', { params });
        dataToExport = res.data.data;
      }
      
      const headers = ['姓名', '工号', '性别', '部门', '岗位', '级别', '直属上级', '手机', '入职时间', '状态', '邮箱'];
      const rows = dataToExport.map((e) => ({
        '姓名': e.name,
        '工号': e.employee_id || '-',
        '性别': e.gender || '-',
        '部门': e.department_name || '-',
        '岗位': e.position_label || '-',
        '级别': e.level_label || '-',
        '直属上级': e.manager_name || '-',
        '手机': e.phone || '-',
        '入职时间': e.hire_date ? new Date(e.hire_date).toLocaleDateString() : '-',
        '状态': e.status_label || '-',
        '邮箱': e.email || '-',
      }));

      const worksheet = XLSX.utils.json_to_sheet(rows, { header: headers });
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, '员工列表');
      
      XLSX.writeFile(workbook, `员工列表_${new Date().toLocaleDateString()}.xlsx`);
    } catch (err) {
      alert(err.response?.data?.error || '导出失败');
    }
  };

  const toggleSelectAll = () => {
    if (selectedEmployeeIds.length === employees.length) {
      setSelectedEmployeeIds([]);
    } else {
      setSelectedEmployeeIds(employees.map((e, index) => e.id || `temp-${index}`));
    }
  };

  const toggleSelect = (id) => {
    setSelectedEmployeeIds(prev => 
      prev.includes(id) ? prev.filter(eid => eid !== id) : [...prev, id]
    );
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        const headers = ['姓名', '工号', '性别', '部门', '岗位', '级别', '直属上级ID', '手机', '入职时间', '邮箱'];
        const dataToImport = jsonData.map((row, index) => {
          const mappedRow = {};
          headers.forEach((header) => {
            const value = row[header];
            mappedRow[header] = value !== undefined && value !== null ? String(value).trim() : '';
          });
          return { ...mappedRow, rowIndex: index + 2 };
        });

        const res = await api.post('/employees/import', { data: dataToImport });
        setImportResult(res.data);
      } catch (err) {
        alert(err.response?.data?.error || '导入失败');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const downloadTemplate = () => {
    const headers = ['姓名', '工号', '性别', '部门', '岗位', '级别', '直属上级ID', '手机', '入职时间', '邮箱'];
    const example = {
      '姓名': '张三',
      '工号': 'EMP2401001',
      '性别': 'male',
      '部门': '技术部',
      '岗位': 'dev',
      '级别': 'l1',
      '直属上级ID': '',
      '手机': '13800138000',
      '入职时间': '2024-01-01',
      '邮箱': 'zhangsan@example.com',
    };

    const worksheet = XLSX.utils.json_to_sheet([example], { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '员工导入模板');
    
    XLSX.writeFile(workbook, '员工导入模板.xlsx');
  };

  const canExport = user.role === 'admin' || user.role === 'hr';

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">员工管理</h1>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
            <input
              type="text"
              value={searchForm.name}
              onChange={(e) => setSearchForm({ ...searchForm, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="模糊搜索"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">部门</label>
            <select
              value={searchForm.department_id}
              onChange={(e) => setSearchForm({ ...searchForm, department_id: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">全部</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => toggleStatusFilter(opt.value)}
                  className={`px-3 py-1 rounded-full text-sm ${
                    searchForm.status.includes(opt.value)
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              搜索
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
            >
              重置
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b flex justify-between items-center">
          <span className="text-gray-700">共 {pagination.total} 条记录</span>
          <div className="flex gap-2">
            {canExport && (
              <>
                <button
                  onClick={downloadTemplate}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  下载模板
                </button>
                <button
                  onClick={() => setShowImportModal(true)}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700"
                >
                  批量导入
                </button>
                <button
                  onClick={handleExport}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
                >
                  导出Excel
                </button>
              </>
            )}
            {(user.role === 'admin' || user.role === 'hr') && (
              <button
                onClick={openCreateModal}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                新增员工
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {canExport && (
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    <input
                      type="checkbox"
                      checked={selectedEmployeeIds.length === employees.length && employees.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                )}
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">工号</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">姓名</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">性别</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">部门</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">岗位</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">级别</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">直属上级</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">手机</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">入职时间</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={canExport ? 12 : 11} className="px-4 py-8 text-center text-gray-500">加载中...</td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={canExport ? 12 : 11} className="px-4 py-8 text-center text-gray-500">暂无数据</td>
                </tr>
              ) : (
                employees.map((emp, index) => {
                  const employee = {
                    id: emp.id || `temp-${index}`,
                    employee_id: emp.employee_id || '-',
                    name: emp.name || '未知',
                    gender_label: emp.gender_label || '-',
                    department_name: emp.department_name || '-',
                    position_label: emp.position_label || '-',
                    level_label: emp.level_label || '-',
                    manager_name: emp.manager_name || '-',
                    phone: emp.phone || '-',
                    hire_date: emp.hire_date,
                    status: emp.status || 'active',
                    status_label: emp.status_label || '-',
                    ...emp
                  };
                  return (
                    <tr key={`emp-${employee.id}-${index}`} className="hover:bg-gray-50">
                      {canExport && (
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedEmployeeIds.includes(employee.id)}
                            onChange={() => toggleSelect(employee.id)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                        </td>
                      )}
                      <td className="px-4 py-3 text-sm text-gray-900">{String(employee.employee_id)}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 cursor-pointer text-blue-600 hover:text-blue-800">
                        <button onClick={() => openDetailModal(employee)}>{employee.name}</button>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">{employee.gender_label}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{employee.department_name}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{employee.position_label}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{employee.level_label}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{employee.manager_name}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{employee.phone}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {employee.hire_date ? new Date(employee.hire_date).toLocaleDateString() : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          employee.status === 'active' ? 'bg-green-100 text-green-800' :
                          employee.status === 'inactive' ? 'bg-gray-100 text-gray-800' :
                          employee.status === 'pending_resign' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {employee.status_label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {(user.role === 'admin' || user.role === 'hr') && (
                          <button
                            onClick={() => openEditModal(employee)}
                            className="text-blue-600 hover:text-blue-800 mr-2"
                          >
                            编辑
                          </button>
                        )}
                        <button
                          onClick={() => openDetailModal(employee)}
                          className="text-gray-600 hover:text-gray-800 mr-2"
                        >
                          查看
                        </button>
                        {employee.status !== 'resigned' && (
                          <button
                            onClick={() => handleResign(employee)}
                            className={`${
                              user.role === 'admin' || user.role === 'hr'
                                ? 'text-red-600 hover:text-red-800'
                                : 'text-orange-600 hover:text-orange-800'
                            }`}
                          >
                            {user.role === 'admin' || user.role === 'hr' ? '离职' : '申请离职'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pagination.total > pagination.pageSize && (
          <div className="p-4 border-t flex justify-center gap-2">
            <button
              onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
              disabled={pagination.page === 1}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              上一页
            </button>
            <span className="px-3 py-1">
              第 {pagination.page} / {Math.ceil(pagination.total / pagination.pageSize)} 页
            </span>
            <button
              onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
              disabled={pagination.page >= Math.ceil(pagination.total / pagination.pageSize)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              下一页
            </button>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editingEmployee ? '编辑员工' : '新增员工'}</h2>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">工号</label>
                  <input
                    type="text"
                    value={formData.employee_id}
                    onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="自动生成或手动输入"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">姓名 *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">性别</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">请选择</option>
                    <option value="male">男</option>
                    <option value="female">女</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">部门 *</label>
                  <select
                    value={formData.department_id}
                    onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  >
                    <option value="">请选择</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">直属上级</label>
                  <select
                    value={formData.manager_id}
                    onChange={(e) => setFormData({ ...formData, manager_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">请选择</option>
                    {managers.map((mgr) => (
                      <option key={mgr.id} value={mgr.id}>
                        {mgr.name} ({mgr.department_name})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">岗位</label>
                  <select
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">请选择</option>
                    {positions.map((pos) => (
                      <option key={pos.value} value={pos.value}>
                        {pos.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">级别</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">请选择</option>
                    {levels.map((lvl) => (
                      <option key={lvl.value} value={lvl.value}>
                        {lvl.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">入职时间</label>
                  <input
                    type="date"
                    value={formData.hire_date}
                    onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">手机</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="1xx-xxxx-xxxx"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-md hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetailModal && selectedEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">员工详情</h2>
            <div className="space-y-4">
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">工号</span>
                <span className="text-gray-800">{selectedEmployee.employee_id || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">姓名</span>
                <span className="text-gray-800">{selectedEmployee.name}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">性别</span>
                <span className="text-gray-800">{selectedEmployee.gender_label}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">部门</span>
                <span className="text-gray-800">{selectedEmployee.department_name || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">岗位</span>
                <span className="text-gray-800">{selectedEmployee.position_label || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">级别</span>
                <span className="text-gray-800">{selectedEmployee.level_label || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">直属上级</span>
                <span className="text-gray-800">{selectedEmployee.manager_name || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">手机</span>
                <span className="text-gray-800">{selectedEmployee.phone || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">邮箱</span>
                <span className="text-gray-800">{selectedEmployee.email || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">入职时间</span>
                <span className="text-gray-800">
                  {selectedEmployee.hire_date ? new Date(selectedEmployee.hire_date).toLocaleDateString() : '-'}
                </span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">状态</span>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  selectedEmployee.status === 'active' ? 'bg-green-100 text-green-800' :
                  selectedEmployee.status === 'inactive' ? 'bg-gray-100 text-gray-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {selectedEmployee.status_label}
                </span>
              </div>
              
              <div className="border-b pb-2">
                <h3 className="font-semibold text-gray-700 mb-2">审批历史</h3>
                {selectedEmployee.approvals && selectedEmployee.approvals.length > 0 ? (
                  <div className="space-y-2">
                    {selectedEmployee.approvals.map((approval) => (
                      <div key={approval.id} className="bg-gray-50 p-3 rounded">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            {approval.type === 'resign' ? '离职申请' : approval.type}
                          </span>
                          <span className={`px-2 py-0.5 text-xs rounded-full ${
                            approval.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            approval.status === 'approved' ? 'bg-green-100 text-green-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {approval.status === 'pending' ? '待审批' :
                             approval.status === 'approved' ? '已通过' : '已拒绝'}
                          </span>
                        </div>
                        {approval.reason && (
                          <div className="text-sm text-gray-500 mt-1">
                            原因：{approval.reason}
                          </div>
                        )}
                        <div className="text-xs text-gray-400 mt-1">
                          {approval.created_at ? new Date(approval.created_at).toLocaleString() : '-'}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-500 text-sm">暂无审批记录</div>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">批量导入员工</h2>
            
            {importResult ? (
              <div className="space-y-4">
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                  导入完成：成功 {importResult.success} 条，失败 {importResult.failed} 条
                </div>
                {importResult.errors && importResult.errors.length > 0 && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-h-40 overflow-y-auto">
                    <div className="font-bold mb-2">失败原因：</div>
                    {importResult.errors.map((err, i) => (
                      <div key={i} className="text-sm">{err}</div>
                    ))}
                  </div>
                )}
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => {
                      setImportResult(null);
                      setShowImportModal(false);
                      fetchEmployees();
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    确定
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-gray-100 border border-gray-300 px-4 py-3 rounded text-sm">
                  <p>请先下载模板，填写员工信息后上传</p>
                  <p className="mt-1">注意：工号重复会跳过，部门不存在会跳过</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-md hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  点击选择Excel/CSV文件
                </button>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setShowImportModal(false)}
                    className="px-4 py-2 border rounded-md hover:bg-gray-50"
                  >
                    取消
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showResignModal && resignEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">申请离职</h2>
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded">
                <p className="text-gray-700">申请人：{resignEmployee.name}</p>
                <p className="text-gray-500 text-sm">部门：{resignEmployee.department_name || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">离职原因（可选）</label>
                <textarea
                  value={resignReason}
                  onChange={(e) => setResignReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows="4"
                  placeholder="请输入离职原因..."
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowResignModal(false)}
                  className="px-4 py-2 border rounded-md hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={handleResignSubmit}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  提交申请
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog />
    </div>
  );
};

export default EmployeeManagement;
