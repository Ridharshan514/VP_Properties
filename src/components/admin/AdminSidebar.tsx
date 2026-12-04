import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Building2, MessageSquare, LogOut, Plus,
  Settings, ChevronLeft, ChevronRight, Sun, Moon, ScrollText, Users, FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const navItems = [
  { title: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { title: 'Properties', href: '/admin/properties', icon: Building2 },
  { title: 'Blog', href: '/admin/blog', icon: FileText },
  { title: 'Enquiries', href: '/admin/enquiries', icon: MessageSquare },
  { title: 'Activity Log', href: '/admin/audit-logs', icon: ScrollText },
  { title: 'Admin Users', href: '/admin/admins', icon: Users },
  { title: 'Settings', href: '/admin/settings', icon: Settings },
];

interface AdminSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function AdminSidebar({ collapsed, onToggle }: AdminSidebarProps) {
  const location = useLocation();
  const { signOut, user } = useAuth();
  const { theme, setTheme } = useTheme();

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  const NavItem = ({ item }: { item: typeof navItems[0] }) => {
    const content = (
      <Link
        to={item.href}
        className={cn(
          "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all",
          collapsed && "justify-center px-2",
          isActive(item.href)
            ? "bg-gold text-navy"
            : "text-white/70 hover:bg-white/10 hover:text-white"
        )}
      >
        <item.icon className="h-5 w-5 shrink-0" />
        {!collapsed && item.title}
      </Link>
    );

    if (collapsed) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>{content}</TooltipTrigger>
          <TooltipContent side="right">{item.title}</TooltipContent>
        </Tooltip>
      );
    }
    return content;
  };

  return (
    <aside className={cn(
      "fixed left-0 top-0 z-40 h-screen bg-navy text-white transition-all duration-300",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Header */}
      <div className={cn("flex h-16 items-center border-b border-white/10", collapsed ? "justify-center px-2" : "justify-between px-6")}>
        {!collapsed && (
          <Link to="/admin" className="flex items-center gap-2">
            <Building2 className="h-8 w-8 text-gold" />
            <div>
              <span className="font-display text-xl font-bold">VP Properties</span>
              <span className="block text-xs text-white/60">Admin Panel</span>
            </div>
          </Link>
        )}
        <Button variant="ghost" size="icon" onClick={onToggle} className="text-white/70 hover:bg-white/10 hover:text-white h-8 w-8">
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 p-2">
        {navItems.map((item) => <NavItem key={item.href} item={item} />)}
      </nav>

      {/* Quick Actions */}
      {!collapsed && (
        <div className="border-t border-white/10 p-4">
          <p className="mb-3 text-xs font-medium uppercase text-white/40">Quick Actions</p>
          <div className="flex flex-col gap-2">
            <Link to="/admin/properties/new">
              <Button variant="outline" size="sm" className="w-full justify-start border-white/20 text-white hover:bg-white/10">
                <Plus className="mr-2 h-4 w-4" />Add Property
              </Button>
            </Link>
            <Link to="/admin/enquiries">
              <Button variant="outline" size="sm" className="w-full justify-start border-white/20 text-white hover:bg-white/10">
                <MessageSquare className="mr-2 h-4 w-4" />View Enquiries
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Bottom: Theme + User + Logout */}
      <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 p-2">
        {/* Theme Toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size={collapsed ? "icon" : "sm"}
              className={cn("text-white/70 hover:bg-white/10 hover:text-white mb-2", !collapsed && "w-full justify-start")}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 shrink-0" /> : <Moon className="h-4 w-4 shrink-0" />}
              {!collapsed && <span className="ml-2">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
            </Button>
          </TooltipTrigger>
          {collapsed && <TooltipContent side="right">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</TooltipContent>}
        </Tooltip>

        {/* User info */}
        {!collapsed && (
          <div className="mb-2 px-2 text-sm">
            <p className="text-white/40">Logged in as</p>
            <p className="truncate font-medium text-white">{user?.email}</p>
          </div>
        )}

        {/* Sign Out */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size={collapsed ? "icon" : "sm"}
              className={cn("text-white/70 hover:bg-white/10 hover:text-white", !collapsed && "w-full justify-start")}
              onClick={signOut}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="ml-2">Sign Out</span>}
            </Button>
          </TooltipTrigger>
          {collapsed && <TooltipContent side="right">Sign Out</TooltipContent>}
        </Tooltip>
      </div>
    </aside>
  );
}
