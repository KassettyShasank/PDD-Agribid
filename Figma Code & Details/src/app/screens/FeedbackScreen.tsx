import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { ArrowLeft, Star } from 'lucide-react';

export default function FeedbackScreen() {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const navigate = useNavigate();

  const handleSubmit = () => {
    // Submit feedback
    navigate('/farmer-dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white p-6">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-green-500 rounded-lg">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold">Rate Your Experience</h1>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6"
      >
        <div className="bg-white rounded-3xl shadow-lg p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">How was your experience?</h2>
            <p className="text-gray-600">Rate your transaction with Green Valley Trading</p>
          </div>

          {/* Star Rating */}
          <div className="flex justify-center gap-2 mb-8">
            {[1, 2, 3, 4, 5].map((star) => (
              <motion.button
                key={star}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                onClick={() => setRating(star)}
                className="p-1"
              >
                <Star
                  className={`w-12 h-12 ${
                    star <= (hoveredRating || rating)
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  } transition-colors`}
                />
              </motion.button>
            ))}
          </div>

          {rating > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-6"
            >
              <p className="text-xl font-semibold text-gray-900">
                {rating === 5 && "Excellent! 🌟"}
                {rating === 4 && "Great! 👍"}
                {rating === 3 && "Good! 😊"}
                {rating === 2 && "Fair 😐"}
                {rating === 1 && "Poor 😞"}
              </p>
            </motion.div>
          )}

          {/* Comment */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Share your experience (optional)
            </label>
            <Textarea
              placeholder="Tell us about your experience with this dealer..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="min-h-[120px]"
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={rating === 0}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-6 disabled:opacity-50"
          >
            Submit Feedback
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
