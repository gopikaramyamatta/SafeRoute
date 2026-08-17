import { useEffect, useState } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import { toast } from 'sonner';
import GlassCard from '@/components/GlassCard';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { base44 } from '@/api/base44Client';

const DEFAULTS = {
  dark_mode: true,
  voice_commands_enabled: true,
  auto_sos_enabled: true,
  siren_volume: 80,
  notification_traffic: true,
  notification_weather: true,
  notification_emergency: true,
  default_route_type: 'fastest',
  fuel_efficiency: 12,
};

export default function SettingsPage() {
  const [settings, setSettings] = useState(DEFAULTS);
  const [id, setId] = useState(null);

  useEffect(() => {
    // Live subscription: if settings are changed from another tab/device,
    // this page updates immediately instead of showing stale values.
    const unsubscribe = base44.entities.UserSettings.subscribe((list) => {
      if (list.length > 0) {
        setSettings({ ...DEFAULTS, ...list[0] });
        setId(list[0].id);
      }
    });
    return unsubscribe;
  }, []);

  const persist = async (next) => {
    setSettings(next);
    if (id) {
      await base44.entities.UserSettings.update(id, next);
    } else {
      const created = await base44.entities.UserSettings.create(next);
      setId(created.id);
    }
  };

  const update = (key, value) => {
    const next = { ...settings, [key]: value };
    persist(next);
  };

  const handleSave = () => {
    toast.success('Settings saved');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <SettingsIcon className="w-6 h-6" /> Settings
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Customize safety, voice, and notification preferences.</p>
      </div>

      <GlassCard className="space-y-5">
        <h2 className="font-semibold">Safety</h2>
        <Row label="Auto SOS on impact detection" checked={settings.auto_sos_enabled} onChange={(v) => update('auto_sos_enabled', v)} />
        <Row label="Voice commands" checked={settings.voice_commands_enabled} onChange={(v) => update('voice_commands_enabled', v)} />
        <div className="space-y-2">
          <Label>Siren volume ({settings.siren_volume}%)</Label>
          <Slider
            value={[settings.siren_volume]}
            max={100}
            step={5}
            onValueChange={([v]) => update('siren_volume', v)}
          />
        </div>
      </GlassCard>

      <GlassCard className="space-y-5">
        <h2 className="font-semibold">Notifications</h2>
        <Row label="Traffic alerts" checked={settings.notification_traffic} onChange={(v) => update('notification_traffic', v)} />
        <Row label="Weather alerts" checked={settings.notification_weather} onChange={(v) => update('notification_weather', v)} />
        <Row label="Emergency alerts" checked={settings.notification_emergency} onChange={(v) => update('notification_emergency', v)} />
      </GlassCard>

      <GlassCard className="space-y-5">
        <h2 className="font-semibold">Navigation</h2>
        <div className="space-y-2">
          <Label>Default route type</Label>
          <Select value={settings.default_route_type} onValueChange={(v) => update('default_route_type', v)}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="shortest">Shortest</SelectItem>
              <SelectItem value="fastest">Fastest</SelectItem>
              <SelectItem value="safest">Safest</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Fuel efficiency ({settings.fuel_efficiency} km/L)</Label>
          <Slider
            value={[settings.fuel_efficiency]}
            min={4}
            max={30}
            step={1}
            onValueChange={([v]) => update('fuel_efficiency', v)}
          />
        </div>
      </GlassCard>

      <p className="text-xs text-muted-foreground">Changes save automatically.</p>
    </div>
  );
}

function Row({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <Label>{label}</Label>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
