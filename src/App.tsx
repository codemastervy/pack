import { useEffect, useState } from 'react';
import { build, memory, progress, rebuild, SECTIONS, TAG_LABEL, toText, WEATHER_LABEL, type Item, type Tag, type Trip, type Weather } from './lib/pack';

const KEY = 'pack.v1';
const btn = 'h-11 rounded-lg px-4 font-medium';
const primary = `${btn} bg-accent text-paper font-semibold`;
const ghost = `${btn} border border-line hover:border-accent`;
const field = 'mt-1 h-11 w-full rounded-lg border border-line bg-paper px-3';
const chip = (on: boolean) => `h-10 rounded-full px-4 text-sm ${on ? 'bg-accent text-paper' : 'border border-line hover:border-accent'}`;
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function validate(x: unknown): Trip[] {
  if (!Array.isArray(x)) throw new Error("That file isn't a Pack backup.");
  for (const t of x as Trip[]) if (typeof t?.id !== 'string' || !Array.isArray(t.items) || !Array.isArray(t.tags)) throw new Error('A trip in that file is damaged.');
  return x as Trip[];
}
function useTrips() {
  const [trips, setTrips] = useState<Trip[]>(() => {
    try {
      return validate(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(trips));
  }, [trips]);
  return [trips, setTrips] as const;
}
function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const when = (t: Trip) => {
  const d = Math.round((new Date(`${t.start}T00:00:00`).getTime() - new Date(`${todayKey()}T00:00:00`).getTime()) / 86_400_000);
  return d > 1 ? `in ${d} days` : d === 1 ? 'tomorrow' : d === 0 ? 'today' : d >= -t.nights ? 'away now' : 'done';
};

export function App() {
  const [trips, setTrips] = useTrips();
  const [open, setOpen] = useState<string | null>(null);
  const [planning, setPlanning] = useState<Trip | 'new' | null>(trips.length ? null : 'new');
  const t = trips.find((x) => x.id === open);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [open, planning]);
  const update = (id: string, fn: (t: Trip) => Trip) => setTrips((ts) => ts.map((x) => (x.id === id ? fn(x) : x)));
  const save = (trip: Trip) => {
    setTrips((ts) => (ts.some((x) => x.id === trip.id) ? ts.map((x) => (x.id === trip.id ? trip : x)) : [trip, ...ts]));
    setPlanning(null);
    setOpen(trip.id);
  };
  return (
    <div className="mx-auto max-w-5xl px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-16 sm:px-6">
      <header className="flex items-center justify-between gap-3 py-4">
        <button onClick={() => (setOpen(null), setPlanning(null))} className="text-3xl font-bold tracking-tight">
          Pack
        </button>
        {(t || planning) && trips.length > 0 && (
          <button onClick={() => (setOpen(null), setPlanning(null))} className="text-sm text-muted hover:text-ink">
            ← All trips
          </button>
        )}
      </header>
      {planning ? (
        <Plan trip={planning === 'new' ? null : planning} trips={trips} onSave={save} onCancel={trips.length ? () => setPlanning(null) : undefined} />
      ) : t ? (
        <List
          t={t}
          update={(fn) => update(t.id, fn)}
          onEdit={() => setPlanning(t)}
          onCopy={() => {
            const copy: Trip = { ...t, id: crypto.randomUUID(), name: `${t.name} (again)`, start: todayKey(), created: todayKey(), items: t.items.map((i) => ({ ...i, id: crypto.randomUUID(), packed: false })) };
            setTrips((ts) => [copy, ...ts]);
            setOpen(copy.id);
            setPlanning(copy);
          }}
          onDelete={() => {
            if (!confirm(`Delete ${t.name}?`)) return;
            setTrips((ts) => ts.filter((x) => x.id !== t.id));
            setOpen(null);
          }}
        />
      ) : (
        <Trips trips={trips} setTrips={setTrips} open={setOpen} onNew={() => setPlanning('new')} />
      )}
    </div>
  );
}

function Trips({ trips, setTrips, open, onNew }: { trips: Trip[]; setTrips: ReturnType<typeof useTrips>[1]; open: (id: string) => void; onNew: () => void }) {
  const sorted = [...trips].sort((a, b) => (when(a) === 'done' ? 1 : 0) - (when(b) === 'done' ? 1 : 0) || a.start.localeCompare(b.start));
  return (
    <div className="space-y-5">
      <button onClick={onNew} className={primary}>
        + Plan a trip
      </button>
      <ul className="grid gap-3 sm:grid-cols-2">
        {sorted.map((t) => {
          const p = progress(t);
          return (
            <li key={t.id}>
              <button onClick={() => open(t.id)} className={`w-full rounded-xl border border-line bg-card p-4 text-left hover:border-accent ${when(t) === 'done' ? 'opacity-60' : ''}`}>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-semibold">{t.name}</h2>
                  <span className="text-sm text-muted">{when(t)}</span>
                </div>
                <p className="text-sm text-muted">
                  {t.nights} night{t.nights === 1 ? '' : 's'} · {[...t.tags.map((x) => TAG_LABEL[x]), ...t.weather.map((x) => WEATHER_LABEL[x])].join(', ') || 'no extras'}
                </p>
                <div className="mt-3 h-2 rounded-full bg-accent-soft">
                  <div className="h-2 rounded-full bg-accent" style={{ width: `${p.total ? (p.packed / p.total) * 100 : 0}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted">
                  {p.packed} of {p.total} packed
                </p>
              </button>
            </li>
          );
        })}
      </ul>
      <section className="flex flex-wrap items-center gap-2 border-t border-line pt-4 text-sm">
        <span className="text-muted">Saved in this browser.</span>
        <button onClick={() => download(`pack-backup-${todayKey()}.json`, JSON.stringify(trips), 'application/json')} className="h-9 rounded-lg border border-line px-3">
          Back up
        </button>
        <label className="flex h-9 cursor-pointer items-center rounded-lg border border-line px-3">
          Restore…
          <input
            type="file"
            accept=".json"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              try {
                const ts = validate(JSON.parse(await f.text()));
                if (confirm(`Replace your trips with the ${ts.length} in this backup?`)) setTrips(ts);
              } catch (err) {
                alert(err instanceof SyntaxError ? "That file isn't a Pack backup." : (err as Error).message);
              }
            }}
          />
        </label>
      </section>
    </div>
  );
}

function Plan({ trip, trips, onSave, onCancel }: { trip: Trip | null; trips: Trip[]; onSave: (t: Trip) => void; onCancel?: () => void }) {
  const [name, setName] = useState(trip?.name ?? '');
  const [start, setStart] = useState(trip?.start ?? todayKey());
  const [nights, setNights] = useState(trip?.nights ?? 3);
  const [tags, setTags] = useState<Tag[]>(trip?.tags ?? []);
  const [weather, setWeather] = useState<Weather[]>(trip?.weather ?? ['mild']);
  const [laundry, setLaundry] = useState(trip?.laundry ?? false);
  const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const remembered = memory(trips.filter((x) => x.id !== trip?.id));
  const preview = build({ nights, tags, weather, laundry }, remembered);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const base: Trip = { id: trip?.id ?? crypto.randomUUID(), name: name.trim() || 'Trip', start, nights, tags, weather, laundry, items: trip?.items ?? [], created: trip?.created ?? todayKey() };
        onSave({ ...base, items: trip ? rebuild(base, remembered) : preview });
      }}
      className="grid gap-6 lg:grid-cols-[1fr_20rem]"
    >
      <div className="space-y-5 rounded-2xl border border-line bg-card p-6">
        <div>
          <h2 className="text-xl font-semibold">{trip ? 'Change trip' : 'Plan a trip'}</h2>
          <p className="text-muted">Pack works out what to bring and how many.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
          <label className="text-sm font-medium">
            Where to
            <input autoFocus={!trip} value={name} onChange={(e) => setName(e.target.value)} placeholder="Wānaka for Christmas" className={field} />
          </label>
          <label className="text-sm font-medium">
            Leaving
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={field} />
          </label>
        </div>
        <label className="block text-sm font-medium">
          Nights away: <b className="text-base">{nights}</b>
          <input type="range" min={1} max={30} value={nights} onChange={(e) => setNights(Number(e.target.value))} className="mt-2 w-full accent-[var(--color-accent)]" />
        </label>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">What kind of trip</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(TAG_LABEL) as Tag[]).map((x) => (
              <button key={x} type="button" aria-pressed={tags.includes(x)} onClick={() => setTags(toggle(tags, x))} className={chip(tags.includes(x))}>
                {TAG_LABEL[x]}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Weather</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(WEATHER_LABEL) as Weather[]).map((x) => (
              <button key={x} type="button" aria-pressed={weather.includes(x)} onClick={() => setWeather(toggle(weather, x))} className={chip(weather.includes(x))}>
                {WEATHER_LABEL[x]}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-3">
          <input type="checkbox" checked={laundry} onChange={(e) => setLaundry(e.target.checked)} className="size-5 accent-[var(--color-accent)]" />
          I can do washing there (fewer clothes)
        </label>
        <div className="flex gap-2">
          <button className={primary}>{trip ? 'Update list' : 'Make my list'}</button>
          {onCancel && (
            <button type="button" onClick={onCancel} className={`${btn} text-muted`}>
              Cancel
            </button>
          )}
        </div>
        {trip && <p className="text-sm text-muted">Ticks and things you added yourself are kept.</p>}
      </div>
      <aside className="rounded-2xl border border-line p-5 text-sm">
        <h3 className="font-semibold">{preview.length} things</h3>
        <ul className="mt-2 space-y-0.5 text-muted">
          {preview
            .filter((i) => i.section === 'Clothes')
            .map((i) => (
              <li key={i.id}>
                {i.qty > 1 && <b className="text-ink">{i.qty} × </b>}
                {i.name}
              </li>
            ))}
        </ul>
        <p className="mt-3 text-muted">…plus {preview.filter((i) => i.section !== 'Clothes').length} more: documents, toiletries, tech and gear.</p>
        {preview.some((i) => i.custom) && <p className="mt-3">Including {preview.filter((i) => i.custom).map((i) => i.name).join(', ')} from your past trips.</p>}
      </aside>
    </form>
  );
}

function List({ t, update, onEdit, onCopy, onDelete }: { t: Trip; update: (fn: (t: Trip) => Trip) => void; onEdit: () => void; onCopy: () => void; onDelete: () => void }) {
  const [hidePacked, setHidePacked] = useState(false);
  const [adding, setAdding] = useState('');
  const [section, setSection] = useState('Other');
  const [copied, setCopied] = useState(false);
  const p = progress(t);
  const set = (id: string, patch: Partial<Item>) => update((x) => ({ ...x, items: x.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">{t.name}</h2>
          <p className="text-muted">
            {new Date(`${t.start}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })} · {t.nights} night{t.nights === 1 ? '' : 's'} · {when(t)}
          </p>
        </div>
        <button onClick={onEdit} className={ghost}>
          Change trip
        </button>
      </div>
      <div>
        <div className="h-3 rounded-full bg-accent-soft">
          <div className="h-3 rounded-full bg-accent transition-all" style={{ width: `${p.total ? (p.packed / p.total) * 100 : 0}%` }} />
        </div>
        <div className="mt-2 flex items-center justify-between text-sm">
          <span className="font-medium">{p.packed === p.total && p.total ? 'All packed. Have a good trip.' : `${p.packed} of ${p.total} packed`}</span>
          <label className="flex items-center gap-2 text-muted">
            <input type="checkbox" checked={hidePacked} onChange={(e) => setHidePacked(e.target.checked)} className="size-4 accent-[var(--color-accent)]" />
            Hide packed
          </label>
        </div>
      </div>
      <div className="columns-1 gap-4 md:columns-2">
        {SECTIONS.map((s) => {
          const items = t.items.filter((i) => i.section === s && !(hidePacked && i.packed));
          if (!items.length) return null;
          return (
            <section key={s} className="mb-4 break-inside-avoid rounded-xl border border-line bg-card p-4">
              <h3 className="mb-1 text-sm font-semibold tracking-wide text-muted uppercase">{s}</h3>
              <ul>
                {items.map((i) => (
                  <li key={i.id} className="group flex min-h-11 items-center gap-3">
                    <input type="checkbox" checked={i.packed} onChange={(e) => set(i.id, { packed: e.target.checked })} className="size-5 shrink-0 accent-[var(--color-accent)]" aria-label={i.name} />
                    <span className={`flex-1 ${i.packed ? 'text-muted line-through' : ''}`}>{i.name}</span>
                    <span className="flex items-center gap-1 text-sm">
                      <button onClick={() => set(i.id, { qty: Math.max(1, i.qty - 1) })} className="size-8 rounded text-muted hover:text-ink" aria-label={`Fewer ${i.name}`}>
                        −
                      </button>
                      <span className="w-5 text-center font-medium">{i.qty}</span>
                      <button onClick={() => set(i.id, { qty: i.qty + 1 })} className="size-8 rounded text-muted hover:text-ink" aria-label={`More ${i.name}`}>
                        +
                      </button>
                      <button onClick={() => update((x) => ({ ...x, items: x.items.filter((y) => y.id !== i.id) }))} className="size-8 rounded text-muted hover:text-late" aria-label={`Remove ${i.name}`}>
                        ✕
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!adding.trim()) return;
          update((x) => ({ ...x, items: [...x.items, { id: crypto.randomUUID(), name: adding.trim(), section, qty: 1, packed: false, custom: true }] }));
          setAdding('');
        }}
        className="flex flex-wrap gap-2"
      >
        <input value={adding} onChange={(e) => setAdding(e.target.value)} placeholder="Add something (it's remembered for trips like this)" className="h-11 min-w-0 flex-1 rounded-lg border border-line bg-card px-3" />
        <select value={section} onChange={(e) => setSection(e.target.value)} className="h-11 rounded-lg border border-line bg-card px-2" aria-label="Section">
          {SECTIONS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className={primary}>Add</button>
      </form>
      <section className="flex flex-wrap gap-2 border-t border-line pt-4">
        <button onClick={() => update((x) => ({ ...x, items: x.items.map((i) => ({ ...i, packed: false })) }))} className={ghost}>
          Untick all
        </button>
        <button
          onClick={async () => {
            const text = toText(t);
            if (navigator.share) await navigator.share({ title: t.name, text }).catch(() => undefined);
            else {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }
          }}
          className={ghost}
        >
          {copied ? 'Copied' : 'Share list'}
        </button>
        <button onClick={onCopy} className={ghost}>
          Use again
        </button>
        <button onClick={onDelete} className={`${btn} ml-auto text-late hover:bg-late-soft`}>
          Delete trip
        </button>
      </section>
    </div>
  );
}
