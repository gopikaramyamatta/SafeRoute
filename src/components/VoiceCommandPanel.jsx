import { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import GlassCard from '@/components/GlassCard';
import { Button } from '@/components/ui/button';

const SAMPLE_COMMANDS = [
  'Navigate to the nearest hospital',
  'Report an accident on my route',
  'Find a safer route home',
  'Call my emergency contact',
];

export default function VoiceCommandPanel() {
  const [listening, setListening] = useState(false);

  const toggleListening = () => {
    setListening((prev) => {
      const next = !prev;
      if (next) {
        toast.info('Listening... try saying a command');
        setTimeout(() => {
          setListening(false);
          toast.success(`Heard: "${SAMPLE_COMMANDS[Math.floor(Math.random() * SAMPLE_COMMANDS.length)]}"`);
        }, 2200);
      }
      return next;
    });
  };

  return (
    <GlassCard className="flex flex-col items-center text-center gap-4 py-8">
      <motion.button
        onClick={toggleListening}
        animate={listening ? { scale: [1, 1.1, 1] } : { scale: 1 }}
        transition={{ repeat: listening ? Infinity : 0, duration: 1.2 }}
        className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
          listening ? 'bg-destructive text-white' : 'gradient-primary text-white'
        }`}
        aria-label="Toggle voice commands"
      >
        {listening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
      </motion.button>
      <div>
        <p className="font-semibold">{listening ? 'Listening...' : 'Tap to speak'}</p>
        <p className="text-sm text-muted-foreground mt-1">Try: "Find a safer route home"</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {SAMPLE_COMMANDS.map((cmd) => (
          <Button
            key={cmd}
            variant="outline"
            size="sm"
            className="text-xs"
            onClick={() => toast.success(`Running: "${cmd}"`)}
          >
            {cmd}
          </Button>
        ))}
      </div>
    </GlassCard>
  );
}
