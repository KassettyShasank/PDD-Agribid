import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { 
  Plus, 
  TrendingUp, 
  Package, 
  Clock, 
  Bell,
  User,
  Settings,
  LogOut,
  DollarSign,
  Star,
  Sparkles
} from 'lucide-react';
import { mockCrops } from '../data/mockData';

export default function FarmerDashboard() {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  const activeBids = mockCrops.filter(crop => crop.status === 'live' && crop.bids.length > 0);
  const totalEarnings = 125000;
  const recentSales = 12;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-green-600 text-white p-6 pb-20">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold">Hello, {user?.name || 'Farmer'}</h1>
            <p className="text-green-100 mt-1">Welcome back to AgriBid</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => navigate('/notifications')}
              className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center relative"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-green-600" />
            </button>
            <button 
              onClick={() => navigate('/profile')}
              className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="px-6 -mt-12 mb-6">
        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-white shadow-lg">
            <CardContent className="p-4">
              <div className="flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mb-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">₹{totalEarnings.toLocaleString()}</p>
                <p className="text-xs text-gray-600">Total Earnings</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg">
            <CardContent className="p-4">
              <div className="flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{activeBids.length}</p>
                <p className="text-xs text-gray-600">Active Bids</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg">
            <CardContent className="p-4">
              <div className="flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mb-2">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{recentSales}</p>
                <p className="text-xs text-gray-600">Sales</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 pb-24">
        {/* Add Crop Button */}
        <Button
          onClick={() => navigate('/add-crop')}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-6 mb-6 text-lg shadow-lg"
        >
          <Plus className="mr-2 w-6 h-6" />
          Add New Crop
        </Button>

        {/* AI Recommendations */}
        <Card className="mb-6 border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-900">
              <Sparkles className="w-5 h-5" />
              AI Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-gray-900">Best time to sell Wheat</p>
                  <p className="text-xs text-gray-600">Demand is high this week. Expected 15% price increase.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
                <Package className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-gray-900">Trending Crop: Rice</p>
                  <p className="text-xs text-gray-600">Currently getting 20% more bids than usual.</p>
                </div>
              </div>
              <Button
                onClick={() => navigate('/ai-market-insights')}
                variant="outline"
                className="w-full mt-2 border-purple-300 text-purple-700 hover:bg-purple-100"
              >
                View Full Market Insights
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Active Bids */}
        <Card className="mb-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Active Bids</CardTitle>
            <Badge variant="secondary">{activeBids.length}</Badge>
          </CardHeader>
          <CardContent>
            {activeBids.length > 0 ? (
              <div className="space-y-3">
                {activeBids.slice(0, 3).map((crop) => (
                  <div
                    key={crop.id}
                    onClick={() => navigate(`/live-bidding/${crop.id}`)}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{crop.name}</h3>
                        <p className="text-sm text-gray-600">{crop.quantity} {crop.unit}</p>
                      </div>
                      <Badge className="bg-green-100 text-green-800">
                        {crop.bids.length} bids
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-semibold text-gray-900">
                        Highest: ₹{Math.max(...crop.bids.map(b => b.amount)).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No active bids yet</p>
                <p className="text-sm text-gray-500 mt-1">Add a crop to start receiving bids</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Sales */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-900">Wheat - 500 kg</p>
                  <p className="text-sm text-gray-600">Sold 2 days ago</p>
                </div>
                <p className="font-bold text-green-600">₹25,200</p>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-900">Rice - 300 kg</p>
                  <p className="text-sm text-gray-600">Sold 5 days ago</p>
                </div>
                <p className="font-bold text-green-600">₹18,500</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4">
        <div className="grid grid-cols-4 gap-4">
          <button className="flex flex-col items-center gap-1 text-green-600">
            <Package className="w-6 h-6" />
            <span className="text-xs font-medium">Home</span>
          </button>
          <button 
            onClick={() => navigate('/analytics')}
            className="flex flex-col items-center gap-1 text-gray-600 hover:text-green-600"
          >
            <TrendingUp className="w-6 h-6" />
            <span className="text-xs">Analytics</span>
          </button>
          <button 
            onClick={() => navigate('/settings')}
            className="flex flex-col items-center gap-1 text-gray-600 hover:text-green-600"
          >
            <Settings className="w-6 h-6" />
            <span className="text-xs">Settings</span>
          </button>
          <button 
            onClick={handleLogout}
            className="flex flex-col items-center gap-1 text-gray-600 hover:text-red-600"
          >
            <LogOut className="w-6 h-6" />
            <span className="text-xs">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}