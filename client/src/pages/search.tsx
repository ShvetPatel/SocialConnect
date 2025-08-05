import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import BottomNavigation from "@/components/bottom-navigation";
import UserCard from "@/components/user-card";
import { ArrowLeft, Filter } from "lucide-react";
import { useLocation } from "wouter";

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "doctor", label: "Doctors" },
  { value: "medical_student", label: "Students" },
  { value: "premed", label: "Pre-Med" },
];

export default function Search() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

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

  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ["/api/users/search", { q: searchQuery, filter: selectedFilter }],
    enabled: !!user && searchQuery.length >= 2,
    retry: false,
  });

  const connectMutation = useMutation({
    mutationFn: async (addresseeId: string) => {
      await apiRequest("/api/connections", { 
        method: "POST", 
        body: JSON.stringify({ addresseeId }) 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/search"] });
      toast({
        title: "Connection request sent",
        description: "Your connection request has been sent successfully.",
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
        description: "Failed to send connection request",
        variant: "destructive",
      });
    },
  });

  if (authLoading) {
    return (
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <div className="bg-white border-b border-gray-200 p-4">
          <Skeleton className="w-full h-10" />
        </div>
        <div className="p-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center space-x-3">
              <Skeleton className="w-12 h-12 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="w-24 h-4" />
                <Skeleton className="w-32 h-3" />
              </div>
              <Skeleton className="w-20 h-8" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-md mx-auto bg-gray-50 dark:bg-gray-900 min-h-screen relative">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Button>
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Search medical professionals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>
          <Button variant="ghost" size="sm">
            <Filter className="w-5 h-5 text-blue-600" />
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white dark:bg-gray-800 mx-4 mt-4 px-4 py-3 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex space-x-2 overflow-x-auto">
          {FILTER_OPTIONS.map((option) => (
            <Badge
              key={option.value}
              variant={selectedFilter === option.value ? "default" : "outline"}
              className={`cursor-pointer whitespace-nowrap ${
                selectedFilter === option.value 
                  ? "bg-blue-600 text-white" 
                  : "border-gray-300 text-gray-600 hover:bg-gray-50"
              }`}
              onClick={() => setSelectedFilter(option.value)}
            >
              {option.label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Search Results */}
      <div className="pb-20 px-4 mt-4 space-y-3">
        {searchQuery.length < 2 ? (
          <div className="p-8 text-center text-gray-500">
            <p>Enter at least 2 characters to search for medical professionals</p>
          </div>
        ) : searchLoading ? (
          <div className="p-4 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white border-b border-gray-200 p-4">
                <div className="flex items-center space-x-3">
                  <Skeleton className="w-12 h-12 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="w-32 h-4" />
                    <Skeleton className="w-48 h-3" />
                    <Skeleton className="w-24 h-3" />
                  </div>
                  <Skeleton className="w-20 h-8" />
                </div>
              </div>
            ))}
          </div>
        ) : searchResults && Array.isArray(searchResults) && searchResults.length > 0 ? (
          <div className="space-y-3">
            {searchResults.map((searchUser: any) => (
              <UserCard
                key={searchUser.id}
                user={searchUser}
                currentUser={user}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 p-8 text-center text-gray-500 dark:text-gray-400 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">No users found</h3>
            <p className="text-sm">Try adjusting your search criteria or filters</p>
          </div>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}
