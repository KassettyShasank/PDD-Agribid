import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ArrowLeft, MapPin, Phone, Star, CheckCircle, Edit } from 'lucide-react';

export default function ProfileScreen() {
  const { user } = useApp();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white p-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-green-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold">Profile</h1>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Profile Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                {user?.name?.[0] || 'U'}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-2xl font-bold text-gray-900">{user?.name || 'User'}</h2>
                  {user?.verified && (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  )}
                </div>
                <Badge className="mb-2">{user?.role?.toUpperCase() || 'USER'}</Badge>
                <div className="flex items-center gap-2 text-gray-600">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-semibold">{user?.rating || '0.0'}</span>
                  <span className="text-sm">(12 reviews)</span>
                </div>
              </div>
              <Button variant="outline" size="icon" onClick={() => navigate('/edit-profile')}>
                <Edit className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardContent className="p-6 space-y-4">
            <h3 className="font-bold text-gray-900 mb-4">Contact Information</h3>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                <Phone className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Mobile Number</p>
                <p className="font-semibold text-gray-900">{user?.mobile || 'Not provided'}</p>
              </div>
            </div>
            {user?.farmLocation && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Location</p>
                  <p className="font-semibold text-gray-900">{user.farmLocation}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Main Crops (for farmers) */}
        {user?.mainCrops && user.mainCrops.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <h3 className="font-bold text-gray-900 mb-4">Main Crops</h3>
              <div className="flex flex-wrap gap-2">
                {user.mainCrops.map((crop) => (
                  <Badge key={crop} variant="secondary" className="px-4 py-2">
                    {crop}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Verification Status */}
        <Card className={user?.verified ? 'border-green-200 bg-green-50' : 'border-yellow-200 bg-yellow-50'}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 ${user?.verified ? 'bg-green-600' : 'bg-yellow-600'} rounded-full flex items-center justify-center`}>
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-gray-900">
                  {user?.verified ? 'Verified Account' : 'Verification Pending'}
                </p>
                <p className="text-sm text-gray-600">
                  {user?.verified 
                    ? 'Your account has been verified' 
                    : 'Your documents are under review'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
