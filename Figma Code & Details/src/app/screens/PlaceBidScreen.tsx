import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent } from '../components/ui/card';
import { Calendar } from '../components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';
import { ArrowLeft, Calendar as CalendarIcon, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { mockCrops } from '../data/mockData';
import { useApp } from '../context/AppContext';

export default function PlaceBidScreen() {
  const { id } = useParams();
  const [amount, setAmount] = useState('');
  const [pickupDate, setPickupDate] = useState<Date>();
  const navigate = useNavigate();
  const { addBid } = useApp();
  const crop = mockCrops.find(c => c.id === id) || mockCrops[0];

  const handleSubmitBid = () => {
    if (amount && pickupDate) {
      const newBid = {
        id: Date.now().toString(),
        dealerId: 'd_' + Date.now(),
        dealerName: 'Your Company',
        dealerRating: 4.5,
        amount: parseInt(amount),
        pickupDate: format(pickupDate, 'yyyy-MM-dd'),
        timestamp: new Date(),
        trustScore: 85
      };
      
      addBid(crop.id, newBid);
      navigate('/bid-success');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-blue-600 text-white p-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-blue-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Place Your Bid</h1>
            <p className="text-blue-100 text-sm">{crop.name} - {crop.quantity} {crop.unit}</p>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 space-y-6"
      >
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="text-sm text-blue-700 mb-1">Minimum Price Required</div>
            <div className="text-2xl font-bold text-blue-900">₹{crop.minPrice.toLocaleString()}</div>
          </CardContent>
        </Card>

        <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
          <div>
            <Label htmlFor="amount">Your Bid Amount</Label>
            <div className="relative mt-2">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                id="amount"
                type="number"
                placeholder="Enter your bid amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-12 text-lg py-6"
              />
            </div>
            {amount && parseInt(amount) < crop.minPrice && (
              <p className="text-sm text-red-600 mt-2">
                Bid must be at least ₹{crop.minPrice.toLocaleString()}
              </p>
            )}
          </div>

          <div>
            <Label>Preferred Pickup Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal mt-2 py-6"
                >
                  <CalendarIcon className="mr-2 h-5 w-5" />
                  {pickupDate ? format(pickupDate, 'PPP') : 'Select pickup date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={pickupDate}
                  onSelect={setPickupDate}
                  disabled={(date) => date < new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Crop</span>
              <span className="font-semibold text-gray-900">{crop.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Quantity</span>
              <span className="font-semibold text-gray-900">{crop.quantity} {crop.unit}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Quality Grade</span>
              <span className="font-semibold text-gray-900">{crop.qualityGrade}</span>
            </div>
            {amount && (
              <>
                <div className="border-t border-gray-200 my-2 pt-2"></div>
                <div className="flex justify-between">
                  <span className="text-gray-900 font-semibold">Your Bid</span>
                  <span className="text-xl font-bold text-blue-600">₹{parseInt(amount).toLocaleString()}</span>
                </div>
              </>
            )}
          </div>

          <Button
            onClick={handleSubmitBid}
            disabled={!amount || !pickupDate || parseInt(amount) < crop.minPrice}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg disabled:opacity-50"
          >
            Submit Bid
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
