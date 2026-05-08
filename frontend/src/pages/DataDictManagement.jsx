import { useEffect, useState } from 'react';
import api from '../utils/api';
import { useConfirm } from '../components/ConfirmDialog';

const DataDictManagement = () => {
  const [dicts, setDicts] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDict, setEditingDict] = useState(null);
  const [formData, setFormData] = useState({
    type: 'position',
    value: '',
    label: '',
    sort_order: 0,
  });
  const [error, setError] = useState('');
  const { confirm, Dialog: ConfirmDialog } = useConfirm();

  const typeLabels = {
    position: '岗位',
    level: '级别',
  };

  useEffect(() => {
    fetchDicts();
  }, []);

  const fetchDicts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/data-dicts');
      setDicts(res.data.data);
    } catch (error) {
      console.error('Failed to fetch data dicts:', error);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = (type) => {
    setEditingDict(null);
    setFormData({ type, value: '', label: '', sort_order: 0 });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (type, dict) => {
    setEditingDict({ type, ...dict });
    setFormData({ type, value: dict.value, label: dict.label, sort_order: dict.sort_order || 0 });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingDict) {
        await api.put(`/data-dicts/${formData.type}/${formData.value}`, {
          label: formData.label,
          sort_order: formData.sort_order,
        });
      } else {
        await api.post('/data-dicts', formData);
      }
      setShowModal(false);
      fetchDicts();
    } catch (err) {
      setError(err.response?.data?.error || '操作失败');
    }
  };

  const handleDelete = async (type, value) => {
    confirm({
      title: '确认删除',
      message: '确定要删除该字典项吗？',
      onConfirm: async () => {
        try {
          await api.delete(`/data-dicts/${type}/${value}`);
          fetchDicts();
        } catch (err) {
          alert(err.response?.data?.error || '删除失败');
        }
      },
    });
  };

  const renderDictList = (type, items) => {
    return (
      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-gray-800">{typeLabels[type] || type}</h3>
          <button
            onClick={() => openCreateModal(type)}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            添加
          </button>
        </div>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">值</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">标签</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">排序</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {items && items.length > 0 ? (
                items.map((item) => (
                  <tr key={item.value} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm text-gray-900">{item.value}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{item.label}</td>
                    <td className="px-4 py-2 text-sm text-gray-500">{item.sort_order}</td>
                    <td className="px-4 py-2 text-sm">
                      <button
                        onClick={() => openEditModal(type, item)}
                        className="text-blue-600 hover:text-blue-800 mr-3"
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => handleDelete(type, item.value)}
                        className="text-red-600 hover:text-red-800"
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-4 py-4 text-center text-gray-500">暂无数据</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">数据字典</h1>

      {loading ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">加载中...</div>
      ) : (
        <div>
          {Object.keys(dicts).map((type) => renderDictList(type, dicts[type]))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editingDict ? '编辑字典项' : '添加字典项'}
            </h2>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">类型</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    disabled={!!editingDict}
                  >
                    <option value="position">岗位</option>
                    <option value="level">级别</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">值 *</label>
                  <input
                    type="text"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    disabled={!!editingDict}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">标签 *</label>
                  <input
                    type="text"
                    value={formData.label}
                    onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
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

export default DataDictManagement;
