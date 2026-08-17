import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';
import GlassCard from '@/components/GlassCard';
import VoiceCommandPanel from '@/components/VoiceCommandPanel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const CANNED_RESPONSES = [
  "I'd recommend the safest route for your evening commute given current traffic.",
  'I can alert your priority contacts if you feel unsafe — just tap the SOS button anytime.',
  'Your last trip had a safety score of 92, nice driving!',
  "There's a fuel station 0.6 km from your current location.",
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hi, I'm your SafeRoute assistant. Ask me about routes, traffic, or safety." },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = { role: 'user', text: input };
    const reply = { role: 'assistant', text: CANNED_RESPONSES[Math.floor(Math.random() * CANNED_RESPONSES.length)] };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setTimeout(() => setMessages((m) => [...m, reply]), 500);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="w-6 h-6" /> AI Assistant
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Ask about routes, traffic, or safety — or use your voice.</p>
      </div>

      <VoiceCommandPanel />

      <GlassCard className="flex flex-col h-[420px]">
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                  m.role === 'user' ? 'gradient-primary text-white' : 'bg-muted text-foreground'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <form onSubmit={send} className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
          <Input
            placeholder="Ask something..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button type="submit" size="icon" aria-label="Send">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}
