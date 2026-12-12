import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { CheckCircle, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { mockCrops } from '../data/mockData';
import { useApp } from '../context/AppContext';

export default function BidAcceptanceScreen() {
  const { cropId, bidId } = useParams();
  const navigate = useNavigate();
  const { acceptBid } = useApp();
  
  const crop = mockCrops.find(c => c.id === cropId) || mockCrops[0];
  const bid = crop.bids.find(b => b.id === bidId) || crop.bids[0];

  useEffect(() => {
    if (cropId && bidId) {
      acceptBid(cropId, bidId);
    }
    
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.5 }
    });
  }, [cropId, bidId, acceptBid]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-6">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md text-center"
      >
        <div className="bg-white rounded-3xl shadow-2xl p-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", duration: 0.6 }}
            className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full mb-6 relative"
          >
            <CheckCircle className="w-20 h-20 text-white" strokeWidth={2.5} />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0"
            >
              <Sparkles className="w-6 h-6 text-yellow-400 absolute top-2 right-6" />
              <Sparkles className="w-5 h-5 text-yellow-300 absolute bottom-4 left-4" />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              Bid Accepted! 🎉
            </h1>
            <p className="text-gray-600 mb-2">
              Congratulations! You've accepted the bid from
            </p>
            <p className="text-xl font-bold text-green-600 mb-6">
              {bid?.dealerName}
            </p>

            <Card className="mb-8">
              <CardContent className="p-6 space-y-3 text-left">
                <div className="flex justify-between">
                  <span className="text-gray-600">Crop</span>
                  <span className="font-semibold text-gray-900">{crop.name} ({crop.quantity} {crop.unit})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Accepted Amount</span>
                  <span className="font-bold text-green-600">₹{bid?.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pickup Date</span>
                  <span className="font-semibold text-gray-900">{bid?.pickupDate}</span>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              <Button
                onClick={() => navigate('/chat')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-6"
              >
                Contact Dealer
              </Button>
              <Button
                onClick={() => navigate('/farmer-dashboard')}
                variant="outline"
                className="w-full py-6"
              >
                Back to Dashboard
              </Button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
