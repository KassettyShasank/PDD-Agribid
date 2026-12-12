import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Avatar } from '../components/ui/avatar';
import { ArrowLeft, Send, Phone, Video, Mic } from 'lucide-react';

export default function ChatScreen() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: '1',
      sender: 'dealer',
      text: 'Hello! I\'m interested in your Wheat listing. Is it still available?',
      timestamp: new Date(Date.now() - 1000 * 60 * 30)
    },
    {
      id: '2',
      sender: 'farmer',
      text: 'Yes, it\'s still available. Would you like to place a bid?',
      timestamp: new Date(Date.now() - 1000 * 60 * 28)
    },
    {
      id: '3',
      sender: 'dealer',
      text: 'Great! Can I schedule a pickup for next Tuesday?',
      timestamp: new Date(Date.now() - 1000 * 60 * 25)
    },
    {
      id: '4',
      sender: 'farmer',
      text: 'Tuesday works perfectly. Morning or afternoon?',
      timestamp: new Date(Date.now() - 1000 * 60 * 20)
    }
  ]);
  const navigate = useNavigate();

  const handleSend = () => {
    if (message.trim()) {
      setMessages([...messages, {
        id: Date.now().toString(),
        sender: 'farmer',
        text: message,
        timestamp: new Date()
      }]);
      setMessage('');
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-green-600 text-white p-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-green-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <Avatar className="w-10 h-10 bg-green-500 text-white flex items-center justify-center">
            G
          </Avatar>
          <div className="flex-1">
            <h2 className="font-bold">Green Valley Trading</h2>
            <p className="text-xs text-green-100">Online</p>
          </div>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-green-500 rounded-lg">
              <Phone className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-green-500 rounded-lg">
              <Video className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'farmer' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[70%] ${
              msg.sender === 'farmer'
                ? 'bg-green-600 text-white rounded-2xl rounded-tr-sm'
                : 'bg-white text-gray-900 rounded-2xl rounded-tl-sm'
            } p-3 shadow`}>
              <p className="text-sm">{msg.text}</p>
              <p className={`text-xs mt-1 ${
                msg.sender === 'farmer' ? 'text-green-100' : 'text-gray-500'
              }`}>
                {formatTime(msg.timestamp)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex gap-2">
          <button className="p-3 hover:bg-gray-100 rounded-full">
            <Mic className="w-5 h-5 text-gray-600" />
          </button>
          <Input
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1"
          />
          <Button
            onClick={handleSend}
            size="icon"
            className="bg-green-600 hover:bg-green-700"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
