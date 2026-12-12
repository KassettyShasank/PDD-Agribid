import { useNavigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ArrowLeft, MapPin, Package, Star, DollarSign } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function CropDetailsPreviewScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useApp();
  const cropData = location.state;
  
  const [minPrice, setMinPrice] = useState('');
  
  const estimatedPrice = parseInt(cropData.quantity || '0') * 50; // Mock calculation

  const handlePublish = () => {
    navigate('/publish-crop', { 
      state: { ...cropData, minPrice: parseInt(minPrice), estimatedPrice } 
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-green-600 text-white p-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-green-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold">Preview Crop Details</h1>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 space-y-6"
      >
        {/* Images Preview */}
        {cropData.images && cropData.images.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {cropData.images.map((img: string, index: number) => (
              <div key={index} className="aspect-square rounded-lg overflow-hidden">
                <img src={img} alt={`Crop ${index + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}

        {/* Main Details Card */}
        <Card>
          <CardContent className="p-6 space-y-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{cropData.cropName}</h2>
              <Badge className="bg-green-100 text-green-800">{cropData.category}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Package className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="text-sm text-gray-600">Quantity</p>
                  <p className="font-semibold text-gray-900">{cropData.quantity} {cropData.unit}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Star className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-gray-600">Quality</p>
                  <p className="font-semibold text-gray-900">Grade {cropData.qualityGrade}</p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <MapPin className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-gray-600">Location</p>
                <p className="font-semibold text-gray-900">{user?.farmLocation || 'Tamil Nadu'}</p>
              </div>
            </div>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <p className="font-semibold text-blue-900">Estimated Price</p>
              </div>
              <p className="text-2xl font-bold text-blue-600">₹{estimatedPrice.toLocaleString()}</p>
              <p className="text-sm text-blue-700 mt-1">Based on current market rates</p>
            </div>
          </CardContent>
        </Card>

        {/* Set Minimum Price */}
        <Card>
          <CardContent className="p-6">
            <Label htmlFor="minPrice" className="text-lg font-semibold">Set Minimum Expected Price</Label>
            <p className="text-sm text-gray-600 mb-4">Dealers won't be able to bid below this amount</p>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg">₹</span>
              <Input
                id="minPrice"
                type="number"
                placeholder="Enter minimum price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="pl-8 text-lg py-6"
              />
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={handlePublish}
          disabled={!minPrice}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg disabled:opacity-50"
        >
          Publish & Start Receiving Bids
        </Button>
      </motion.div>
    </div>
  );
}
