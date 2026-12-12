import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Card, CardContent } from '../components/ui/card';
import { Switch } from '../components/ui/switch';
import { ArrowLeft, Bell, Globe, Shield, HelpCircle, LogOut, ChevronRight } from 'lucide-react';

export default function SettingsScreen() {
  const navigate = useNavigate();
  const { language, setLanguage, logout } = useApp();

  const settingsGroups = [
    {
      title: 'Preferences',
      items: [
        { icon: Globe, label: 'Language', value: language.toUpperCase(), action: () => navigate('/language') },
        { icon: Bell, label: 'Notifications', toggle: true, value: true },
      ]
    },
    {
      title: 'Security',
      items: [
        { icon: Shield, label: 'Privacy Settings', action: () => navigate('/privacy') },
      ]
    },
    {
      title: 'Support',
      items: [
        { icon: HelpCircle, label: 'Help & Support', action: () => navigate('/help') },
      ]
    }
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white p-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-green-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold">Settings</h1>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {settingsGroups.map((group) => (
          <div key={group.title}>
            <h2 className="text-sm font-semibold text-gray-600 mb-3 px-2">{group.title}</h2>
            <Card>
              <CardContent className="p-0">
                {group.items.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`flex items-center justify-between p-4 ${
                        index !== group.items.length - 1 ? 'border-b border-gray-100' : ''
                      } ${item.action ? 'cursor-pointer hover:bg-gray-50' : ''}`}
                      onClick={item.action}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <Icon className="w-5 h-5 text-gray-600" />
                        </div>
                        <span className="font-medium text-gray-900">{item.label}</span>
                      </div>
                      {item.toggle ? (
                        <Switch defaultChecked={item.value as boolean} />
                      ) : (
                        <div className="flex items-center gap-2">
                          {item.value && <span className="text-gray-600">{item.value}</span>}
                          <ChevronRight className="w-5 h-5 text-gray-400" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        ))}

        <Card className="border-red-200">
          <CardContent className="p-0">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 p-4 hover:bg-red-50 transition-colors"
            >
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <LogOut className="w-5 h-5 text-red-600" />
              </div>
              <span className="font-medium text-red-600">Logout</span>
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
