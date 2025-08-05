import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Stethoscope, Users, MessageSquare, BookOpen } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <Stethoscope className="h-16 w-16 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            MedConnect
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
            The professional network for medical professionals. Connect, learn, and grow your career in healthcare.
          </p>
          <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
            <Button size="lg" className="w-full sm:w-auto" asChild>
              <a href="/api/login">Get Started</a>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              Learn More
            </Button>
          </div>
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg">
            <CardHeader>
              <Users className="h-12 w-12 text-blue-600 dark:text-blue-400 mb-4" />
              <CardTitle className="text-gray-900 dark:text-white">Connect</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300">
                Network with doctors, residents, medical students, and pre-med students worldwide.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg">
            <CardHeader>
              <MessageSquare className="h-12 w-12 text-green-600 dark:text-green-400 mb-4" />
              <CardTitle className="text-gray-900 dark:text-white">Collaborate</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300">
                Share insights, discuss cases, and collaborate on research projects.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg">
            <CardHeader>
              <BookOpen className="h-12 w-12 text-purple-600 dark:text-purple-400 mb-4" />
              <CardTitle className="text-gray-900 dark:text-white">Learn</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300">
                Access educational content, stay updated with medical advances.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Ready to join the community?
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
            Connect with thousands of medical professionals today.
          </p>
          <Button size="lg" asChild>
            <a href="/api/login">Join MedConnect</a>
          </Button>
        </div>
      </div>
    </div>
  );
}