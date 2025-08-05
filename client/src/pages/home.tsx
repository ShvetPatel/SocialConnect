import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import BottomNavigation from "@/components/bottom-navigation";
import PostCard from "@/components/post-card";
import { Search, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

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

  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ["/api/posts"],
    enabled: !!user,
    retry: false,
  });

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiRequest(`/api/posts/${postId}/like`, { method: "POST" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update post",
        variant: "destructive",
      });
    },
  });

  if (authLoading || postsLoading) {
    return (
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Skeleton className="w-8 h-8 rounded-full" />
              <Skeleton className="w-32 h-4" />
            </div>
            <div className="flex items-center space-x-4">
              <Skeleton className="w-4 h-4" />
              <Skeleton className="w-4 h-4" />
            </div>
          </div>
        </div>
        <div className="p-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-4">
              <div className="flex items-start space-x-3 mb-3">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="w-24 h-4" />
                  <Skeleton className="w-32 h-3" />
                </div>
              </div>
              <Skeleton className="w-full h-16 mb-3" />
              <div className="flex justify-between">
                <Skeleton className="w-12 h-6" />
                <Skeleton className="w-12 h-6" />
                <Skeleton className="w-12 h-6" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!user) return null;

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
  };

  const getTimeOfDay = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="max-w-md mx-auto bg-gray-50 dark:bg-gray-900 min-h-screen relative">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="w-8 h-8">
              <AvatarImage src={user.profileImageUrl || ""} />
              <AvatarFallback>{getInitials(user.firstName, user.lastName)}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                {getTimeOfDay()}, {user.firstName || "there"}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Welcome to MedConnect</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate("/search")}
            >
              <Search className="w-5 h-5 text-gray-600" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate("/messages")}
            >
              <MessageCircle className="w-5 h-5 text-gray-600" />
              {/* TODO: Add unread message indicator */}
            </Button>
          </div>
        </div>
      </div>

      {/* Feed Content */}
      <div className="pb-20">
        {/* Create Post Card */}
        <div className="bg-white dark:bg-gray-800 mx-4 mt-4 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <Button
            variant="ghost"
            className="w-full justify-start text-gray-500 dark:text-gray-400 h-12 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg"
            onClick={() => navigate("/create-post")}
          >
            <Avatar className="w-8 h-8 mr-3">
              <AvatarImage src={user.profileImageUrl || ""} />
              <AvatarFallback className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">{getInitials(user.firstName, user.lastName)}</AvatarFallback>
            </Avatar>
            Share your medical insights...
          </Button>
        </div>

        {/* Feed Posts */}
        <div className="px-4 space-y-4 mt-4">
          {posts && Array.isArray(posts) && posts.length > 0 ? (
            posts.map((post: any) => (
              <div key={post.id} className="rounded-xl overflow-hidden shadow-sm">
                <PostCard
                  post={post}
                  currentUser={user}
                  onLike={() => likeMutation.mutate(post.id)}
                />
              </div>
            ))
          ) : (
            <div className="bg-white dark:bg-gray-800 p-8 text-center text-gray-500 dark:text-gray-400 rounded-xl shadow-sm">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <MessageCircle className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Welcome to MedConnect!</h3>
              <p className="text-sm">Start connecting with medical professionals to see their updates and insights.</p>
            </div>
          )}
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
