import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Upload, FileText, CheckCircle } from 'lucide-react';

export default function VerificationUploadScreen() {
  const [aadhaarUploaded, setAadhaarUploaded] = useState(false);
  const navigate = useNavigate();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAadhaarUploaded(true);
    }
  };

  const handleContinue = () => {
    navigate('/farmer-dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Verification</h1>
          <p className="text-gray-600">Upload your Aadhaar for verification</p>
        </div>

        <div className="bg-white rounded-3xl shadow-lg p-8">
          <div className="mb-6">
            <label htmlFor="aadhaar" className="block">
              <div className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                aadhaarUploaded 
                  ? 'border-green-600 bg-green-50' 
                  : 'border-gray-300 hover:border-green-400'
              }`}>
                {aadhaarUploaded ? (
                  <div className="flex flex-col items-center">
                    <CheckCircle className="w-16 h-16 text-green-600 mb-3" />
                    <p className="text-green-900 font-semibold mb-1">Aadhaar Uploaded</p>
                    <p className="text-green-600 text-sm">Click to change</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <Upload className="w-16 h-16 text-gray-400 mb-3" />
                    <p className="text-gray-700 font-semibold mb-1">Upload Aadhaar Card</p>
                    <p className="text-gray-500 text-sm">PDF, JPG or PNG (Max 5MB)</p>
                  </div>
                )}
              </div>
              <input
                id="aadhaar"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <div className="flex gap-3">
              <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-blue-900 font-semibold mb-1">Why we need this?</p>
                <p className="text-sm text-blue-700">
                  We verify all farmers to ensure trust and prevent fraud on our platform.
                </p>
              </div>
            </div>
          </div>

          <Button
            onClick={handleContinue}
            disabled={!aadhaarUploaded}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-6 disabled:opacity-50"
          >
            Submit for Verification
          </Button>

          <button
            onClick={() => navigate('/farmer-dashboard')}
            className="w-full mt-3 text-gray-600 hover:text-gray-900 py-2"
          >
            Skip for now
          </button>
        </div>
      </motion.div>
    </div>
  );
}
