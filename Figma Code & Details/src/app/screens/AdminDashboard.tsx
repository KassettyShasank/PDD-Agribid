import { useNavigate } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { 
  Users, 
  Package, 
  DollarSign, 
  AlertTriangle,
  TrendingUp,
  Shield,
  LogOut
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useApp();

  const stats = {
    totalUsers: 1245,
    activeCrops: 156,
    totalTransactions: 2850000,
    pendingReports: 3,
    farmers: 876,
    dealers: 369
  };

  const recentActivities = [
    { type: 'user', message: 'New farmer registered: Rajesh Kumar', time: '5m ago' },
    { type: 'deal', message: 'Deal completed: ₹25,200 - Wheat', time: '12m ago' },
    { type: 'report', message: 'Complaint filed by user #1234', time: '1h ago' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-blue-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-blue-100 mt-1">Platform Management</p>
          </div>
          <Button 
            variant="outline" 
            className="text-white border-white hover:bg-blue-500"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
              <p className="text-sm text-gray-600">Total Users</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <Package className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stats.activeCrops}</p>
              <p className="text-sm text-gray-600">Active Crops</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">₹{(stats.totalTransactions / 100000).toFixed(1)}L</p>
              <p className="text-sm text-gray-600">Transactions</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                {stats.pendingReports > 0 && (
                  <Badge className="bg-red-600">{stats.pendingReports}</Badge>
                )}
              </div>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingReports}</p>
              <p className="text-sm text-gray-600">Pending Reports</p>
            </CardContent>
          </Card>
        </div>

        {/* User Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>User Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Farmers</p>
                    <p className="text-sm text-gray-600">Active users</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-green-600">{stats.farmers}</p>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Dealers</p>
                    <p className="text-sm text-gray-600">Active users</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-blue-600">{stats.dealers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={() => navigate('/manage-users')}
            >
              <Users className="w-4 h-4 mr-2" />
              Manage Users
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={() => navigate('/reports')}
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              View Reports
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={() => navigate('/fraud-monitoring')}
            >
              <Shield className="w-4 h-4 mr-2" />
              Fraud Monitor
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              onClick={() => navigate('/analytics')}
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Analytics
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
