import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { CheckCircle, Rocket } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../context/AppContext';

export default function PublishCropScreen() {
  const [published, setPublished] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const cropData = location.state;
  const { addCrop, user } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => {
      setPublished(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      // Add crop to context
      const newCrop = {
        id: Date.now().toString(),
        name: cropData.cropName,
        category: cropData.category,
        quantity: parseInt(cropData.quantity),
        unit: cropData.unit,
        images: cropData.images || [],
        qualityGrade: cropData.qualityGrade,
        qualityScore: cropData.qualityScore,
        estimatedPrice: cropData.estimatedPrice,
        minPrice: cropData.minPrice,
        farmerId: user?.id || '1',
        farmerName: user?.name || 'Farmer',
        location: user?.farmLocation || 'Tamil Nadu',
        status: 'live' as const,
        postedAt: new Date(),
        bids: []
      };
      addCrop(newCrop);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-6">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md text-center"
      >
        {!published ? (
          <div className="bg-white rounded-3xl shadow-2xl p-12">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="inline-flex items-center justify-center w-20 h-20 bg-green-600 rounded-full mb-6"
            >
              <Rocket className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Publishing Your Crop</h1>
            <p className="text-gray-600">Connecting with verified dealers...</p>
          </div>
        ) : (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl shadow-2xl p-12"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6"
            >
              <CheckCircle className="w-16 h-16 text-green-600" />
            </motion.div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">Crop Published!</h1>
            <p className="text-gray-600 mb-8">
              Your {cropData.cropName} is now live and dealers can start bidding
            </p>
            <div className="space-y-3">
              <Button
                onClick={() => navigate('/farmer-dashboard')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-6"
              >
                Go to Dashboard
              </Button>
              <Button
                onClick={() => navigate('/add-crop')}
                variant="outline"
                className="w-full py-6"
              >
                Add Another Crop
              </Button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
