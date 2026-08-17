import { cn } from '@/lib/utils';

export default function StartCard({ icon: Icon, title, value, subtitle, accent = 'primary', className }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-card p-5 flex items-start gap-4 card-3d',
        className
      )}
    >
      {Icon && (
        <div
          className={cn(
            'badge-3d w-11 h-11 rounded-lg flex items-center justify-center shrink-0',
            accent === 'primary' && 'gradient-primary text-white',
            accent === 'success' && 'bg-emerald-500/15 text-emerald-400 shadow-[0_0_16px_hsl(160_84%_39%/0.35)]',
            accent === 'warning' && 'bg-amber-500/15 text-amber-400 shadow-[0_0_16px_hsl(38_92%_50%/0.35)]',
            accent === 'danger' && 'bg-red-500/15 text-red-400 shadow-[0_0_16px_hsl(0_84%_60%/0.35)]'
          )}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="text-2xl font-bold truncate">{value}</p>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}
