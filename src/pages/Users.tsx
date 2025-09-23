import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/Common/Card';
import Badge from '../components/Common/Badge';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import {
  Users as UsersIcon,
  Search,
  Filter,
  UserPlus,
  Mail,
  Building,
  Calendar,
  MoreVertical,
  Shield,
  UserX,
} from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  organization: string;
  role: 'admin' | 'researcher' | 'data_provider';
  is_active: boolean;
  created_at: string;
  last_login: string;
  datasets_count: number;
  requests_count: number;
}

const Users: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Mock data for demo
      const mockUsers: User[] = [
        {
          id: '1',
          name: 'Dr. Chen Wei-Ming',
          email: 'chen.weiming@ntu.edu.tw',
          organization: 'National Taiwan University',
          role: 'researcher',
          is_active: true,
          created_at: '2024-01-10T08:00:00Z',
          last_login: '2024-01-20T14:30:00Z',
          datasets_count: 5,
          requests_count: 12,
        },
        {
          id: '2',
          name: 'Prof. Li Mei-Hua',
          email: 'li.meihua@sinica.edu.tw',
          organization: 'Academia Sinica',
          role: 'data_provider',
          is_active: true,
          created_at: '2024-01-05T10:15:00Z',
          last_login: '2024-01-19T16:45:00Z',
          datasets_count: 8,
          requests_count: 3,
        },
        {
          id: '3',
          name: 'Dr. Wang Jian-Min',
          email: 'wang.jianmin@itri.org.tw',
          organization: 'Industrial Technology Research Institute',
          role: 'researcher',
          is_active: false,
          created_at: '2023-12-20T09:30:00Z',
          last_login: '2024-01-15T11:20:00Z',
          datasets_count: 2,
          requests_count: 7,
        },
        {
          id: '4',
          name: 'System Administrator',
          email: 'admin@taiwanai.gov.tw',
          organization: 'Taiwan AI Platform',
          role: 'admin',
          is_active: true,
          created_at: '2023-12-01T00:00:00Z',
          last_login: '2024-01-21T08:00:00Z',
          datasets_count: 0,
          requests_count: 0,
        },
      ];
      setUsers(mockUsers);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.organization.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = !roleFilter || user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'danger';
      case 'data_provider': return 'success';
      case 'researcher': return 'primary';
      default: return 'secondary';
    }
  };

  const getStatusCounts = () => {
    return {
      total: users.length,
      active: users.filter(u => u.is_active).length,
      inactive: users.filter(u => !u.is_active).length,
      admins: users.filter(u => u.role === 'admin').length,
      researchers: users.filter(u => u.role === 'researcher').length,
      providers: users.filter(u => u.role === 'data_provider').length,
    };
  };

  const stats = getStatusCounts();

  if (currentUser?.role !== 'admin') {
    return (
      <Card>
        <div className="text-center py-12">
          <Shield className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
          <p className="text-gray-500">You don't have permission to view user management.</p>
        </div>
      </Card>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600">Manage platform users, roles, and permissions</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2">
          <UserPlus className="h-4 w-4" />
          <span>Invite User</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card padding="sm" className="text-center">
          <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
          <p className="text-sm text-gray-600">Total Users</p>
        </Card>
        
        <Card padding="sm" className="text-center">
          <p className="text-2xl font-bold text-emerald-600">{stats.active}</p>
          <p className="text-sm text-gray-600">Active</p>
        </Card>
        
        <Card padding="sm" className="text-center">
          <p className="text-2xl font-bold text-red-600">{stats.admins}</p>
          <p className="text-sm text-gray-600">Admins</p>
        </Card>
        
        <Card padding="sm" className="text-center">
          <p className="text-2xl font-bold text-blue-600">{stats.researchers}</p>
          <p className="text-sm text-gray-600">Researchers</p>
        </Card>
        
        <Card padding="sm" className="text-center">
          <p className="text-2xl font-bold text-emerald-600">{stats.providers}</p>
          <p className="text-sm text-gray-600">Providers</p>
        </Card>
        
        <Card padding="sm" className="text-center">
          <p className="text-2xl font-bold text-gray-600">{stats.inactive}</p>
          <p className="text-sm text-gray-600">Inactive</p>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="researcher">Researcher</option>
            <option value="data_provider">Data Provider</option>
          </select>

          <button className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <Filter className="h-4 w-4 mr-2" />
            Advanced Filters
          </button>
        </div>
      </Card>

      {/* Users List */}
      <Card>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Organization
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Activity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 flex items-center justify-center">
                          <span className="text-sm font-medium text-white">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <Mail className="h-3 w-3 mr-1" />
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={getRoleColor(user.role)}>
                      {user.role.replace('_', ' ')}
                    </Badge>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <Building className="h-4 w-4 mr-2 text-gray-400" />
                      {user.organization}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="space-y-1">
                      <div>{user.datasets_count} datasets</div>
                      <div>{user.requests_count} requests</div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <Badge variant={user.is_active ? 'success' : 'secondary'}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                      <div className="text-xs text-gray-500 flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        Last: {formatDate(user.last_login)}
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="relative">
                      <button
                        onClick={() => setSelectedUser(selectedUser === user.id ? null : user.id)}
                        className="text-gray-400 hover:text-gray-600 p-1"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      
                      {selectedUser === user.id && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border">
                          <div className="py-1">
                            <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
                              View Profile
                            </button>
                            <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
                              Edit User
                            </button>
                            <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
                              Reset Password
                            </button>
                            <button className="block px-4 py-2 text-sm text-red-700 hover:bg-red-50 w-full text-left">
                              {user.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {filteredUsers.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <UsersIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria</p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default Users;