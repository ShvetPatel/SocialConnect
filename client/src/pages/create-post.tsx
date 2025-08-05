import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { X, Image, FileText } from "lucide-react";
import { useLocation } from "wouter";

const COMMON_TAGS = [
  "#EmergencyMedicine",
  "#MedicalEducation", 
  "#CaseStudy",
  "#Cardiology",
  "#Neurology",
  "#Surgery",
  "#MedicalStudent",
  "#PreMed",
  "#Research"
];

export default function CreatePost() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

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

  const createPostMutation = useMutation({
    mutationFn: async () => {
      const postContent = selectedTags.length > 0 
        ? `${content}\n\n${selectedTags.join(" ")}`
        : content;
      
      await apiRequest("/api/posts", {
        method: "POST",
        body: JSON.stringify({
          content: postContent,
          visibility,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Post created",
        description: "Your post has been shared with the community.",
      });
      navigate("/");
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
        description: "Failed to create post",
        variant: "destructive",
      });
    },
  });

  if (authLoading) return null;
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
        return "Medical Student";
      case "premed":
        return "Pre-Med Student";
      default:
        return "Medical Professional";
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const canPost = content.trim().length > 0 && !createPostMutation.isPending;

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
            <X className="w-5 h-5 text-gray-600" />
          </Button>
          <h1 className="text-lg font-semibold">Create Post</h1>
        </div>
        <Button
          onClick={() => createPostMutation.mutate()}
          disabled={!canPost}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          {createPostMutation.isPending ? "Posting..." : "Post"}
        </Button>
      </div>

      {/* Post Creation Form */}
      <div className="p-4">
        <div className="flex items-start space-x-3 mb-4">
          <Avatar className="w-10 h-10">
            <AvatarImage src={user.profileImageUrl || ""} />
            <AvatarFallback>{getInitials(user.firstName, user.lastName)}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-sm">{getFullName()}</h3>
            <p className="text-xs text-gray-600">{getProfessionalTitle()}</p>
          </div>
        </div>

        <Textarea
          placeholder="Share your medical insights, experiences, or questions with the community..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="border-none resize-none outline-none text-sm leading-relaxed min-h-32 focus:ring-0 focus:border-none"
          maxLength={2000}
        />

        {/* Post Options */}
        <div className="border-t border-gray-200 pt-4 mt-4">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <Button variant="outline" className="flex items-center justify-center space-x-2 py-3">
              <Image className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-600">Photo</span>
            </Button>
            <Button variant="outline" className="flex items-center justify-center space-x-2 py-3">
              <FileText className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-600">Document</span>
            </Button>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Add relevant tags:</label>
            <div className="flex flex-wrap gap-2">
              {COMMON_TAGS.map((tag) => (
                <Badge
                  key={tag}
                  variant={selectedTags.includes(tag) ? "default" : "outline"}
                  className={`cursor-pointer ${
                    selectedTags.includes(tag)
                      ? "bg-green-100 text-green-700 border-green-300"
                      : "border-gray-300 text-gray-600 hover:bg-gray-50"
                  }`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Visibility:</label>
            <Select value={visibility} onValueChange={setVisibility}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">All medical professionals</SelectItem>
                <SelectItem value="connections">My connections only</SelectItem>
                <SelectItem value="doctors">Doctors only</SelectItem>
                <SelectItem value="students">Students only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
