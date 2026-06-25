import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { logout as apiLogout } from "../../services/api";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Sparkles, User, LogOut, Settings } from "lucide-react";
import {
  fetchSessionUser,
  getRoleDashboardPath,
  getRoleLabel,
  getStoredSessionUser,
  getUserInitials,
} from "../../utils/auth";

interface NavbarProps {
  userName?: string;
  userRole?: string;
  userInitials?: string;
}

export function Navbar({ userName, userRole, userInitials }: NavbarProps) {
  const navigate = useNavigate();
  const [sessionName, setSessionName] = useState(userName || "");
  const [sessionRole, setSessionRole] = useState(userRole || "");
  const [sessionInitials, setSessionInitials] = useState(userInitials || "U");

  useEffect(() => {
    const load = async () => {
      const stored = getStoredSessionUser();
      if (stored) {
        setSessionName(stored.name || "");
        setSessionRole(getRoleLabel(stored.role));
        setSessionInitials(getUserInitials(stored.name));
      }
      const user = await fetchSessionUser();
      if (user) {
        setSessionName(user.name || "");
        setSessionRole(getRoleLabel(user.role));
        setSessionInitials(getUserInitials(user.name));
      }
    };
    load();
  }, [userName, userRole, userInitials]);

  const displayName = userName || sessionName || "Foydalanuvchi";
  const displayRole = userRole || sessionRole || "Foydalanuvchi";
  const displayInitials = userInitials || sessionInitials || "U";

  const handleLogout = () => {
    apiLogout().finally(() => {
      navigate("/login");
    });
  };

  const navigateRole = async () => {
    const user = await fetchSessionUser();
    if (!user) {
      navigate("/login");
      return;
    }
    navigate(getRoleDashboardPath(user.role));
  };

  return (
    <header className="border-b bg-white sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                NUTQMEDIA
              </h1>
              <p className="text-xs text-gray-600">{displayRole}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="hidden md:block text-right cursor-pointer"
              onClick={navigateRole}
            >
              <div className="font-medium text-sm">{displayName}</div>
              <div className="text-xs text-gray-600">{displayRole}</div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Chiqish
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar>
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                      {displayInitials}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={navigateRole}>
                  <User className="mr-2 h-4 w-4" />
                  Boshqaruv paneli
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  Sozlamalar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  Chiqish
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
