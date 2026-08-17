import { useEffect, useState } from 'react';
import { AlertOctagon, Phone, Plus, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import GlassCard from '@/components/GlassCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { base44 } from '@/api/base44Client';
import { formatDate, initials } from '@/utils';

const RELATIONSHIPS = ['spouse', 'parent', 'sibling', 'friend', 'doctor', 'other'];

export default function EmergencyCenter() {
  const [contacts, setContacts] = useState([]);
  const [events, setEvents] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', relationship: 'friend', is_priority: false });

  useEffect(() => {
    // Both lists stay live via Firestore onSnapshot — adding/removing a
    // contact or a new SOS event landing from another device updates the
    // UI immediately, no manual refetch needed.
    const unsubContacts = base44.entities.EmergencyContact.subscribe(setContacts, { sort: '-created_date' });
    const unsubEvents = base44.entities.EmergencyEvent.subscribe(setEvents, { sort: '-created_date' });
    return () => {
      unsubContacts();
      unsubEvents();
    };
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) return;
    const colors = ['#f97316', '#3b82f6', '#10b981', '#a855f7', '#ef4444'];
    await base44.entities.EmergencyContact.create({
      ...form,
      avatar_color: colors[Math.floor(Math.random() * colors.length)],
    });
    setForm({ name: '', phone: '', relationship: 'friend', is_priority: false });
    setOpen(false);
    toast.success('Contact added');
  };

  const handleDelete = async (id) => {
    await base44.entities.EmergencyContact.delete(id);
    toast.success('Contact removed');
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <AlertOctagon className="w-6 h-6 text-destructive" /> Emergency Center
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your contacts and review past alerts.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-1" /> Add contact
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add emergency contact</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Relationship</Label>
                <Select value={form.relationship} onValueChange={(v) => setForm({ ...form, relationship: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RELATIONSHIPS.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r.charAt(0).toUpperCase() + r.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full">
                  Save contact
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <GlassCard>
        <h2 className="font-semibold mb-4">Emergency contacts</h2>
        <div className="space-y-2">
          {contacts.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                  style={{ backgroundColor: c.avatar_color || '#3b82f6' }}
                >
                  {initials(c.name)}
                </div>
                <div className="min-w-0">
                  <p className="font-medium truncate flex items-center gap-1">
                    {c.name}
                    {c.is_priority && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">{c.relationship}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <a href={`tel:${c.phone}`} className="p-2 rounded-md hover:bg-muted">
                  <Phone className="w-4 h-4" />
                </a>
                <button onClick={() => handleDelete(c.id)} className="p-2 rounded-md hover:bg-destructive/10 text-destructive">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {contacts.length === 0 && <p className="text-sm text-muted-foreground">No emergency contacts yet.</p>}
        </div>
      </GlassCard>

      <GlassCard>
        <h2 className="font-semibold mb-4">Alert history</h2>
        <div className="divide-y divide-border">
          {events.map((ev) => (
            <div key={ev.id} className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium capitalize">{ev.type.replace('_', ' ')}</p>
                <p className="text-xs text-muted-foreground">{formatDate(ev.created_date)}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full capitalize ${
                ev.status === 'active' ? 'bg-red-500/15 text-red-500' : 'bg-muted text-muted-foreground'
              }`}>
                {ev.status}
              </span>
            </div>
          ))}
          {events.length === 0 && <p className="text-sm text-muted-foreground">No past alerts.</p>}
        </div>
      </GlassCard>
    </div>
  );
}
