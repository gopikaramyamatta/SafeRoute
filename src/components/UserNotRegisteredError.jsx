import { UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';

export default function UserNotRegisteredError() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background text-center px-4">
      <UserX className="w-14 h-14 text-muted-foreground" />
      <h1 className="text-2xl font-bold">Account not found</h1>
      <p className="text-muted-foreground max-w-sm">
        We couldn't find a profile for this account. Please register or try
        signing in again.
      </p>
      <Button onClick={logout}>Back to Login</Button>
    </div>
  );
}
