import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { AdminSidebar } from './AdminSidebar';
import { Loader2 } from 'lucide-react';
import { useSidebarState } from '@/hooks/use-sidebar-state';
import { cn } from '@/lib/utils';
import { ADMIN_LOGIN_PATH } from '@/lib/admin-routes';

export function AdminLayout() {
  const { user, isAdmin, isLoading } = useAuth();
  const { collapsed, toggleSidebar } = useSidebarState();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to={ADMIN_LOGIN_PATH} replace />;

  if (!isAdmin) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive">Access Denied</h1>
          <p className="mt-2 text-muted-foreground">You don't have permission to access the admin panel.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <AdminSidebar collapsed={collapsed} onToggle={toggleSidebar} />
      <main className={cn("min-h-screen p-8 transition-all duration-300", collapsed ? "ml-16" : "ml-64")}>
        <Outlet />
      </main>
    </div>
  );
}
