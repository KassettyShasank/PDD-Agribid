import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Button } from '../components/ui/button';

export default function WelcomeScreen() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 relative overflow-hidden">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1560493676-04071c5f467b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhZ3JpY3VsdHVyZSUyMGZhcm0lMjBmaWVsZCUyMGNyb3BzfGVufDF8fHx8MTc4MTExNjk0Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
          alt="Agriculture field"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
      </div>
      
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="relative z-10 p-8 pb-12 bg-white rounded-t-3xl -mt-8"
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-3 text-center">
          Sell Crops Directly to Best Dealers
        </h1>
        <p className="text-gray-600 text-center mb-8">
          Connect with verified dealers and get the best prices for your harvest
        </p>
        <Button
          onClick={() => navigate('/onboarding')}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg"
        >
          Get Started
        </Button>
      </motion.div>
    </div>
  );
}
