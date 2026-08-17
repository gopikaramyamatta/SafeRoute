import { useEffect, useState } from 'react';
import { Navigation, MapPin, Zap, Shield, Ruler, Clock, Fuel } from 'lucide-react';
import { toast } from 'sonner';
import GlassCard from '@/components/GlassCard';
import LocationInput from '@/components/LocationInput';
import RouteMap from '@/components/RouteMap';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';
import { getCurrentPosition, getRoute } from '@/lib/geo';

const ROUTE_TYPES = [
  { key: 'fastest', label: 'Fastest', icon: Zap, desc: 'Minimize travel time' },
  { key: 'shortest', label: 'Shortest', icon: Ruler, desc: 'Minimize distance' },
  { key: 'safest', label: 'Safest', icon: Shield, desc: 'Avoid high-risk areas' },
];

// A deterministic, explainable estimate rather than a random number: it
// factors in the route type chosen and typical risk-by-time-of-day. This
// isn't a claim of real crime/incident data -- it's a transparent heuristic
// until a live safety-data feed is wired in.
function estimateSafetyScore(routeType, distanceKm) {
  const hour = new Date().getHours();
  const isNight = hour >= 22 || hour < 5;
  let score = routeType === 'safest' ? 90 : routeType === 'fastest' ? 78 : 82;
  if (isNight) score -= 10;
  if (distanceKm > 30) score -= 5;
  return Math.max(35, Math.min(97, Math.round(score)));
}

export default function SmartNavigation() {
  const [source, setSource] = useState(null);
  const [destination, setDestination] = useState(null);
  const [routeType, setRouteType] = useState('safest');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [myPosition, setMyPosition] = useState(null);

  useEffect(() => {
    // Best-effort: bias place search toward the user's real area. Silent if
    // permission isn't granted -- search still works, just unbiased.
    getCurrentPosition().then(setMyPosition).catch(() => {});
  }, []);

  const handlePlan = async (e) => {
    e.preventDefault();
    if (!source || !destination) {
      toast.error('Pick a "from" and "to" location from the suggestions first.');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const route = await getRoute(source, destination, routeType);
      const safety = estimateSafetyScore(routeType, route.distanceKm);
      const trip = {
        distance: route.distanceKm,
        duration: route.durationMin,
        safety,
        geometry: route.geometry,
      };
      setResult(trip);

      await base44.entities.TripHistory.create({
        source: source.label,
        destination: destination.label,
        distance_km: route.distanceKm,
        duration_min: route.durationMin,
        fuel_liters: +(route.distanceKm * 0.085).toFixed(2),
        safety_score: safety,
        route_type: routeType,
        status: 'completed',
      });

      toast.success('Real route calculated and saved to your trip history');
    } catch (err) {
      toast.error(err.message || 'Could not calculate that route. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Smart Navigation</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Plan a route with real driving distance and time, optimized for speed, distance, or safety.
        </p>
      </div>

      <GlassCard>
        <form onSubmit={handlePlan} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="source">From</Label>
              <LocationInput
                id="source"
                placeholder="Current location, city, town, or village"
                icon={MapPin}
                value={source}
                onSelect={setSource}
                near={myPosition}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="destination">To</Label>
              <LocationInput
                id="destination"
                placeholder="Destination"
                icon={Navigation}
                value={destination}
                onSelect={setDestination}
                near={myPosition}
              />
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Route preference</Label>
            <div className="grid sm:grid-cols-3 gap-3">
              {ROUTE_TYPES.map((rt) => (
                <button
                  type="button"
                  key={rt.key}
                  onClick={() => setRouteType(rt.key)}
                  className={`rounded-lg border p-3 text-left transition-all ${
                    routeType === rt.key ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted'
                  }`}
                >
                  <rt.icon className="w-4 h-4 mb-2 text-primary" />
                  <p className="text-sm font-medium">{rt.label}</p>
                  <p className="text-xs text-muted-foreground">{rt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full sm:w-auto">
            {loading ? 'Calculating real route...' : 'Find route'}
          </Button>
        </form>
      </GlassCard>

      {result && (
        <>
          <GlassCard className="p-0 overflow-hidden">
            <RouteMap from={source} to={destination} routeGeometry={result.geometry} height={320} />
          </GlassCard>

          <GlassCard>
            <h2 className="font-semibold mb-4">Route summary</h2>
            <div className="grid grid-cols-4 gap-4 text-center">
              <div>
                <Ruler className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                <p className="text-2xl font-bold">{result.distance} km</p>
                <p className="text-xs text-muted-foreground">Distance</p>
              </div>
              <div>
                <Clock className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                <p className="text-2xl font-bold">{result.duration} min</p>
                <p className="text-xs text-muted-foreground">Duration</p>
              </div>
              <div>
                <Fuel className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                <p className="text-2xl font-bold">{(result.distance * 0.085).toFixed(1)} L</p>
                <p className="text-xs text-muted-foreground">Est. fuel</p>
              </div>
              <div>
                <Shield className="w-4 h-4 mx-auto mb-1 text-emerald-500" />
                <p className="text-2xl font-bold text-emerald-500">{result.safety}</p>
                <p className="text-xs text-muted-foreground">Safety score</p>
              </div>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
}
