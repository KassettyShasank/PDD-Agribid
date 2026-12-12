import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ArrowLeft, MapPin, Package, Star, User, Phone } from 'lucide-react';
import { mockCrops } from '../data/mockData';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

const cropImages: { [key: string]: string } = {
  'Wheat': 'https://images.unsplash.com/photo-1560340325-e71cad0e133a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGVhdCUyMGdyYWluJTIwaGFydmVzdCUyMGNsb3NlfGVufDF8fHx8MTc4MTExNjk0M3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Rice': 'https://images.unsplash.com/photo-1728895604559-a4e16081504e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyaWNlJTIwcGFkZHklMjBmaWVsZCUyMGhhcnZlc3R8ZW58MXx8fHwxNzgxMTE2OTQ0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Tomatoes': 'https://images.unsplash.com/photo-1582284540020-8acbe03f4924?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHRvbWF0b2VzJTIwdmVnZXRhYmxlcyUyMG1hcmtldHxlbnwxfHx8fDE3ODExMTY5NDR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
};

export default function CropMarketplaceDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const crop = mockCrops.find(c => c.id === id) || mockCrops[0];

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-blue-600 text-white p-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-blue-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold">Crop Details</h1>
        </div>
      </div>

      {/* Crop Image */}
      <div className="h-64 bg-gray-200">
        <ImageWithFallback
          src={cropImages[crop.name] || cropImages['Wheat']}
          alt={crop.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-6 space-y-6">
        {/* Main Details */}
        <div>
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{crop.name}</h2>
              <Badge className="bg-green-100 text-green-800">{crop.category}</Badge>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Quality Grade</p>
              <div className="text-3xl font-bold text-green-600">{crop.qualityGrade}</div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="text-sm text-gray-600">Quantity</p>
                  <p className="font-bold text-gray-900">{crop.quantity} {crop.unit}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Star className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-gray-600">Quality Score</p>
                  <p className="font-bold text-gray-900">{crop.qualityScore}/100</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Farmer Info */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-bold text-gray-900 mb-3">Farmer Information</h3>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {crop.farmerName[0]}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{crop.farmerName}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{crop.location}</span>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="icon">
                <Phone className="w-5 h-5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* AI Quality Report */}
        <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
          <CardContent className="p-4">
            <h3 className="font-bold text-purple-900 mb-3">AI Quality Report</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-purple-700">Freshness</span>
                <span className="font-semibold text-purple-900">Excellent</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-purple-700">Color Quality</span>
                <span className="font-semibold text-purple-900">Very Good</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-purple-700">Defects</span>
                <span className="font-semibold text-purple-900">None Detected</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pricing */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-bold text-gray-900 mb-3">Pricing Information</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Minimum Price</span>
                <span className="font-bold text-gray-900">₹{crop.minPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Estimated Market Price</span>
                <span className="font-bold text-green-600">₹{crop.estimatedPrice.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={() => navigate(`/place-bid/${crop.id}`)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg"
        >
          Place Your Bid
        </Button>
      </div>
    </div>
  );
}
