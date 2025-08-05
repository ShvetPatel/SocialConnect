import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserRound, Users, MessageCircle, GraduationCap } from "lucide-react";

export default function Landing() {
  const handleSignIn = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-600 to-blue-700">
      {/* Mobile App Container */}
      <div className="max-w-md mx-auto bg-white min-h-screen relative">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 text-center">
          <div className="mb-4">
            <UserRound className="w-16 h-16 mx-auto mb-2" />
            <h1 className="text-2xl font-bold">MedConnect</h1>
            <p className="text-blue-100 text-sm">Professional Medical Network</p>
          </div>
        </div>

        {/* Onboarding Content */}
        <div className="flex-1 p-6 flex flex-col justify-center">
          <div className="text-center mb-8">
            <h2 className="text-xl font-semibold mb-3">Connect with Medical Professionals</h2>
            <p className="text-gray-600 leading-relaxed">Join a community of doctors, medical students, and pre-med students. Network, learn, and grow together.</p>
          </div>

          {/* Feature highlights */}
          <div className="space-y-4 mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <Users className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium">Professional Networking</h3>
                <p className="text-sm text-gray-600">Connect with peers and mentors</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium">Educational Content</h3>
                <p className="text-sm text-gray-600">Share knowledge and experiences</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-medium">Secure Messaging</h3>
                <p className="text-sm text-gray-600">Private conversations with professionals</p>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <div className="space-y-3">
            <Button 
              onClick={handleSignIn}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium"
            >
              Sign In with Replit
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
