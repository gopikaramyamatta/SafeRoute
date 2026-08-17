import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import GlassCard from '@/components/GlassCard';
import StartCard from '@/components/StartCard';
import { base44 } from '@/api/base44Client';
import { safetyScoreTrend } from '@/lib/mockData';
import { Route, Fuel, ShieldCheck } from 'lucide-react';

export default function AnalyticsDashboard() {
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    // Live subscription instead of a one-time fetch, so new/edited trips
    // (e.g. logged from Smart Navigation) show up here immediately without
    // a manual page refresh.
    const unsubscribe = base44.entities.TripHistory.subscribe(setTrips, { sort: '-created_date' });
    return unsubscribe;
  }, []);

  const byRouteType = ['shortest', 'fastest', 'safest'].map((type) => ({
    type,
    count: trips.filter((t) => t.route_type === type).length,
  }));

  const totalTrips = trips.length;
  const totalDistance = trips.reduce((s, t) => s + (t.distance_km || 0), 0);
  const totalFuel = trips.reduce((s, t) => s + (t.fuel_liters || 0), 0);

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6" /> Analytics
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Your driving patterns and safety trends over time.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StartCard icon={Route} title="Total trips" value={totalTrips} accent="primary" />
        <StartCard icon={Fuel} title="Total fuel used" value={`${totalFuel.toFixed(1)} L`} accent="warning" />
        <StartCard icon={ShieldCheck} title="Total distance" value={`${totalDistance.toFixed(1)} km`} accent="success" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <GlassCard>
          <h2 className="font-semibold mb-4">Safety score trend</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={safetyScoreTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 8,
                  }}
                />
                <Area type="monotone" dataKey="score" stroke="hsl(var(--accent))" fill="hsl(var(--accent) / 0.2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="font-semibold mb-4">Trips by route type</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byRouteType}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="type" stroke="hsl(var(--muted-foreground))" fontSize={12} className="capitalize" />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 8,
                  }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
