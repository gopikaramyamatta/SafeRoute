import { cn } from '@/lib/utils';

export default function GlassCard({ children, className, glow = false, ...props }) {
  return (
    <div
      className={cn(
        'glass card-3d rounded-xl p-5',
        glow && 'glow-primary',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
