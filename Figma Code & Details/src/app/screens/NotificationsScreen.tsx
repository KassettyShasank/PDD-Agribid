import { useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ArrowLeft, Bell, Package, CheckCircle, MessageCircle, TrendingUp } from 'lucide-react';

export default function NotificationsScreen() {
  const { notifications } = useApp();
  const navigate = useNavigate();

  const getIcon = (type: string) => {
    switch (type) {
      case 'bid': return <TrendingUp className="w-5 h-5 text-blue-600" />;
      case 'accepted': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'pickup': return <Package className="w-5 h-5 text-orange-600" />;
      case 'message': return <MessageCircle className="w-5 h-5 text-purple-600" />;
      default: return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  const mockNotifications = [
    {
      id: '1',
      type: 'bid',
      title: 'New Bid Received',
      message: 'Green Valley Trading placed a bid of ₹25,200 on your Wheat',
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      read: false
    },
    {
      id: '2',
      type: 'bid',
      title: 'Highest Bid Updated',
      message: 'Your Rice listing now has 3 bids. Highest: ₹34,000',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      read: false
    },
    {
      id: '3',
      type: 'accepted',
      title: 'Deal Accepted',
      message: 'Farmer accepted your bid of ₹18,500 for Cotton',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      read: true
    },
    {
      id: '4',
      type: 'pickup',
      title: 'Pickup Reminder',
      message: 'Pickup scheduled for tomorrow at 10:00 AM',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
      read: true
    }
  ];

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white p-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-green-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Notifications</h1>
            <p className="text-green-100 text-sm">{mockNotifications.filter(n => !n.read).length} unread</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-3">
        {mockNotifications.map((notif) => (
          <Card key={notif.id} className={!notif.read ? 'border-l-4 border-l-green-600 bg-green-50' : ''}>
            <CardContent className="p-4">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-10 h-10 bg-white rounded-full flex items-center justify-center">
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{notif.title}</h3>
                    {!notif.read && <Badge className="bg-green-600 text-xs">New</Badge>}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{notif.message}</p>
                  <p className="text-xs text-gray-500">{formatTimestamp(notif.timestamp)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
