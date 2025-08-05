import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface UserCardProps {
  user: any;
  onConnect: () => void;
  isConnecting: boolean;
  currentUserId: string;
}

export default function UserCard({ user, onConnect, isConnecting, currentUserId }: UserCardProps) {
  const { data: connectionStatus } = useQuery({
    queryKey: ["/api/connections/status", user.id],
    enabled: user.id !== currentUserId,
    retry: false,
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
        return `Medical Student${user.yearInProgram ? ` - Year ${user.yearInProgram}` : ''}`;
      case "premed":
        return `Pre-Med Student${user.yearInProgram ? ` - Year ${user.yearInProgram}` : ''}`;
      default:
        return "Medical Professional";
    }
  };

  const getInstitution = (user: any) => {
    if (user.workOrganization) return user.workOrganization;
    if (user.institution) return user.institution;
    return "";
  };

  const getSpecialtyColor = (status: string) => {
    switch (status) {
      case "doctor":
        return "bg-green-100 text-green-700";
      case "resident":
        return "bg-red-100 text-red-600";
      case "medical_student":
        return "bg-blue-100 text-blue-600";
      case "premed":
        return "bg-purple-100 text-purple-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getConnectionButtonText = () => {
    if (user.id === currentUserId) return null;
    if (!connectionStatus) return "Connect";
    if (connectionStatus.status === "accepted") return "Connected";
    if (connectionStatus.status === "pending") {
      return connectionStatus.requesterId === currentUserId ? "Pending" : "Accept";
    }
    return "Connect";
  };

  const getConnectionButtonStyle = () => {
    if (connectionStatus?.status === "accepted") {
      return "bg-blue-600 text-white";
    }
    return "border border-blue-600 text-blue-600 hover:bg-blue-50";
  };

  const buttonText = getConnectionButtonText();

  return (
    <Card className="border-0 border-b border-gray-200 rounded-none">
      <div className="p-4">
        <div className="flex items-center space-x-3">
          <Avatar className="w-12 h-12">
            <AvatarImage src={user.profileImageUrl || ""} />
            <AvatarFallback>
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold">{getFullName(user)}</h3>
            <p className="text-sm text-gray-600">{getProfessionalTitle(user)}</p>
            {getInstitution(user) && (
              <p className="text-xs text-gray-500">{getInstitution(user)}</p>
            )}
            {user.location && (
              <p className="text-xs text-gray-500">{user.location}</p>
            )}
            <div className="flex items-center space-x-2 mt-1">
              {user.specialty && (
                <Badge className={`text-xs px-2 py-1 ${getSpecialtyColor(user.professionalStatus)}`}>
                  {user.specialty}
                </Badge>
              )}
              <span className="text-xs text-gray-500">
                {/* TODO: Add connection count */}
                Medical Professional
              </span>
            </div>
          </div>
          {buttonText && (
            <Button
              size="sm"
              onClick={onConnect}
              disabled={isConnecting || connectionStatus?.status === "accepted" || connectionStatus?.status === "pending"}
              className={`px-4 py-1 rounded-lg text-sm font-medium ${getConnectionButtonStyle()}`}
            >
              {isConnecting ? "..." : buttonText}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
