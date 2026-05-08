import { useEffect, useState } from 'react';
import api from '../utils/api';
import useAuthStore from '../stores/authStore';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    departments: 0,
  });
  const [loading, setLoading] = useState(true);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, deptsRes] = await Promise.all([
          api.get('/users'),
          api.get('/departments'),
        ]);
        setStats({
          totalUsers: usersRes.data.total,
          activeUsers: usersRes.data.data.filter((u) => u.status === 'active').length,
          departments: deptsRes.data.data.length,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">欢迎回来，{user?.name}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm font-medium">总用户数</div>
          <div className="text-3xl font-bold text-gray-800 mt-2">{stats.totalUsers}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm font-medium">在职用户</div>
          <div className="text-3xl font-bold text-green-600 mt-2">{stats.activeUsers}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-gray-500 text-sm font-medium">部门数量</div>
          <div className="text-3xl font-bold text-blue-600 mt-2">{stats.departments}</div>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">快捷操作</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(user?.role === 'admin' || user?.role === 'hr') && (
            <a
              href="/users"
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center"
            >
              <div className="text-blue-600 text-xl mb-2">👥</div>
              <div className="text-sm font-medium text-gray-700">用户管理</div>
            </a>
          )}
          {user?.role === 'admin' && (
            <>
              <a
                href="/departments"
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center"
              >
                <div className="text-green-600 text-xl mb-2">🏢</div>
                <div className="text-sm font-medium text-gray-700">部门管理</div>
              </a>
              <a
                href="/data-dicts"
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center"
              >
                <div className="text-purple-600 text-xl mb-2">📋</div>
                <div className="text-sm font-medium text-gray-700">数据字典</div>
              </a>
            </>
          )}
          <a
            href="/profile"
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-center"
          >
            <div className="text-orange-600 text-xl mb-2">👤</div>
            <div className="text-sm font-medium text-gray-700">个人中心</div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
