import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Navigation, ShieldCheck, Fuel, TrendingUp, ArrowRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import StartCard from '@/components/StartCard';
import GlassCard from '@/components/GlassCard';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { weeklyDistanceData } from '@/lib/mockData';
import { formatDate } from '@/utils';

export default function Dashboard() {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    // Live subscription: the list updates in real time as trips are
    // created/updated/deleted in Firestore, no manual refetch needed.
    const unsubscribe = base44.entities.TripHistory.subscribe(setTrips, { sort: '-created_date' });
    return unsubscribe;
  }, []);

  const totalKm = trips.reduce((sum, t) => sum + (t.distance_km || 0), 0);
  const avgSafety = trips.length
    ? Math.round(trips.reduce((sum, t) => sum + (t.safety_score || 0), 0) / trips.length)
    : 0;
  const totalFuel = trips.reduce((sum, t) => sum + (t.fuel_liters || 0), 0);

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold">
          Welcome back{user?.full_name ? `, ${user.full_name}` : ''}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Here's how your driving has looked lately.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StartCard icon={Navigation} title="Distance this week" value={`${totalKm.toFixed(1)} km`} accent="primary" />
        <StartCard icon={ShieldCheck} title="Avg. safety score" value={avgSafety} subtitle="out of 100" accent="success" />
        <StartCard icon={Fuel} title="Fuel used" value={`${totalFuel.toFixed(1)} L`} accent="warning" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Weekly distance
            </h2>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyDistanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 8,
                  }}
                />
                <Line type="monotone" dataKey="km" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col">
          <h2 className="font-semibold mb-4">Quick actions</h2>
          <div className="space-y-2 flex-1">
            <Button asChild variant="secondary" className="w-full justify-between">
              <Link to="/navigation">
                Plan a route <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" className="w-full justify-between">
              <Link to="/emergency">
                Emergency center <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" className="w-full justify-between">
              <Link to="/analytics">
                View analytics <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </GlassCard>
      </div>

      <GlassCard>
        <h2 className="font-semibold mb-4">Recent trips</h2>
        <div className="divide-y divide-border">
          {trips.slice(0, 5).map((trip) => (
            <div key={trip.id} className="py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium truncate">
                  {trip.source} → {trip.destination}
                </p>
                <p className="text-xs text-muted-foreground">{formatDate(trip.created_date)}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-semibold">{trip.distance_km} km</p>
                <p className="text-xs text-muted-foreground">Safety {trip.safety_score}</p>
              </div>
            </div>
          ))}
          {trips.length === 0 && <p className="text-sm text-muted-foreground py-2">No trips yet.</p>}
        </div>
      </GlassCard>
    </div>
  );
}
