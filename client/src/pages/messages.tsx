import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import BottomNavigation from "@/components/bottom-navigation";
import { Edit, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Messages() {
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

  const { data: conversations, isLoading: conversationsLoading } = useQuery({
    queryKey: ["/api/conversations"],
    enabled: !!user,
    retry: false,
  });

  if (authLoading || conversationsLoading) {
    return (
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <Skeleton className="w-20 h-6" />
            <Skeleton className="w-6 h-6" />
          </div>
        </div>
        <div className="space-y-4 p-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center space-x-3">
              <Skeleton className="w-12 h-12 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="w-24 h-4" />
                  <Skeleton className="w-8 h-3" />
                </div>
                <Skeleton className="w-48 h-3" />
              </div>
              <Skeleton className="w-3 h-3 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!user) return null;

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
  };

  const getFullName = (user: any) => {
    return `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User';
  };

  const formatTime = (timestamp: string) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="max-w-md mx-auto bg-gray-50 dark:bg-gray-900 min-h-screen relative">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Messages</h1>
          <Button variant="ghost" size="sm">
            <Edit className="w-5 h-5 text-blue-600" />
          </Button>
        </div>
      </div>

      {/* Message List */}
      <div className="pb-20 px-4 mt-4 space-y-3">
        {conversations && Array.isArray(conversations) && conversations.length > 0 ? (
          conversations.map((conversation: any) => (
            <div
              key={conversation.user.id}
              className="bg-white dark:bg-gray-800 p-4 flex items-center space-x-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer rounded-xl shadow-sm border border-gray-100 dark:border-gray-700"
            >
              <Avatar className="w-12 h-12">
                <AvatarImage src={conversation.user.profileImageUrl || ""} />
                <AvatarFallback>
                  {getInitials(conversation.user.firstName, conversation.user.lastName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">{getFullName(conversation.user)}</h3>
                  <span className="text-xs text-gray-500">
                    {formatTime(conversation.lastMessage.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 truncate">
                  {conversation.lastMessage.content}
                </p>
              </div>
              <div className="flex flex-col items-end space-y-1">
                {!conversation.lastMessage.isRead && 
                 conversation.lastMessage.senderId !== user.id && (
                  <span className="w-3 h-3 bg-blue-600 rounded-full"></span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white dark:bg-gray-800 p-8 text-center text-gray-500 dark:text-gray-400 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
              <MessageSquare className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">No conversations yet</h3>
            <p className="text-sm">Connect with medical professionals to start messaging</p>
          </div>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}
