import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard,
  Database,
  Upload,
  Shield,
  Users,
  Settings,
  Activity,
  Truck,
  Brain,
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const { user } = useAuth();

  const navigationItems = [
    { name: '總覽儀表板', href: '/', icon: LayoutDashboard },
    { name: '供應鏈監控', href: '/supply-chain', icon: Truck },
    { name: 'AI 應急規劃', href: '/contingency', icon: Brain },
    { name: '資料集管理', href: '/datasets', icon: Database },
    { name: '上傳資料', href: '/upload', icon: Upload },
    { name: '存取請求', href: '/access-requests', icon: Shield },
    ...(user?.role === 'admin' ? [{ name: '使用者管理', href: '/users', icon: Users }] : []),
  ];

  return (
    <div className="flex flex-col w-64 bg-white shadow-lg">
      <div className="flex items-center justify-center h-16 px-4 bg-gradient-to-r from-blue-600 to-blue-700">
        <div className="flex items-center space-x-2">
          <Activity className="h-8 w-8 text-white" />
          <span className="text-xl font-bold text-white">TaiResilient AI</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigationItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <item.icon className="mr-3 h-5 w-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-gray-200">
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
              isActive
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`
          }
        >
          <Settings className="mr-3 h-5 w-5" />
          個人設定
        </NavLink>
      </div>
    </div>
  );
};

export default Sidebar;