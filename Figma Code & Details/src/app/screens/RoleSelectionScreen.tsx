import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Tractor, Store, Shield } from 'lucide-react';

type Role = 'farmer' | 'dealer' | 'admin';

const roles: { id: Role; name: string; description: string; icon: any }[] = [
  {
    id: 'farmer',
    name: 'Farmer',
    description: 'I want to sell my crops to dealers',
    icon: Tractor
  },
  {
    id: 'dealer',
    name: 'Dealer',
    description: 'I want to buy crops from farmers',
    icon: Store
  },
  {
    id: 'admin',
    name: 'Admin',
    description: 'Platform administrator access',
    icon: Shield
  }
];

export default function RoleSelectionScreen() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const navigate = useNavigate();

  const handleContinue = () => {
    if (selectedRole) {
      navigate('/login', { state: { role: selectedRole } });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Select Your Role</h1>
          <p className="text-gray-600">Choose how you want to use AgriBid</p>
        </div>

        <div className="space-y-4 mb-8">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <motion.button
                key={role.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedRole(role.id)}
                className={`w-full p-6 rounded-2xl border-2 transition-all ${
                  selectedRole === role.id
                    ? 'border-green-600 bg-green-50'
                    : 'border-gray-200 bg-white hover:border-green-300'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${
                    selectedRole === role.id ? 'bg-green-600' : 'bg-gray-100'
                  }`}>
                    <Icon className={`w-6 h-6 ${
                      selectedRole === role.id ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-xl font-semibold text-gray-900 mb-1">{role.name}</p>
                    <p className="text-sm text-gray-600">{role.description}</p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        <Button
          onClick={handleContinue}
          disabled={!selectedRole}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg disabled:opacity-50"
        >
          Continue
        </Button>
      </motion.div>
    </div>
  );
}
