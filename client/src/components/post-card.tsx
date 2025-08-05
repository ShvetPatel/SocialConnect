import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ThumbsUp, MessageCircle, Share, MoreHorizontal } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface PostCardProps {
  post: any;
  onLike: () => void;
  isLiking: boolean;
}

export default function PostCard({ post, onLike, isLiking }: PostCardProps) {
  const { toast } = useToast();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  const commentMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/posts/${post.id}/comments`, {
        content: commentText,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setCommentText("");
      toast({
        title: "Comment added",
        description: "Your comment has been posted.",
      });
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
        description: "Failed to add comment",
        variant: "destructive",
      });
    },
  });

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
  };

  const getFullName = (user: any) => {
    return `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User';
  };

  const getProfessionalTitle = (user: any) => {
    switch (user.professionalStatus) {
      case "doctor":
        return `${user.specialty ? `${user.specialty} ` : ''}Physician`;
      case "resident":
        return `${user.specialty ? `${user.specialty} ` : ''}Resident`;
      case "medical_student":
        return "Medical Student";
      case "premed":
        return "Pre-Med Student";
      default:
        return "Medical Professional";
    }
  };

  const formatTime = (timestamp: string) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
      return 'Recently';
    }
  };

  const getInstitution = (user: any) => {
    if (user.workOrganization) return user.workOrganization;
    if (user.institution) return user.institution;
    return "";
  };

  const renderContent = (content: string) => {
    // Simple hashtag highlighting
    return content.split(' ').map((word, index) => {
      if (word.startsWith('#')) {
        return (
          <span key={index} className="text-blue-600 font-medium">
            {word}{' '}
          </span>
        );
      }
      return word + ' ';
    });
  };

  return (
    <Card className="border-0 border-b border-gray-200 rounded-none">
      <div className="p-4">
        <div className="flex items-start space-x-3 mb-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={post.author.profileImageUrl || ""} />
            <AvatarFallback>
              {getInitials(post.author.firstName, post.author.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-sm">{getFullName(post.author)}</h3>
              <span className="text-xs text-gray-500">•</span>
              <span className="text-xs text-gray-500">
                {formatTime(post.createdAt)}
              </span>
            </div>
            <p className="text-xs text-gray-600">
              {getProfessionalTitle(post.author)}
              {getInstitution(post.author) && ` at ${getInstitution(post.author)}`}
            </p>
          </div>
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="w-4 h-4 text-gray-400" />
          </Button>
        </div>
        
        <div className="mb-3">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {renderContent(post.content)}
          </p>
        </div>

        {/* Engagement Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <Button
            variant="ghost"
            size="sm"
            onClick={onLike}
            disabled={isLiking}
            className={`flex items-center space-x-2 ${
              post.isLiked 
                ? "text-blue-600 hover:text-blue-700" 
                : "text-gray-600 hover:text-blue-600"
            }`}
          >
            <ThumbsUp className={`w-4 h-4 ${post.isLiked ? "fill-current" : ""}`} />
            <span className="text-sm">{post.likesCount}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-2 text-gray-600 hover:text-blue-600"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="text-sm">{post.commentsCount}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="flex items-center space-x-2 text-gray-600 hover:text-blue-600"
          >
            <Share className="w-4 h-4" />
            <span className="text-sm">Share</span>
          </Button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex space-x-2 mb-3">
              <input
                type="text"
                placeholder="Add a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && commentText.trim() && !commentMutation.isPending) {
                    commentMutation.mutate();
                  }
                }}
              />
              <Button
                size="sm"
                onClick={() => commentMutation.mutate()}
                disabled={!commentText.trim() || commentMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {commentMutation.isPending ? "..." : "Post"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
