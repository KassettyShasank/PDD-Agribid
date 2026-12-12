import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar } from '../components/ui/avatar';
import { ArrowLeft, Clock, TrendingUp, Star, Phone } from 'lucide-react';
import { mockCrops } from '../data/mockData';

export default function LiveBiddingScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(3600); // 1 hour in seconds
  
  const crop = mockCrops.find(c => c.id === id) || mockCrops[0];
  const sortedBids = [...crop.bids].sort((a, b) => b.amount - a.amount);
  const highestBid = sortedBids[0];

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-green-600 text-white p-6">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-green-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Live Bidding</h1>
            <p className="text-green-100 text-sm">{crop.name} - {crop.quantity} {crop.unit}</p>
          </div>
        </div>
        
        <div className="bg-green-500 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            <span className="font-semibold">Time Remaining</span>
          </div>
          <span className="text-2xl font-bold font-mono">{formatTime(timeLeft)}</span>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Highest Bid Card */}
        {highestBid && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <Card className="border-4 border-green-500 bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                  <h2 className="text-xl font-bold text-green-900">Highest Bid</h2>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12 bg-green-600 text-white flex items-center justify-center">
                      {highestBid.dealerName[0]}
                    </Avatar>
                    <div>
                      <p className="font-bold text-gray-900">{highestBid.dealerName}</p>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm text-gray-600">{highestBid.dealerRating}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-green-600">₹{highestBid.amount.toLocaleString()}</p>
                    <p className="text-sm text-gray-600">Highest offer</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-green-200">
                  <div className="flex gap-2">
                    <Button
                      onClick={() => navigate(`/bid-details/${crop.id}/${highestBid.id}`)}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      View Details
                    </Button>
                    <Button
                      onClick={() => navigate(`/bid-acceptance/${crop.id}/${highestBid.id}`)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                    >
                      Accept Bid
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* All Bids */}
        <div>
          <h3 className="font-bold text-gray-900 mb-4 flex items-center justify-between">
            <span>All Bids ({sortedBids.length})</span>
            <Badge variant="secondary">{sortedBids.length} dealers interested</Badge>
          </h3>
          
          <AnimatePresence>
            <div className="space-y-3">
              {sortedBids.map((bid, index) => (
                <motion.div
                  key={bid.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={index === 0 ? 'border-2 border-green-300' : ''}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10 bg-gray-200 text-gray-700 flex items-center justify-center">
                            {bid.dealerName[0]}
                          </Avatar>
                          <div>
                            <p className="font-semibold text-gray-900">{bid.dealerName}</p>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                              <span>{bid.dealerRating}</span>
                              <span>•</span>
                              <span>Trust: {bid.trustScore}%</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-gray-900">₹{bid.amount.toLocaleString()}</p>
                          <button 
                            onClick={() => navigate(`/bid-details/${crop.id}/${bid.id}`)}
                            className="text-sm text-green-600 hover:underline"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        </div>

        {/* AI Recommendation */}
        <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-purple-900 mb-1">AI Recommendation</p>
                <p className="text-sm text-purple-700">
                  {highestBid.dealerName} offers the best combination of price (₹{highestBid.amount.toLocaleString()}), 
                  rating ({highestBid.dealerRating}★) and trust score ({highestBid.trustScore}%). 
                  Recommended dealer to sell to.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
