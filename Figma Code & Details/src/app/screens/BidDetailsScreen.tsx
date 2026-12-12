import { useNavigate, useParams } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar } from '../components/ui/avatar';
import { ArrowLeft, Star, MapPin, Phone, MessageCircle, Calendar, TrendingUp } from 'lucide-react';
import { mockCrops, mockDealers } from '../data/mockData';

export default function BidDetailsScreen() {
  const { cropId, bidId } = useParams();
  const navigate = useNavigate();
  
  const crop = mockCrops.find(c => c.id === cropId) || mockCrops[0];
  const bid = crop.bids.find(b => b.id === bidId) || crop.bids[0];
  const dealer = mockDealers.find(d => d.id === bid?.dealerId) || mockDealers[0];

  if (!bid) {
    return <div>Bid not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white p-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-green-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Bid Details</h1>
            <p className="text-green-100 text-sm">{crop.name} - {crop.quantity} {crop.unit}</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Dealer Info Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-4 mb-4">
              <Avatar className="w-16 h-16 bg-blue-600 text-white flex items-center justify-center text-2xl">
                {bid.dealerName[0]}
              </Avatar>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900 mb-1">{bid.dealerName}</h2>
                <div className="flex items-center gap-2 mb-2">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-semibold">{bid.dealerRating}</span>
                  <span className="text-gray-600 text-sm">({dealer.totalPurchases} purchases)</span>
                </div>
                <Badge className="bg-green-100 text-green-800">Trust Score: {bid.trustScore}%</Badge>
              </div>
            </div>

            <div className="flex items-center gap-2 text-gray-600 mb-4">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">{dealer.location}</span>
            </div>

            <div className="flex gap-2">
              <Button className="flex-1" variant="outline" onClick={() => navigate('/chat')}>
                <MessageCircle className="w-4 h-4 mr-2" />
                Chat
              </Button>
              <Button className="flex-1" variant="outline">
                <Phone className="w-4 h-4 mr-2" />
                Call
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Bid Amount */}
        <Card className="border-2 border-green-500 bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-gray-600 mb-2">Offered Amount</p>
              <p className="text-4xl font-bold text-green-600 mb-4">₹{bid.amount.toLocaleString()}</p>
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span>₹{(bid.amount - crop.minPrice).toLocaleString()} above minimum</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pickup Details */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold text-gray-900 mb-4">Pickup Details</h3>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Calendar className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Preferred Pickup Date</p>
                <p className="font-semibold text-gray-900">{bid.pickupDate}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Transactions */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold text-gray-900 mb-4">Previous Transactions</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-900">Rice - 300 kg</p>
                  <p className="text-sm text-gray-600">2 months ago</p>
                </div>
                <p className="font-bold text-green-600">₹18,500</p>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-900">Wheat - 400 kg</p>
                  <p className="text-sm text-gray-600">4 months ago</p>
                </div>
                <p className="font-bold text-green-600">₹22,000</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            className="flex-1 py-6"
          >
            Back
          </Button>
          <Button
            onClick={() => navigate(`/bid-acceptance/${cropId}/${bidId}`)}
            className="flex-1 bg-green-600 hover:bg-green-700 py-6"
          >
            Accept Bid
          </Button>
        </div>
      </div>
    </div>
  );
}
