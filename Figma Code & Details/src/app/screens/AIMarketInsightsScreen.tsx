import { useNavigate } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ArrowLeft, TrendingUp, TrendingDown, DollarSign, Calendar, Sparkles } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const priceData = [
  { day: 'Mon', wheat: 48, rice: 62, cotton: 42 },
  { day: 'Tue', wheat: 50, rice: 64, cotton: 43 },
  { day: 'Wed', wheat: 52, rice: 63, cotton: 45 },
  { day: 'Thu', wheat: 49, rice: 65, cotton: 44 },
  { day: 'Fri', wheat: 53, rice: 68, cotton: 46 },
  { day: 'Sat', wheat: 55, rice: 70, cotton: 48 }
];

export default function AIMarketInsightsScreen() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-purple-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-6 h-6" />
              <h1 className="text-2xl font-bold">AI Market Insights</h1>
            </div>
            <p className="text-purple-100 text-sm">Smart recommendations for better profits</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Trending Crops */}
        <Card className="border-2 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Trending Crops
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div>
                <p className="font-bold text-gray-900">Wheat</p>
                <p className="text-sm text-gray-600">High demand this week</p>
              </div>
              <div className="text-right">
                <Badge className="bg-green-600 mb-1">+15%</Badge>
                <p className="text-sm text-gray-600">₹55/kg</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <p className="font-bold text-gray-900">Rice</p>
                <p className="text-sm text-gray-600">Growing demand</p>
              </div>
              <div className="text-right">
                <Badge className="bg-blue-600 mb-1">+12%</Badge>
                <p className="text-sm text-gray-600">₹70/kg</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Price Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Price Trends (Last 7 days)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={priceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="wheat" stroke="#16a34a" strokeWidth={2} />
                <Line type="monotone" dataKey="rice" stroke="#2563eb" strokeWidth={2} />
                <Line type="monotone" dataKey="cotton" stroke="#9333ea" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                <span>Wheat</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                <span>Rice</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-600 rounded-full"></div>
                <span>Cotton</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Best Time to Sell */}
        <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-600" />
              Best Time to Sell
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-4 bg-white rounded-lg">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 mb-1">Wheat - Sell Now</p>
                  <p className="text-sm text-gray-600">
                    Market demand is at peak. Expected 15% price increase for next 3 days.
                  </p>
                </div>
              </div>
            </div>
            <div className="p-4 bg-white rounded-lg">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 mb-1">Rice - Wait 2 Days</p>
                  <p className="text-sm text-gray-600">
                    Better prices expected next week due to increased demand.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Market Forecast */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              7-Day Price Forecast
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-900 font-semibold">Wheat</span>
              <div className="flex items-center gap-2">
                <span className="text-gray-600">₹50/kg</span>
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-green-600 font-semibold">₹57/kg</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-900 font-semibold">Rice</span>
              <div className="flex items-center gap-2">
                <span className="text-gray-600">₹70/kg</span>
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-green-600 font-semibold">₹75/kg</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-900 font-semibold">Cotton</span>
              <div className="flex items-center gap-2">
                <span className="text-gray-600">₹48/kg</span>
                <TrendingDown className="w-4 h-4 text-red-600" />
                <span className="text-red-600 font-semibold">₹45/kg</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* High Demand Products */}
        <Card>
          <CardHeader>
            <CardTitle>High Demand Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {['Organic Wheat', 'Basmati Rice', 'Red Onions'].map((product, index) => (
                <div key={product} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{product}</p>
                    <p className="text-xs text-gray-600">High buyer interest</p>
                  </div>
                  <Badge variant="secondary">Hot</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
