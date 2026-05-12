import { Link, useNavigate, Outlet } from 'react-router-dom';
import useAuthStore from '../stores/authStore';

const Layout = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabels = {
    admin: '管理员',
    dept_leader: '部门领导',
    hr: '人事',
    employee: '普通员工',
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <span className="text-xl font-bold text-blue-600">HR管理系统</span>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {(user?.role === 'admin' || user?.role === 'hr') ? (
                  <Link
                    to="/dashboard"
                    className="border-transparent text-gray-500 hover:border-blue-500 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                  >
                    仪表盘
                  </Link>
                ) : (
                  <Link
                    to="/employees"
                    className="border-transparent text-gray-500 hover:border-blue-500 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                  >
                    首页
                  </Link>
                )}
                {(user?.role === 'admin' || user?.role === 'hr') && (
                  <Link
                    to="/users"
                    className="border-transparent text-gray-500 hover:border-blue-500 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                  >
                    用户管理
                  </Link>
                )}
                <Link
                  to="/employees"
                  className="border-transparent text-gray-500 hover:border-blue-500 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                >
                  员工管理
                </Link>
                {(user?.role === 'admin' || user?.role === 'hr' || user?.role === 'dept_leader') && (
                  <Link
                    to="/approvals"
                    className="border-transparent text-gray-500 hover:border-blue-500 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                  >
                    审批管理
                  </Link>
                )}
                {user?.role === 'admin' && (
                  <>
                    <Link
                      to="/departments"
                      className="border-transparent text-gray-500 hover:border-blue-500 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                    >
                      部门管理
                    </Link>
                    <Link
                      to="/data-dicts"
                      className="border-transparent text-gray-500 hover:border-blue-500 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                    >
                      数据字典
                    </Link>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center">
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-700">
                  <span className="font-medium">{user?.name}</span>
                  <span className="ml-2 text-gray-500">（{roleLabels[user?.role] || user?.role}）</span>
                </div>
                <Link
                  to="/profile"
                  className="text-gray-500 hover:text-gray-700 text-sm font-medium"
                >
                  个人中心
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-gray-700 text-sm font-medium"
                >
                  退出登录
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
