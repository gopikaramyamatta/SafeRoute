import { useEffect, useState } from 'react';
import { MapPin, Hospital, Fuel, Shield, Wrench, RefreshCw, Phone } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import RouteMap from '@/components/RouteMap';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getCurrentPosition, findNearbyServices } from '@/lib/geo';

const TYPE_META = {
  hospital: { icon: Hospital, color: 'text-red-500 bg-red-500/15' },
  fuel: { icon: Fuel, color: 'text-amber-500 bg-amber-500/15' },
  police: { icon: Shield, color: 'text-blue-500 bg-blue-500/15' },
  mechanic: { icon: Wrench, color: 'text-emerald-500 bg-emerald-500/15' },
};

export default function ServiceMap() {
  const [filter, setFilter] = useState('all');
  const [position, setPosition] = useState(null);
  const [services, setServices] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | locating | loading | error | done
  const [errorMsg, setErrorMsg] = useState('');

  const load = async () => {
    setStatus('locating');
    setErrorMsg('');
    try {
      const pos = await getCurrentPosition();
      setPosition(pos);
      setStatus('loading');
      const results = await findNearbyServices(pos, 6000);
      setServices(results);
      setStatus('done');
    } catch (err) {
      setErrorMsg(err.message || 'Could not load nearby services.');
      setStatus('error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = filter === 'all' ? services : services.filter((s) => s.type === filter);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MapPin className="w-6 h-6" /> Services Map
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Real hospitals, fuel stations, police stations, and mechanics near your actual location.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={status === 'locating' || status === 'loading'}>
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${status === 'locating' || status === 'loading' ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'hospital', 'fuel', 'police', 'mechanic'].map((t) => (
          <Badge
            key={t}
            variant={filter === t ? 'default' : 'outline'}
            className="cursor-pointer capitalize"
            onClick={() => setFilter(t)}
          >
            {t}
          </Badge>
        ))}
      </div>

      <GlassCard className="p-0 overflow-hidden">
        {status === 'locating' || status === 'loading' ? (
          <div className="h-56 flex items-center justify-center text-sm text-muted-foreground">
            {status === 'locating' ? 'Getting your live location…' : 'Finding real services nearby…'}
          </div>
        ) : status === 'error' ? (
          <div className="h-56 flex flex-col items-center justify-center gap-3 text-sm text-muted-foreground px-6 text-center">
            <p>{errorMsg}</p>
            <Button size="sm" onClick={load}>Try again</Button>
          </div>
        ) : (
          <RouteMap markers={[...(position ? [{ id: 'me', lat: position.lat, lng: position.lng, name: 'You', distanceKm: 0 }] : []), ...filtered]} height={288} />
        )}
      </GlassCard>

      {status === 'done' && filtered.length === 0 && (
        <p className="text-sm text-muted-foreground">No {filter === 'all' ? '' : filter} locations found within 6 km. Try refreshing or check a different area.</p>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        {filtered.map((s) => {
          const meta = TYPE_META[s.type];
          return (
            <GlassCard key={s.id} className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${meta.color}`}>
                <meta.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium truncate">{s.name}</p>
                <p className="text-xs text-muted-foreground">{s.distanceKm} km away</p>
              </div>
              {s.phone && (
                <a
                  href={`tel:${s.phone}`}
                  className="p-2 rounded-lg hover:bg-muted shrink-0"
                  title={`Call ${s.name}`}
                >
                  <Phone className="w-4 h-4 text-primary" />
                </a>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
