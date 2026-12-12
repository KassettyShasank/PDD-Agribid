import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { ArrowLeft, Upload, X, Camera } from 'lucide-react';

export default function CropImageUploadScreen() {
  const [images, setImages] = useState<string[]>([]);
  const navigate = useNavigate();
  const location = useLocation();
  const cropData = location.state;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleContinue = () => {
    navigate('/ai-crop-analysis', { 
      state: { ...cropData, images } 
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white p-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-green-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold">Upload Crop Photos</h1>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6"
      >
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <p className="text-gray-600 mb-6 text-center">
            Upload clear photos of your crop for better quality assessment
          </p>

          <label htmlFor="images" className="block mb-6">
            <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center cursor-pointer hover:border-green-400 transition-colors">
              <Camera className="w-16 h-16 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-700 font-semibold mb-1">Add Photos</p>
              <p className="text-gray-500 text-sm">Upload up to 5 images</p>
            </div>
            <input
              id="images"
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>

          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-3 mb-6">
              {images.map((img, index) => (
                <div key={index} className="relative aspect-square rounded-lg overflow-hidden">
                  <img src={img} alt={`Crop ${index + 1}`} className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <Button
            onClick={handleContinue}
            disabled={images.length === 0}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-6 disabled:opacity-50"
          >
            Analyze Quality with AI
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
