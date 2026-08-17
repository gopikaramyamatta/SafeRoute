import { useEffect, useRef, useState } from 'react';
import { Loader2, LocateFixed, MapPin, X } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { getCurrentPosition, reverseGeocode, searchPlaces } from '@/lib/geo';

/**
 * A text input that searches real places (cities, towns, villages, hamlets,
 * neighbourhoods) as the user types, and lets them drop in their live GPS
 * position with one tap. Calling code gets both the display text and the
 * resolved { lat, lng } through onSelect once a real place is chosen.
 */
export default function LocationInput({
  id,
  placeholder,
  icon: Icon = MapPin,
  value,
  onChange,
  onSelect,
  near,
  className,
}) {
  const [query, setQuery] = useState(value?.label || '');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const debounceRef = useRef(null);
  const abortRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    setQuery(value?.label || '');
  }, [value?.label]);

  useEffect(() => {
    function onClickOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  function handleType(e) {
    const text = e.target.value;
    setQuery(text);
    onChange?.(text);
    if (value) onSelect?.(null); // typing invalidates the previously chosen place

    clearTimeout(debounceRef.current);
    abortRef.current?.abort();

    if (text.trim().length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;
      setSearching(true);
      try {
        const places = await searchPlaces(text, { near, signal: controller.signal });
        setResults(places);
        setOpen(true);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
        }
      } finally {
        setSearching(false);
      }
    }, 350); // debounced so we don't hammer the public geocoding service
  }

  function pickResult(place) {
    setQuery(place.label);
    setResults([]);
    setOpen(false);
    onChange?.(place.label);
    onSelect?.(place);
  }

  async function useMyLocation() {
    setLocating(true);
    try {
      const pos = await getCurrentPosition();
      const place = await reverseGeocode(pos);
      pickResult(place);
      toast.success('Current location detected');
    } catch (err) {
      toast.error(err.message || 'Could not get your current location.');
    } finally {
      setLocating(false);
    }
  }

  function clear() {
    setQuery('');
    setResults([]);
    onChange?.('');
    onSelect?.(null);
  }

  return (
    <div ref={wrapRef} className={cn('relative', className)}>
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
      <Input
        id={id}
        className="pl-9 pr-16"
        placeholder={placeholder}
        value={query}
        onChange={handleType}
        onFocus={() => results.length > 0 && setOpen(true)}
        autoComplete="off"
      />
      <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
        {searching && <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />}
        {query && !searching && (
          <button type="button" onClick={clear} className="p-1 rounded hover:bg-muted" tabIndex={-1}>
            <X className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        )}
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          title="Use my current location"
          className="p-1.5 rounded hover:bg-muted disabled:opacity-50"
        >
          {locating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
          ) : (
            <LocateFixed className="w-3.5 h-3.5 text-primary" />
          )}
        </button>
      </div>

      {open && results.length > 0 && (
        <div className="absolute z-20 mt-1 w-full rounded-lg border border-border bg-popover shadow-lg overflow-hidden max-h-64 overflow-y-auto">
          {results.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => pickResult(r)}
              className="w-full text-left px-3 py-2 text-sm hover:bg-muted flex items-start gap-2 border-b border-border/50 last:border-0"
            >
              <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{r.label}</span>
            </button>
          ))}
        </div>
      )}

      {open && !searching && results.length === 0 && query.trim().length >= 2 && (
        <div className="absolute z-20 mt-1 w-full rounded-lg border border-border bg-popover shadow-lg px-3 py-2 text-sm text-muted-foreground">
          No matching places found.
        </div>
      )}
    </div>
  );
}
