import { useState, useEffect } from 'react';
import api from '../utils/api';
import useAuthStore from '../stores/authStore';

const ApprovalManagement = () => {
  const [activeTab, setActiveTab] = useState('todo');
  const [todoList, setTodoList] = useState([]);
  const [myApprovals, setMyApprovals] = useState([]);
  const [historyList, setHistoryList] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentApproval, setCurrentApproval] = useState(null);
  const [actionType, setActionType] = useState('');
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    loadTodoList();
    loadMyApprovals();
    loadHistory();
  }, [activeTab]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const loadTodoList = async () => {
    try {
      const response = await api.get('/approvals/pending');
      setTodoList(response.data.data || []);
    } catch (error) {
      console.error('加载待办列表失败:', error);
    }
  };

  const loadMyApprovals = async () => {
    try {
      const response = await api.get('/approvals/my');
      setMyApprovals(response.data.data || []);
    } catch (error) {
      console.error('加载我的申请失败:', error);
    }
  };

  const loadHistory = async () => {
    try {
      const response = await api.get('/approvals/history');
      setHistoryList(response.data.data || []);
    } catch (error) {
      console.error('加载审批历史失败:', error);
    }
  };

  const showModal = (record, type) => {
    setCurrentApproval(record);
    setActionType(type);
    setComment('');
    setIsModalVisible(true);
  };

  const handleOk = async () => {
    try {
      const endpoint = actionType === 'approve' ? `/approvals/${currentApproval.id}/approve` : `/approvals/${currentApproval.id}/reject`;
      await api.put(endpoint, { comment });
      setMessage(actionType === 'approve' ? '审批通过' : '驳回成功');
      setIsModalVisible(false);
      loadTodoList();
      loadMyApprovals();
      loadHistory();
    } catch (error) {
      setMessage(error.response?.data?.error || '操作失败');
    }
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const getStatusLabel = (status) => {
    const statusMap = {
      pending: '待审批',
      manager_approved: '一级已通过',
      approved: '已通过',
      rejected: '已拒绝'
    };
    return statusMap[status] || status;
  };

  const getStatusClass = (status) => {
    const classMap = {
      pending: 'bg-yellow-100 text-yellow-800',
      manager_approved: 'bg-blue-100 text-blue-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return classMap[status] || 'bg-gray-100 text-gray-800';
  };

  const renderTable = (data, columns, showActions = false) => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead className="bg-gray-50">
          <tr>
            {columns.map(col => (
              <th key={col.key} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase border-b">
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-500">
                暂无数据
              </td>
            </tr>
          ) : (
            data.map((record) => (
              <tr key={record.id} className="hover:bg-gray-50">
                {columns.map(col => (
                  <td key={col.key} className="px-4 py-3 text-sm">
                    {col.render ? col.render(record) : record[col.dataIndex]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  const todoColumns = [
    { title: '申请人', dataIndex: 'applicant_name', key: 'applicant_name' },
    { title: '部门', dataIndex: 'department_name', key: 'department_name' },
    { title: '申请原因', dataIndex: 'reason', key: 'reason' },
    { title: '申请时间', dataIndex: 'created_at', key: 'created_at', render: (r) => r.created_at?.split('T')[0] || '' },
    { title: '状态', dataIndex: 'status', key: 'status', render: (r) => (
      <span className={`px-2 py-1 text-xs rounded-full ${getStatusClass(r.status)}`}>
        {getStatusLabel(r.status)}
      </span>
    )},
    { title: '操作', key: 'action', render: (record) => (
      <div className="flex gap-2">
        <button
          onClick={() => showModal(record, 'approve')}
          className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
        >
          通过
        </button>
        <button
          onClick={() => showModal(record, 'reject')}
          className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
        >
          驳回
        </button>
      </div>
    )}
  ];

  const myApprovalsColumns = [
    { title: '申请类型', dataIndex: 'type', key: 'type', render: () => '离职申请' },
    { title: '申请原因', dataIndex: 'reason', key: 'reason' },
    { title: '申请时间', dataIndex: 'created_at', key: 'created_at', render: (r) => r.created_at?.split('T')[0] || '' },
    { title: '状态', dataIndex: 'status', key: 'status', render: (r) => (
      <span className={`px-2 py-1 text-xs rounded-full ${getStatusClass(r.status)}`}>
        {getStatusLabel(r.status)}
      </span>
    )},
    { title: '审批意见', key: 'comments', render: (record) => (
      <div className="space-y-1">
        {record.manager_comment && <div className="text-xs text-gray-600">经理意见: {record.manager_comment}</div>}
        {record.hr_comment && <div className="text-xs text-gray-600">人事意见: {record.hr_comment}</div>}
      </div>
    )}
  ];

  const historyColumns = [
    { title: '申请人', dataIndex: 'applicant_name', key: 'applicant_name' },
    { title: '部门', dataIndex: 'department_name', key: 'department_name' },
    { title: '申请原因', dataIndex: 'reason', key: 'reason' },
    { title: '申请时间', dataIndex: 'created_at', key: 'created_at', render: (r) => r.created_at?.split('T')[0] || '' },
    { title: '状态', dataIndex: 'status', key: 'status', render: (r) => (
      <span className={`px-2 py-1 text-xs rounded-full ${getStatusClass(r.status)}`}>
        {getStatusLabel(r.status)}
      </span>
    )},
    { title: '审批人', key: 'approvers', render: (record) => (
      <div className="space-y-1">
        {record.manager_comment && <div className="text-xs text-gray-600">经理: {record.manager_name}</div>}
        {record.hr_comment && <div className="text-xs text-gray-600">人事: {record.hr_name}</div>}
      </div>
    )}
  ];

  return (
    <div className="approval-management">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">审批管理</h2>
      
      {message && (
        <div className={`mb-4 px-4 py-3 rounded ${message.includes('失败') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      <div className="flex border-b mb-4">
        {[
          { key: 'todo', label: '我的待办' },
          { key: 'my', label: '我的申请' },
          { key: 'history', label: '审批历史' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 border-b-2 font-medium text-sm ${
              activeTab === tab.key
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'todo' && renderTable(todoList, todoColumns)}
      {activeTab === 'my' && renderTable(myApprovals, myApprovalsColumns)}
      {activeTab === 'history' && renderTable(historyList, historyColumns)}

      {isModalVisible && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {actionType === 'approve' ? '审批通过' : '驳回申请'}
            </h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {actionType === 'approve' ? '审批意见' : '驳回理由'}
                {actionType === 'reject' && <span className="text-red-500">*</span>}
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                rows={3}
                placeholder={actionType === 'approve' ? '请输入审批意见（可选）' : '请输入驳回理由'}
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancel}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleOk}
                className={`px-4 py-2 text-white rounded ${
                  actionType === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {actionType === 'approve' ? '通过' : '驳回'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalManagement;