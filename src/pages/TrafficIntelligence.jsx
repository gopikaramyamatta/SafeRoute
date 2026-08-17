import { Activity, AlertTriangle } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import { Badge } from '@/components/ui/badge';
import { trafficHotspots } from '@/lib/mockData';

const LEVEL_STYLES = {
  high: 'bg-red-500/15 text-red-500 border-red-500/30',
  medium: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
  low: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
};

export default function TrafficIntelligence() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Activity className="w-6 h-6" /> Traffic Intelligence
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Live congestion hotspots and delay estimates across your area.
        </p>
      </div>

      <GlassCard>
        <div className="divide-y divide-border">
          {trafficHotspots.map((h) => (
            <div key={h.id} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <AlertTriangle className={`w-4 h-4 shrink-0 ${h.level === 'high' ? 'text-red-500' : h.level === 'medium' ? 'text-amber-500' : 'text-emerald-500'}`} />
                <p className="font-medium truncate">{h.name}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm text-muted-foreground">+{h.delayMin} min</span>
                <Badge variant="outline" className={LEVEL_STYLES[h.level]}>
                  {h.level}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <h2 className="font-semibold mb-2">Tip</h2>
        <p className="text-sm text-muted-foreground">
          Routes marked "safest" in Smart Navigation automatically avoid high-congestion
          hotspots where possible.
        </p>
      </GlassCard>
    </div>
  );
}
