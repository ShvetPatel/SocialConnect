import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { UserPlus, UserCheck, UserX, MessageSquare } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User, Connection } from "@shared/schema";

interface UserCardProps {
  user: User;
  currentUser?: User;
  connection?: Connection;
  showConnectButton?: boolean;
}

export default function UserCard({ user, currentUser, connection, showConnectButton = true }: UserCardProps) {
  const [connectionStatus, setConnectionStatus] = useState(connection?.status || null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const connectMutation = useMutation({
    mutationFn: (addresseeId: string) =>
      apiRequest(`/api/connections`, {
        method: "POST",
        body: JSON.stringify({ addresseeId }),
      }),
    onSuccess: () => {
      setConnectionStatus("pending");
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      toast({
        title: "Connection request sent",
        description: `Your connection request has been sent to ${user.firstName} ${user.lastName}`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send connection request",
        variant: "destructive",
      });
    },
  });

  const updateConnectionMutation = useMutation({
    mutationFn: ({ connectionId, status }: { connectionId: string; status: string }) =>
      apiRequest(`/api/connections/${connectionId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: (_, variables) => {
      setConnectionStatus(variables.status);
      queryClient.invalidateQueries({ queryKey: ["/api/connections"] });
      toast({
        title: variables.status === "accepted" ? "Connection accepted" : "Connection declined",
        description: `You have ${variables.status} the connection request`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update connection",
        variant: "destructive",
      });
    },
  });

  const handleConnect = () => {
    if (!currentUser) return;
    connectMutation.mutate(user.id);
  };

  const handleAcceptConnection = () => {
    if (!connection) return;
    updateConnectionMutation.mutate({ connectionId: connection.id, status: "accepted" });
  };

  const handleDeclineConnection = () => {
    if (!connection) return;
    updateConnectionMutation.mutate({ connectionId: connection.id, status: "declined" });
  };

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  };

  const getProfessionalDisplay = (status: string) => {
    switch (status) {
      case 'doctor': return 'Doctor';
      case 'resident': return 'Resident';
      case 'medical_student': return 'Medical Student';
      case 'premed': return 'Pre-Med';
      default: return status;
    }
  };

  const getConnectionButton = () => {
    if (!currentUser || !showConnectButton || currentUser.id === user.id) return null;

    // If there's a pending connection request TO this user
    if (connection && connection.status === "pending" && connection.requesterId === currentUser.id) {
      return (
        <Button variant="outline" size="sm" disabled>
          <UserCheck className="h-4 w-4 mr-2" />
          Pending
        </Button>
      );
    }

    // If there's a pending connection request FROM this user
    if (connection && connection.status === "pending" && connection.addresseeId === currentUser.id) {
      return (
        <div className="flex space-x-2">
          <Button
            size="sm"
            onClick={handleAcceptConnection}
            disabled={updateConnectionMutation.isPending}
          >
            <UserCheck className="h-4 w-4 mr-2" />
            Accept
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDeclineConnection}
            disabled={updateConnectionMutation.isPending}
          >
            <UserX className="h-4 w-4 mr-2" />
            Decline
          </Button>
        </div>
      );
    }

    // If already connected
    if (connection && connection.status === "accepted") {
      return (
        <div className="flex space-x-2">
          <Button variant="outline" size="sm">
            <MessageSquare className="h-4 w-4 mr-2" />
            Message
          </Button>
          <Badge variant="secondary">Connected</Badge>
        </div>
      );
    }

    // If no connection exists
    return (
      <Button
        size="sm"
        onClick={handleConnect}
        disabled={connectMutation.isPending}
      >
        <UserPlus className="h-4 w-4 mr-2" />
        Connect
      </Button>
    );
  };

  return (
    <Card className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={user.profileImageUrl || undefined} />
            <AvatarFallback className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {user.firstName} {user.lastName}
            </h3>
            <div className="flex items-center space-x-2 mt-1">
              <Badge variant="outline" className="text-xs">
                {getProfessionalDisplay(user.professionalStatus)}
              </Badge>
              {user.specialty && (
                <Badge variant="secondary" className="text-xs">
                  {user.specialty}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-2 mb-4">
          {user.institution && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              📚 {user.institution}
            </p>
          )}
          {user.workOrganization && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              🏥 {user.workOrganization}
            </p>
          )}
          {user.location && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              📍 {user.location}
            </p>
          )}
          {user.yearInProgram && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              🎓 {user.yearInProgram}
            </p>
          )}
        </div>

        {user.bio && (
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-4 line-clamp-3">
            {user.bio}
          </p>
        )}

        <div className="flex justify-end">
          {getConnectionButton()}
        </div>
      </CardContent>
    </Card>
  );
}