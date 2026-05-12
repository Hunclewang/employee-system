import { useEffect, useState } from 'react';
import api from '../utils/api';
import useAuthStore from '../stores/authStore';

const ApprovalManagement = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('pending');
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [comment, setComment] = useState('');
  const [searchForm, setSearchForm] = useState({ applicant_name: '', status: '' });

  const tabs = [
    { key: 'pending', label: '我的待办', visible: user.role === 'admin' || user.role === 'hr' || user.role === 'dept_leader' },
    { key: 'my', label: '我的申请', visible: true },
    { key: 'history', label: '审批历史', visible: user.role === 'admin' || user.role === 'hr' },
  ].filter(tab => tab.visible);

  useEffect(() => {
    fetchApprovals();
  }, [activeTab, searchForm]);

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      let url = '';
      let params = {};
      
      switch (activeTab) {
        case 'pending':
          url = '/employees/approvals/pending';
          break;
        case 'my':
          url = '/employees/approvals/my';
          params = { status: searchForm.status || undefined };
          break;
        case 'history':
          url = '/employees/approvals/history';
          params = { 
            applicant_name: searchForm.applicant_name || undefined, 
            status: searchForm.status || undefined 
          };
          break;
        default:
          url = '/employees/approvals/pending';
      }
      
      const res = await api.get(url, { params });
      setApprovals(res.data.data);
    } catch (error) {
      console.error('Failed to fetch approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (approvalId) => {
    try {
      if (!approvalId) {
        alert('请选择要审批的申请');
        return;
      }
      const response = await api.post(`/employees/approvals/${approvalId}/action`, { action: 'approve', comment });
      setShowDetailModal(false);
      setSelectedApproval(null);
      setComment('');
      alert(response.data.message || '审批已通过');
      setTimeout(() => fetchApprovals(), 500);
    } catch (error) {
      alert(error.response?.data?.error || '操作失败');
    }
  };

  const handleReject = async (approvalId) => {
    try {
      if (!approvalId) {
        alert('请选择要审批的申请');
        return;
      }
      const response = await api.post(`/employees/approvals/${approvalId}/action`, { action: 'reject', comment });
      setShowDetailModal(false);
      setSelectedApproval(null);
      setComment('');
      alert(response.data.message || '审批已拒绝');
      setTimeout(() => fetchApprovals(), 500);
    } catch (error) {
      alert(error.response?.data?.error || '操作失败');
    }
  };

  const openDetailModal = async (approval) => {
    try {
      const res = await api.get(`/employees/approvals/${approval.id}`);
      setSelectedApproval(res.data.data);
      setComment('');
      setShowDetailModal(true);
    } catch (error) {
      console.error('Failed to get approval detail:', error);
    }
  };

  const canApprove = (approval) => {
    if (user.role === 'admin') return true;
    if (user.role === 'hr' && user.id === approval.hr_id) return true;
    if (user.role === 'dept_leader' && user.id === approval.manager_id) return true;
    return false;
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending': return '待审批';
      case 'manager_approved': return '一级已通过';
      case 'approved': return '已通过';
      case 'rejected': return '已拒绝';
      default: return status;
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'manager_approved': return 'bg-blue-100 text-blue-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">审批管理</h1>

      <div className="flex gap-2 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'history' && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm text-gray-600 mb-1">申请人姓名</label>
              <input
                type="text"
                value={searchForm.applicant_name}
                onChange={(e) => setSearchForm({ ...searchForm, applicant_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="请输入申请人姓名"
              />
            </div>
            <div className="w-40">
              <label className="block text-sm text-gray-600 mb-1">状态</label>
              <select
                value={searchForm.status}
                onChange={(e) => setSearchForm({ ...searchForm, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">全部</option>
                <option value="pending">待审批</option>
                <option value="manager_approved">一级已通过</option>
                <option value="approved">已通过</option>
                <option value="rejected">已拒绝</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'my' && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex gap-4">
            <div className="w-40">
              <label className="block text-sm text-gray-600 mb-1">状态</label>
              <select
                value={searchForm.status}
                onChange={(e) => setSearchForm({ ...searchForm, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">全部</option>
                <option value="pending">待审批</option>
                <option value="manager_approved">一级已通过</option>
                <option value="approved">已通过</option>
                <option value="rejected">已拒绝</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b">
          <span className="text-gray-700">
            {activeTab === 'pending' && '待审批列表'}
            {activeTab === 'my' && '我的申请'}
            {activeTab === 'history' && '审批历史'}
          </span>
          <span className="ml-2 px-2 py-0.5 bg-yellow-100 text-yellow-800 text-sm rounded-full">
            {approvals.length} 条记录
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">申请人</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">部门</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">申请类型</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">申请原因</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">审批人</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">申请时间</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-500">加载中...</td>
                </tr>
              ) : approvals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-500">暂无记录</td>
                </tr>
              ) : (
                approvals.map((approval, index) => {
                  const appr = {
                    id: approval.id || `appr-${index}`,
                    applicant_name: approval.applicant_name || '-',
                    department_name: approval.department_name || '-',
                    type: approval.type || 'resign',
                    reason: approval.reason || '-',
                    manager_name: approval.manager_name || '-',
                    hr_name: approval.hr_name || '-',
                    status: approval.status || 'pending',
                    created_at: approval.created_at,
                    manager_id: approval.manager_id,
                    hr_id: approval.hr_id,
                    ...approval
                  };
                  return (
                    <tr key={`appr-${appr.id}-${index}`} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">{appr.applicant_name}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{appr.department_name}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
                          {appr.type === 'resign' ? '离职申请' : appr.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">{appr.reason}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {appr.manager_name !== '-' && (
                          <div className="text-xs text-gray-500">部门领导: {appr.manager_name}</div>
                        )}
                        {appr.hr_name !== '-' && (
                          <div className="text-xs text-gray-500">人事: {appr.hr_name}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusClass(appr.status)}`}>
                          {getStatusLabel(appr.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {appr.created_at ? new Date(appr.created_at).toLocaleString() : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <button
                          onClick={() => openDetailModal(appr)}
                          className="text-blue-600 hover:text-blue-800 mr-2"
                        >
                          查看详情
                        </button>
                        {activeTab === 'pending' && appr.status === 'pending' && canApprove(appr) && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedApproval(appr);
                                setComment('');
                                setShowDetailModal(true);
                              }}
                              className="text-green-600 hover:text-green-800 mr-2"
                            >
                              审批
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showDetailModal && selectedApproval && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">审批详情</h2>
            <div className="space-y-4">
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">申请人</span>
                <span className="text-gray-800">{selectedApproval.applicant_name}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">部门</span>
                <span className="text-gray-800">{selectedApproval.department_name || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">申请类型</span>
                <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
                  {selectedApproval.type === 'resign' ? '离职申请' : selectedApproval.type}
                </span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">申请原因</span>
                <span className="text-gray-800">{selectedApproval.reason || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">部门领导</span>
                <span className="text-gray-800">{selectedApproval.manager_name || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">人事</span>
                <span className="text-gray-800">{selectedApproval.hr_name || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">申请时间</span>
                <span className="text-gray-800">
                  {selectedApproval.created_at ? new Date(selectedApproval.created_at).toLocaleString() : '-'}
                </span>
              </div>
              <div className="flex border-b pb-2">
                <span className="w-24 text-gray-500">状态</span>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusClass(selectedApproval.status)}`}>
                  {getStatusLabel(selectedApproval.status)}
                </span>
              </div>
              {selectedApproval.manager_comment && (
                <div className="flex border-b pb-2">
                  <span className="w-24 text-gray-500">领导意见</span>
                  <span className="text-gray-800">{selectedApproval.manager_comment}</span>
                </div>
              )}
              {selectedApproval.hr_comment && (
                <div className="flex border-b pb-2">
                  <span className="w-24 text-gray-500">人事意见</span>
                  <span className="text-gray-800">{selectedApproval.hr_comment}</span>
                </div>
              )}

              {selectedApproval.status === 'pending' && canApprove(selectedApproval) && (
                <div className="border-b pb-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">审批意见（可选）</label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows="3"
                    placeholder="请输入审批意见..."
                  />
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 border rounded-md hover:bg-gray-50"
              >
                关闭
              </button>
              {selectedApproval.status === 'pending' && canApprove(selectedApproval) && (
                <>
                  <button
                    onClick={() => handleReject(selectedApproval.id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    拒绝
                  </button>
                  <button
                    onClick={() => handleApprove(selectedApproval.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    同意
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalManagement;
