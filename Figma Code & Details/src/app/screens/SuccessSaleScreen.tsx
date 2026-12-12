import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { CheckCircle, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function SuccessSaleScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.5 }
    });
  }, []);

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
              Deal Completed! 🎉
            </h1>
            <p className="text-gray-600 mb-2">
              Congratulations! Your crop has been successfully sold.
            </p>
            <p className="text-2xl font-bold text-green-600 mb-8">
              ₹25,200
            </p>

            <div className="space-y-3 text-left bg-gray-50 rounded-2xl p-6 mb-8">
              <div className="flex justify-between">
                <span className="text-gray-600">Crop</span>
                <span className="font-semibold text-gray-900">Wheat (500 kg)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Buyer</span>
                <span className="font-semibold text-gray-900">Green Valley Trading</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pickup Date</span>
                <span className="font-semibold text-gray-900">June 13, 2026</span>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                onClick={() => navigate('/feedback')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-6"
              >
                Rate Dealer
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
