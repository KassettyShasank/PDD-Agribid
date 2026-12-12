import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Sprout, Phone, Lock, Mail } from 'lucide-react';

export default function LoginScreen() {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const { setUser } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const role = location.state?.role || 'farmer';

  const handlePasswordLogin = () => {
    // Mock login
    setUser({
      id: '1',
      name: 'Rajesh Kumar',
      mobile: mobile,
      role: role,
      verified: true,
      rating: 4.5
    });
    
    if (role === 'farmer') {
      navigate('/farmer-profile-setup');
    } else if (role === 'dealer') {
      navigate('/dealer-dashboard');
    } else {
      navigate('/admin-dashboard');
    }
  };

  const handleSendOTP = () => {
    setOtpSent(true);
  };

  const handleOTPLogin = () => {
    setUser({
      id: '1',
      name: 'Rajesh Kumar',
      mobile: mobile,
      role: role,
      verified: true,
      rating: 4.5
    });
    
    if (role === 'farmer') {
      navigate('/farmer-profile-setup');
    } else if (role === 'dealer') {
      navigate('/dealer-dashboard');
    } else {
      navigate('/admin-dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex flex-col">
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-2xl mb-4">
              <Sprout className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h1>
            <p className="text-gray-600">Login to your account</p>
          </div>

          <div className="bg-white rounded-3xl shadow-lg p-8">
            <Tabs defaultValue="password" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="password">Password</TabsTrigger>
                <TabsTrigger value="otp">OTP</TabsTrigger>
              </TabsList>

              <TabsContent value="password" className="space-y-4">
                <div>
                  <Label htmlFor="mobile">Mobile Number</Label>
                  <div className="relative mt-2">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="mobile"
                      type="tel"
                      placeholder="Enter mobile number"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Button
                  onClick={handlePasswordLogin}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-6"
                >
                  Login
                </Button>
              </TabsContent>

              <TabsContent value="otp" className="space-y-4">
                <div>
                  <Label htmlFor="mobile-otp">Mobile Number</Label>
                  <div className="relative mt-2">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="mobile-otp"
                      type="tel"
                      placeholder="Enter mobile number"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {otpSent && (
                  <div>
                    <Label htmlFor="otp">Enter OTP</Label>
                    <div className="relative mt-2">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="otp"
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        className="pl-10"
                        maxLength={6}
                      />
                    </div>
                  </div>
                )}

                {!otpSent ? (
                  <Button
                    onClick={handleSendOTP}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-6"
                  >
                    Send OTP
                  </Button>
                ) : (
                  <Button
                    onClick={handleOTPLogin}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-6"
                  >
                    Verify & Login
                  </Button>
                )}
              </TabsContent>
            </Tabs>

            <div className="mt-6 text-center">
              <p className="text-gray-600">
                Don't have an account?{' '}
                <button
                  onClick={() => navigate('/signup', { state: { role } })}
                  className="text-green-600 font-semibold hover:underline"
                >
                  Sign Up
                </button>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
