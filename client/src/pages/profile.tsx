import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import BottomNavigation from "@/components/bottom-navigation";
import { Settings, Pen, Plus, Hospital, GraduationCap, Award } from "lucide-react";

export default function Profile() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: connections } = useQuery({
    queryKey: ["/api/connections"],
    enabled: !!user,
    retry: false,
  });

  const { data: userPosts } = useQuery({
    queryKey: ["/api/posts"],
    enabled: !!user,
    retry: false,
  });

  if (authLoading) {
    return (
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <Skeleton className="w-16 h-6" />
            <Skeleton className="w-6 h-6" />
          </div>
        </div>
        <div className="p-6 text-center">
          <Skeleton className="w-20 h-20 rounded-full mx-auto mb-3" />
          <Skeleton className="w-32 h-6 mx-auto mb-2" />
          <Skeleton className="w-48 h-4 mx-auto mb-1" />
          <Skeleton className="w-40 h-4 mx-auto" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
  };

  const getFullName = () => {
    return `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User';
  };

  const getProfessionalTitle = () => {
    switch (user.professionalStatus) {
      case "doctor":
        return `${user.specialty ? `${user.specialty} ` : ''}Physician`;
      case "resident":
        return `${user.specialty ? `${user.specialty} ` : ''}Resident`;
      case "medical_student":
        return `Medical Student${user.yearInProgram ? ` - Year ${user.yearInProgram}` : ''}`;
      case "premed":
        return `Pre-Med Student${user.yearInProgram ? ` - Year ${user.yearInProgram}` : ''}`;
      default:
        return "Medical Professional";
    }
  };

  const connectionsCount = connections?.length || 0;
  const postsCount = userPosts?.filter((post: any) => post.authorId === user.id)?.length || 0;

  return (
    <div className="max-w-md mx-auto bg-gray-50 dark:bg-gray-900 min-h-screen relative">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Profile</h1>
          <Button variant="ghost" size="sm">
            <Settings className="w-5 h-5 text-gray-600" />
          </Button>
        </div>
      </div>

      {/* Profile Content */}
      <div className="pb-20">
        {/* Profile Header */}
        <div className="bg-white dark:bg-gray-800 mx-4 mt-4 p-6 text-center rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <Avatar className="w-20 h-20 mx-auto mb-3">
            <AvatarImage src={user.profileImageUrl || ""} />
            <AvatarFallback className="text-xl">{getInitials(user.firstName, user.lastName)}</AvatarFallback>
          </Avatar>
          <h2 className="text-xl font-semibold">{getFullName()}</h2>
          <p className="text-gray-600 text-sm">{getProfessionalTitle()}</p>
          <p className="text-gray-500 text-sm">
            {user.institution && user.location 
              ? `${user.institution} • ${user.location}`
              : user.institution || user.location || ""}
          </p>
          <div className="flex justify-center space-x-6 mt-4 text-sm">
            <div className="text-center">
              <div className="font-semibold">{connectionsCount}</div>
              <div className="text-gray-600">Connections</div>
            </div>
            <div className="text-center">
              <div className="font-semibold">{postsCount}</div>
              <div className="text-gray-600">Posts</div>
            </div>
          </div>
        </div>

        {/* About Section */}
        <Card className="mx-4 mb-4 border-0 border-b border-gray-200 rounded-none">
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold">About</h3>
              <Button variant="ghost" size="sm">
                <Pen className="w-4 h-4 text-blue-600" />
              </Button>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">
              {user.bio || "Add a bio to tell other medical professionals about yourself and your interests."}
            </p>
          </CardContent>
        </Card>

        {/* Experience Section */}
        <Card className="mx-4 mb-4 border-0 border-b border-gray-200 rounded-none">
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold">Experience</h3>
              <Button variant="ghost" size="sm">
                <Plus className="w-4 h-4 text-blue-600" />
              </Button>
            </div>
            <div className="space-y-4">
              {user.workOrganization && (
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <Hospital className="w-5 h-5 text-red-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">{getProfessionalTitle()}</h4>
                    <p className="text-sm text-gray-600">{user.workOrganization}</p>
                    <p className="text-xs text-gray-500">Current</p>
                  </div>
                </div>
              )}
              {!user.workOrganization && (
                <p className="text-sm text-gray-500">Add your work experience to showcase your background.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Education Section */}
        <Card className="mx-4 mb-4 border-0 border-b border-gray-200 rounded-none">
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold">Education</h3>
              <Button variant="ghost" size="sm">
                <Plus className="w-4 h-4 text-blue-600" />
              </Button>
            </div>
            <div className="space-y-4">
              {user.institution && (
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <GraduationCap className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">
                      {user.professionalStatus === "doctor" ? "Medical Degree" : 
                       user.professionalStatus === "medical_student" ? "Medical Student" :
                       user.professionalStatus === "premed" ? "Pre-Medical Studies" : "Education"}
                    </h4>
                    <p className="text-sm text-gray-600">{user.institution}</p>
                    <p className="text-xs text-gray-500">
                      {user.yearInProgram ? `Year ${user.yearInProgram}` : "Current"}
                    </p>
                  </div>
                </div>
              )}
              {!user.institution && (
                <p className="text-sm text-gray-500">Add your educational background.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Skills Section */}
        <Card className="mx-4 border-0 rounded-none">
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold">Skills & Specialties</h3>
              <Button variant="ghost" size="sm">
                <Plus className="w-4 h-4 text-blue-600" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {user.specialty && (
                <Badge variant="secondary" className="bg-green-100 text-green-700">
                  {user.specialty}
                </Badge>
              )}
              {user.professionalStatus === "doctor" && (
                <>
                  <Badge variant="secondary" className="bg-red-100 text-red-600">Medical Practice</Badge>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-600">Patient Care</Badge>
                </>
              )}
              {user.professionalStatus === "medical_student" && (
                <>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-600">Medical Education</Badge>
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-600">Clinical Training</Badge>
                </>
              )}
              {user.professionalStatus === "premed" && (
                <>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-600">Pre-Medical Studies</Badge>
                  <Badge variant="secondary" className="bg-green-100 text-green-600">MCAT Preparation</Badge>
                </>
              )}
              {(!user.specialty && user.professionalStatus === "doctor") && (
                <p className="text-sm text-gray-500">Add your medical specialties and skills.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  );
}
