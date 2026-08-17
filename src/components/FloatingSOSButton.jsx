import { useEffect, useState } from 'react';
import { AlertOctagon, MessageSquareText, Phone, ShieldAlert, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { base44 } from '@/api/base44Client';
import { getCurrentPosition } from '@/lib/geo';
import { playSiren, stopSiren } from '@/lib/siren';

export default function FloatingSOSButton() {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [event, setEvent] = useState(null); // the created EmergencyEvent, once sent
  const [contacts, setContacts] = useState([]);
  const [sirenOn, setSirenOn] = useState(false);
  const [notifiedIds, setNotifiedIds] = useState(new Set());

  // Siren always stops if the component unmounts (e.g. navigating away).
  useEffect(() => () => stopSiren(), []);

  const handleTrigger = () => {
    setEvent(null);
    setNotifiedIds(new Set());
    setOpen(true);
  };

  const handleConfirm = async () => {
    setSending(true);
    try {
      let latitude = null;
      let longitude = null;
      let notes = 'Triggered from floating SOS button';
      try {
        const pos = await getCurrentPosition({ enableHighAccuracy: true, timeout: 8000 });
        latitude = pos.lat;
        longitude = pos.lng;
      } catch (locErr) {
        notes += ` — location unavailable (${locErr.message})`;
      }

      const created = await base44.entities.EmergencyEvent.create({
        type: 'sos',
        status: 'active',
        latitude,
        longitude,
        contacts_notified: 0,
        notes,
      });
      setEvent(created);

      const priorityContacts = await base44.entities.EmergencyContact.filter({ is_priority: true });
      setContacts(priorityContacts);

      playSiren();
      setSirenOn(true);

      if (priorityContacts.length === 0) {
        toast.warning('SOS logged, but you have no priority contacts set up yet. Add one in Emergency Center.');
      }
    } catch (err) {
      toast.error(err.message || 'Could not send the SOS alert.');
    } finally {
      setSending(false);
    }
  };

  const mapsLink = (lat, lng) => `https://www.google.com/maps?q=${lat},${lng}`;

  const emergencyMessage = () => {
    const base = "This is an SOS alert from SafeRoute AI — I may need help.";
    if (event?.latitude != null && event?.longitude != null) {
      return `${base} My live location: ${mapsLink(event.latitude, event.longitude)}`;
    }
    return `${base} My location could not be determined.`;
  };

  const markNotified = async (contact) => {
    if (notifiedIds.has(contact.id)) return;
    const next = new Set(notifiedIds).add(contact.id);
    setNotifiedIds(next);
    if (event) {
      try {
        await base44.entities.EmergencyEvent.update(event.id, { contacts_notified: next.size });
      } catch {
        /* non-critical if this write fails, contacts were still reached */
      }
    }
  };

  const closeAndReset = () => {
    stopSiren();
    setSirenOn(false);
    setOpen(false);
  };

  return (
    <>
      <AnimatePresence>
        <motion.button
          key="sos-fab"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileTap={{ scale: 0.92 }}
          onClick={handleTrigger}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center animate-pulse badge-3d"
          style={{ boxShadow: '0 10px 20px -6px hsl(0 84% 30% / 0.6), 0 0 26px hsl(0 84% 60% / 0.45)' }}
          aria-label="Trigger SOS"
        >
          <AlertOctagon className="w-6 h-6" />
        </motion.button>
      </AnimatePresence>

      <AlertDialog open={open} onOpenChange={(v) => (v ? setOpen(true) : closeAndReset())}>
        <AlertDialogContent>
          {!event ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>Send an SOS alert?</AlertDialogTitle>
                <AlertDialogDescription>
                  This logs an active emergency event with your live GPS location and sounds an alarm.
                  You&apos;ll then get one-tap call and text buttons for each priority contact.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={sending}>Cancel</AlertDialogCancel>
                <Button variant="destructive" onClick={handleConfirm} disabled={sending}>
                  {sending ? 'Sending...' : 'Yes, send SOS'}
                </Button>
              </AlertDialogFooter>
            </>
          ) : (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-destructive" /> SOS active
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Tap Call or Text below to reach each contact right now through your phone&apos;s own dialer or
                  messaging app, pre-filled with your live location.{' '}
                  <span className="block mt-1 text-xs">
                    (Browsers can&apos;t silently place calls or send texts on their own — that&apos;s a security
                    restriction on every website, not just this app — so each one needs a single tap to send.)
                  </span>
                </AlertDialogDescription>
              </AlertDialogHeader>

              <div className="flex items-center justify-between rounded-lg border border-border p-2.5">
                <span className="text-xs text-muted-foreground">Alarm siren</span>
                <Button
                  type="button"
                  size="sm"
                  variant={sirenOn ? 'destructive' : 'outline'}
                  onClick={() => {
                    if (sirenOn) {
                      stopSiren();
                      setSirenOn(false);
                    } else {
                      playSiren();
                      setSirenOn(true);
                    }
                  }}
                >
                  {sirenOn ? <VolumeX className="w-3.5 h-3.5 mr-1.5" /> : <Volume2 className="w-3.5 h-3.5 mr-1.5" />}
                  {sirenOn ? 'Stop siren' : 'Play siren'}
                </Button>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {contacts.length === 0 && (
                  <p className="text-sm text-muted-foreground">No priority contacts to notify yet.</p>
                )}
                {contacts.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border p-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{c.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {notifiedIds.has(c.id) ? 'Reached' : 'Not contacted yet'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`tel:${c.phone}`}
                        onClick={() => markNotified(c)}
                        className="inline-flex items-center gap-1 rounded-md border border-input px-2.5 py-1.5 text-xs hover:bg-muted"
                      >
                        <Phone className="w-3.5 h-3.5" /> Call
                      </a>
                      <a
                        href={`sms:${c.phone}?body=${encodeURIComponent(emergencyMessage())}`}
                        onClick={() => markNotified(c)}
                        className="inline-flex items-center gap-1 rounded-md border border-input px-2.5 py-1.5 text-xs hover:bg-muted"
                      >
                        <MessageSquareText className="w-3.5 h-3.5" /> Text
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              <AlertDialogFooter>
                <Button variant="secondary" onClick={closeAndReset}>
                  Done
                </Button>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
