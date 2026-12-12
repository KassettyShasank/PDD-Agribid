import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { Sparkles, CheckCircle } from 'lucide-react';

export default function AICropAnalysisScreen() {
  const [progress, setProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const cropData = location.state;

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setAnalyzing(false);
          return 100;
        }
        return prev + 10;
      });
    }, 300);

    return () => clearInterval(interval);
  }, []);

  const qualityScore = 92;
  const grade = 'A';

  const handleContinue = () => {
    navigate('/crop-details-preview', { 
      state: { 
        ...cropData, 
        qualityScore, 
        qualityGrade: grade 
      } 
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-6">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <motion.div
              animate={analyzing ? { rotate: 360 } : {}}
              transition={{ duration: 2, repeat: analyzing ? Infinity : 0, ease: "linear" }}
              className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full mb-4"
            >
              <Sparkles className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {analyzing ? 'AI Quality Analysis' : 'Analysis Complete!'}
            </h1>
            <p className="text-gray-600">
              {analyzing ? 'Analyzing your crop quality...' : 'Your crop has been analyzed'}
            </p>
          </div>

          {analyzing ? (
            <div className="space-y-6">
              <Progress value={progress} className="h-3" />
              <div className="space-y-3 text-sm text-gray-600">
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: progress > 20 ? 1 : 0 }}
                  className="flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  Scanning crop images...
                </motion.p>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: progress > 40 ? 1 : 0 }}
                  className="flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  Detecting defects and diseases...
                </motion.p>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: progress > 60 ? 1 : 0 }}
                  className="flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  Analyzing color and freshness...
                </motion.p>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: progress > 80 ? 1 : 0 }}
                  className="flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  Calculating quality score...
                </motion.p>
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-6"
            >
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-200">
                <div className="text-center mb-4">
                  <p className="text-gray-600 text-sm mb-2">Quality Grade</p>
                  <div className="text-6xl font-bold text-green-600">{grade}</div>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <p className="text-gray-600">Quality Score:</p>
                  <p className="text-2xl font-bold text-gray-900">{qualityScore}/100</p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Freshness</span>
                  <span className="font-semibold text-gray-900">Excellent</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Color Quality</span>
                  <span className="font-semibold text-gray-900">Very Good</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Defects</span>
                  <span className="font-semibold text-gray-900">None Detected</span>
                </div>
              </div>

              <Button
                onClick={handleContinue}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-6"
              >
                Continue
              </Button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
