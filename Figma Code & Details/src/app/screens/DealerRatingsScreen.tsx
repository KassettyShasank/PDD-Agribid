import { useNavigate } from 'react-router';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar } from '../components/ui/avatar';
import { Progress } from '../components/ui/progress';
import { ArrowLeft, Star, ThumbsUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { mockDealers } from '../data/mockData';

const reviews = [
  {
    id: '1',
    farmerName: 'Rajesh Kumar',
    rating: 5,
    comment: 'Excellent dealer! Payment was on time and pickup was smooth.',
    date: '2 days ago',
    verified: true
  },
  {
    id: '2',
    farmerName: 'Lakshmi Devi',
    rating: 4,
    comment: 'Good experience overall. Fair pricing and professional service.',
    date: '1 week ago',
    verified: true
  },
  {
    id: '3',
    farmerName: 'Murugan S',
    rating: 5,
    comment: 'Very trustworthy dealer. Highly recommended!',
    date: '2 weeks ago',
    verified: true
  }
];

const ratingDistribution = [
  { stars: 5, count: 156, percentage: 75 },
  { stars: 4, count: 38, percentage: 18 },
  { stars: 3, count: 10, percentage: 5 },
  { stars: 2, count: 3, percentage: 1 },
  { stars: 1, count: 1, percentage: 1 }
];

export default function DealerRatingsScreen() {
  const navigate = useNavigate();
  const dealer = mockDealers[0];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-blue-600 text-white p-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-blue-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold">Dealer Reviews</h1>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Dealer Summary */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-4 mb-4">
              <Avatar className="w-16 h-16 bg-blue-600 text-white flex items-center justify-center text-2xl">
                {dealer.name[0]}
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-xl font-bold text-gray-900">{dealer.name}</h2>
                  {dealer.verified && (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">{dealer.location}</p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    <span className="text-2xl font-bold text-gray-900">{dealer.rating}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {dealer.totalPurchases} purchases
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Badge className="bg-green-100 text-green-800">
                Trust Score: {dealer.trustScore}%
              </Badge>
              <Badge className="bg-blue-100 text-blue-800">
                Verified Dealer
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Rating Distribution */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-bold text-gray-900 mb-4">Rating Distribution</h3>
            <div className="space-y-3">
              {ratingDistribution.map((dist) => (
                <div key={dist.stars} className="flex items-center gap-3">
                  <div className="flex items-center gap-1 w-16">
                    <span className="text-sm font-semibold text-gray-900">{dist.stars}</span>
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  </div>
                  <Progress value={dist.percentage} className="flex-1 h-2" />
                  <span className="text-sm text-gray-600 w-12 text-right">{dist.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Trust Indicators */}
        <Card className="border-2 border-green-200 bg-green-50">
          <CardContent className="p-6">
            <h3 className="font-bold text-gray-900 mb-4">Trust Indicators</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <p className="text-sm text-gray-700">Identity verified with government documents</p>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <p className="text-sm text-gray-700">100% on-time payment record</p>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <p className="text-sm text-gray-700">Active for 2+ years on platform</p>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <p className="text-sm text-gray-700">Zero fraud reports</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reviews */}
        <div>
          <h3 className="font-bold text-gray-900 mb-4">Recent Reviews</h3>
          <div className="space-y-4">
            {reviews.map((review) => (
              <Card key={review.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="w-10 h-10 bg-gray-200 text-gray-700 flex items-center justify-center">
                        {review.farmerName[0]}
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900">{review.farmerName}</p>
                          {review.verified && (
                            <Badge className="bg-green-100 text-green-800 text-xs">Verified</Badge>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">{review.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700">{review.comment}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-green-600">
                      <ThumbsUp className="w-4 h-4" />
                      <span>Helpful</span>
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Scam Prevention */}
        <Card className="border-2 border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-yellow-900 mb-1">Scam Prevention Tips</p>
                <ul className="text-sm text-yellow-800 space-y-1">
                  <li>• Always verify dealer identity before transactions</li>
                  <li>• Use in-app communication for all discussions</li>
                  <li>• Report suspicious behavior immediately</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
