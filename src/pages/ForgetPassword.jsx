import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ForgetPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    toast.success('Reset instructions sent (demo)');
  };

  if (sent) {
    return (
      <div className="text-center">
        <h1 className="text-xl font-bold mb-2">Check your email</h1>
        <p className="text-sm text-muted-foreground mb-6">
          We've sent password reset instructions to <strong>{email}</strong>.
        </p>
        <Button className="w-full" onClick={() => navigate('/reset-password')}>
          I have a reset code
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-bold mb-1">Forgot password?</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Enter your email and we'll send you reset instructions.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <Button type="submit" className="w-full">
          Send reset link
        </Button>
      </form>
      <p className="text-sm text-center text-muted-foreground mt-6">
        <Link to="/login" className="text-primary hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  );
}
