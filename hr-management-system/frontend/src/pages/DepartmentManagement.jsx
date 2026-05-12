import { useEffect, useState } from 'react';
import api from '../utils/api';
import { useConfirm } from '../components/ConfirmDialog';

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    parent_id: '',
    sort_order: 0,
  });
  const [error, setError] = useState('');
  const { confirm, Dialog: ConfirmDialog } = useConfirm();

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/departments');
      setDepartments(res.data.data);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    } finally {
      setLoading(false);
    }
  };

  const buildTree = (data, parentId = null) => {
    return data
      .filter((dept) => dept.parent_id === parentId)
      .map((dept) => ({
        ...dept,
        children: buildTree(data, dept.id),
      }));
  };

  const openCreateModal = (parentId = null) => {
    setEditingDept(null);
    setFormData({ name: '', parent_id: parentId || '', sort_order: 0 });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      parent_id: dept.parent_id || '',
      sort_order: dept.sort_order || 0,
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingDept) {
        await api.put(`/departments/${editingDept.id}`, formData);
      } else {
        await api.post('/departments', formData);
      }
      setShowModal(false);
      fetchDepartments();
    } catch (err) {
      setError(err.response?.data?.error || '操作失败');
    }
  };

  const handleDelete = async (deptId) => {
    confirm({
      title: '确认删除',
      message: '确定要删除该部门吗？',
      onConfirm: async () => {
        try {
          await api.delete(`/departments/${deptId}`);
          fetchDepartments();
        } catch (err) {
          alert(err.response?.data?.error || '删除失败');
        }
      },
    });
  };

  const renderTree = (depts, level = 0, parentIndex = '') => {
    return depts.map((dept, index) => {
      const nodeId = dept.id || `dept-${parentIndex}-${index}`;
      const safeDept = {
        id: nodeId,
        name: dept.name || '未命名部门',
        parent_name: dept.parent_name,
        children: dept.children || [],
        ...dept
      };
      return (
        <div key={nodeId} className="ml-4">
          <div className="flex items-center justify-between py-2 px-3 hover:bg-gray-50 border-b">
            <div className="flex items-center">
              <span className="text-gray-400 mr-2">{'─'.repeat(level)}</span>
              <span className="font-medium text-gray-800">{safeDept.name}</span>
              {safeDept.parent_name && (
                <span className="ml-2 text-sm text-gray-500">({safeDept.parent_name})</span>
              )}
            </div>
            <div className="flex gap-2">
              {level === 0 && (
                <button
                  onClick={() => openCreateModal(safeDept.id)}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  添加子部门
                </button>
              )}
              <button
                onClick={() => openEditModal(safeDept)}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                编辑
              </button>
              <button
                onClick={() => handleDelete(safeDept.id)}
                className="text-sm text-red-600 hover:text-red-800"
              >
                删除
              </button>
            </div>
          </div>
          {safeDept.children.length > 0 && renderTree(safeDept.children, level + 1, `${parentIndex}-${index}`)}
        </div>
      );
    });
  };

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">部门管理</h1>
        <button
          onClick={() => openCreateModal(null)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          添加部门
        </button>
      </div>

      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="p-8 text-center text-gray-500">加载中...</div>
        ) : departments.length === 0 ? (
          <div className="p-8 text-center text-gray-500">暂无部门数据</div>
        ) : (
          <div className="divide-y divide-gray-200">
            {renderTree(buildTree(departments))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editingDept ? '编辑部门' : '添加部门'}
            </h2>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">部门名称 *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">上级部门</label>
                  <select
                    value={formData.parent_id}
                    onChange={(e) => setFormData({ ...formData, parent_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">无（顶级部门）</option>
                    {departments
                      .filter((d) => !editingDept || d.id !== editingDept.id)
                      .map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">排序</label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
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

      <ConfirmDialog />
    </div>
  );
};

export default DepartmentManagement;
