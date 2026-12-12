import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { 
  Search, 
  Package, 
  TrendingUp, 
  DollarSign,
  MapPin,
  Star,
  Bell,
  User,
  Settings,
  LogOut,
  Filter
} from 'lucide-react';
import { mockCrops } from '../data/mockData';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

const cropImages: { [key: string]: string } = {
  'Wheat': 'https://images.unsplash.com/photo-1560340325-e71cad0e133a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGVhdCUyMGdyYWluJTIwaGFydmVzdCUyMGNsb3NlfGVufDF8fHx8MTc4MTExNjk0M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Rice': 'https://images.unsplash.com/photo-1728895604559-a4e16081504e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyaWNlJTIwcGFkZHklMjBmaWVsZCUyMGhhcnZlc3R8ZW58MXx8fHwxNzgxMTE2OTQ0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Tomatoes': 'https://images.unsplash.com/photo-1582284540020-8acbe03f4924?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHRvbWF0b2VzJTIwdmVnZXRhYmxlcyUyMG1hcmtldHxlbnwxfHx8fDE3ODExMTY5NDR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
};

export default function DealerDashboard() {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  const totalPurchases = 45;
  const totalSpent = 2850000;
  const avgRating = 4.7;
  const availableCrops = mockCrops.filter(crop => crop.status === 'live');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-600 text-white p-6 pb-20">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold">Dealer Dashboard</h1>
            <p className="text-blue-100 mt-1">Find quality crops from verified farmers</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => navigate('/notifications')}
              className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center relative"
            >
              <Bell className="w-5 h-5" />
            </button>
            <button 
              onClick={() => navigate('/profile')}
              className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center"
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
                  <Package className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{totalPurchases}</p>
                <p className="text-xs text-gray-600">Purchases</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg">
            <CardContent className="p-4">
              <div className="flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                  <DollarSign className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">₹{(totalSpent / 100000).toFixed(1)}L</p>
                <p className="text-xs text-gray-600">Total Spent</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg">
            <CardContent className="p-4">
              <div className="flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mb-2">
                  <Star className="w-5 h-5 text-yellow-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{avgRating}</p>
                <p className="text-xs text-gray-600">Rating</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="px-6 mb-6">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search crops..."
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Crop Marketplace */}
      <div className="px-6 pb-24">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Available Crops</h2>
          <Badge variant="secondary">{availableCrops.length} listings</Badge>
        </div>

        <div className="space-y-4">
          {availableCrops.map((crop) => (
            <Card 
              key={crop.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate(`/crop-marketplace/${crop.id}`)}
            >
              <CardContent className="p-0">
                <div className="flex gap-4">
                  <div className="w-24 h-24 bg-gray-100 rounded-l-lg overflow-hidden flex-shrink-0">
                    <ImageWithFallback
                      src={cropImages[crop.name] || cropImages['Wheat']}
                      alt={crop.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-gray-900">{crop.name}</h3>
                        <p className="text-sm text-gray-600">{crop.quantity} {crop.unit}</p>
                      </div>
                      <Badge className="bg-green-100 text-green-800">Grade {crop.qualityGrade}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                      <MapPin className="w-4 h-4" />
                      <span>{crop.location}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-600">Min. Price: <span className="font-semibold text-gray-900">₹{crop.minPrice.toLocaleString()}</span></p>
                      {crop.bids.length > 0 && (
                        <p className="text-sm text-blue-600">{crop.bids.length} bids placed</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4">
        <div className="grid grid-cols-4 gap-4">
          <button className="flex flex-col items-center gap-1 text-blue-600">
            <Package className="w-6 h-6" />
            <span className="text-xs font-medium">Marketplace</span>
          </button>
          <button 
            onClick={() => navigate('/dealer-performance')}
            className="flex flex-col items-center gap-1 text-gray-600 hover:text-blue-600"
          >
            <TrendingUp className="w-6 h-6" />
            <span className="text-xs">Performance</span>
          </button>
          <button 
            onClick={() => navigate('/settings')}
            className="flex flex-col items-center gap-1 text-gray-600 hover:text-blue-600"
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
