import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Camera, MapPin, Sprout } from 'lucide-react';

const cropOptions = ['Wheat', 'Rice', 'Cotton', 'Sugarcane', 'Corn', 'Tomatoes', 'Potatoes', 'Onions'];

export default function FarmerProfileSetupScreen() {
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [farmLocation, setFarmLocation] = useState('');
  const [mainCrops, setMainCrops] = useState<string[]>([]);
  const { user, setUser } = useApp();
  const navigate = useNavigate();

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleCrop = (crop: string) => {
    if (mainCrops.includes(crop)) {
      setMainCrops(mainCrops.filter(c => c !== crop));
    } else {
      setMainCrops([...mainCrops, crop]);
    }
  };

  const handleContinue = () => {
    if (user) {
      setUser({
        ...user,
        profilePhoto: profilePhoto || undefined,
        farmLocation,
        mainCrops
      });
    }
    navigate('/verification-upload');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Profile</h1>
          <p className="text-gray-600">Help us know you better</p>
        </div>

        <div className="bg-white rounded-3xl shadow-lg p-8 space-y-6">
          {/* Profile Photo */}
          <div className="flex flex-col items-center">
            <Label className="mb-4">Profile Photo</Label>
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                {profilePhoto ? (
                  <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-12 h-12 text-gray-400" />
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="absolute bottom-0 right-0 w-10 h-10 bg-green-600 rounded-full flex items-center justify-center border-4 border-white">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>

          {/* Farm Location */}
          <div>
            <Label htmlFor="location">Farm Location</Label>
            <div className="relative mt-2">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                id="location"
                type="text"
                placeholder="Enter your farm location"
                value={farmLocation}
                onChange={(e) => setFarmLocation(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Main Crops */}
          <div>
            <Label className="mb-3 block">Main Crops (Select multiple)</Label>
            <div className="grid grid-cols-2 gap-3">
              {cropOptions.map((crop) => (
                <button
                  key={crop}
                  onClick={() => toggleCrop(crop)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    mainCrops.includes(crop)
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 bg-white hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Sprout className={`w-5 h-5 ${
                      mainCrops.includes(crop) ? 'text-green-600' : 'text-gray-400'
                    }`} />
                    <span className={`font-medium ${
                      mainCrops.includes(crop) ? 'text-green-900' : 'text-gray-700'
                    }`}>
                      {crop}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleContinue}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-6"
          >
            Continue
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
