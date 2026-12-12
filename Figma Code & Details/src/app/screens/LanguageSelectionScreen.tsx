import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Check } from 'lucide-react';

type Language = 'en' | 'ta' | 'hi';

const languages: { code: Language; name: string; nativeName: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' }
];

export default function LanguageSelectionScreen() {
  const { language, setLanguage } = useApp();
  const navigate = useNavigate();

  const handleLanguageSelect = (lang: Language) => {
    setLanguage(lang);
  };

  const handleContinue = () => {
    navigate('/role-selection');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Select Language</h1>
          <p className="text-gray-600">Choose your preferred language</p>
        </div>

        <div className="space-y-4 mb-8">
          {languages.map((lang) => (
            <motion.button
              key={lang.code}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleLanguageSelect(lang.code)}
              className={`w-full p-6 rounded-2xl border-2 transition-all ${
                language === lang.code
                  ? 'border-green-600 bg-green-50'
                  : 'border-gray-200 bg-white hover:border-green-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <p className="text-xl font-semibold text-gray-900">{lang.nativeName}</p>
                  <p className="text-sm text-gray-500">{lang.name}</p>
                </div>
                {language === lang.code && (
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>
            </motion.button>
          ))}
        </div>

        <Button
          onClick={handleContinue}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg"
        >
          Continue
        </Button>
      </motion.div>
    </div>
  );
}
