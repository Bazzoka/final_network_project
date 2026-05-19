import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, Thermometer, Droplets, Flame, Radar, ShieldAlert,
  Wifi, Terminal, Lock, Cpu, Skull, Radio
} from "lucide-react";

export const Route = createFileRoute("/")({ component: Dashboard });

type Packet = {
  id: number;
  ts: string;
  sensor: "TEMP" | "HUMIDITY" | "MOTION" | "SMOKE";
  msg: string;
  level: "ok" | "warn" | "danger";
  src: string;
};

const SRC_IPS = ["127.0.0.1:5000", "10.0.0.42:5000", "192.168.1.7:5000"];
const HACKER_QUOTES = [
  "$ sudo make me a sandwich",
  "ALERT: someone tried 'admin/admin' again",
  "Multicast 224.1.1.1 :: packets vibing",
  "Firewall says: 'moghny is the best hacker name, change my mind'",
  "Sensor tantrum detected — sending hugs",
  "RFC 1149 (IP over Avian Carriers) compliant",
  "TCP : did you get it? did you get it? did you get it?",
  "UDP : I'd tell you but you might not get it",
  "Rebooting reality... please hold",
];

let pid = 0;
function genPacket(): Packet {
  pid += 1;
  const r = Math.random();
  const src = SRC_IPS[Math.floor(Math.random() * SRC_IPS.length)];
  const ts = new Date().toLocaleTimeString("en-GB");
  if (r < 0.3) {
    const t = 18 + Math.floor(Math.random() * 25);
    return { id: pid, ts, src, sensor: "TEMP", msg: `Temp: ${t} C`,
      level: t > 38 ? "danger" : t > 32 ? "warn" : "ok" };
  }
  if (r < 0.55) {
    const h = 40 + Math.floor(Math.random() * 50);
    return { id: pid, ts, src, sensor: "HUMIDITY", msg: `humidity: ${h}%`,
      level: h > 80 ? "warn" : "ok" };
  }
  if (r < 0.8) {
    const m = Math.random() > 0.6 ? "MOTION DETECTED" : "NO MOTION";
    return { id: pid, ts, src, sensor: "MOTION", msg: `motion : ${m}`,
      level: m === "MOTION DETECTED" ? "warn" : "ok" };
  }
  const s = Math.random() > 0.85 ? "SMOKE DETECTED" : "SAFE";
  return { id: pid, ts, src, sensor: "SMOKE", msg: `Smoke: ${s}`,
    level: s === "SMOKE DETECTED" ? "danger" : "ok" };
}

const SENSOR_META: Record<Packet["sensor"], { icon: typeof Thermometer; color: string; label: string; joke: string }> = {
  TEMP:     { icon: Thermometer, color: "text-accent",   label: "TEMP_SENSOR",     joke: "literally hot gossip" },
  HUMIDITY: { icon: Droplets,    color: "text-accent",   label: "HUMIDITY_SENSOR", joke: "moisture, but make it data" },
  MOTION:   { icon: Radar,       color: "text-warn",     label: "MOTION_SENSOR",   joke: "jumpscare detector" },
  SMOKE:    { icon: Flame,       color: "text-danger",   label: "SMOKE_SENSOR",    joke: "where there's smoke, there's logs" },
};

function Dashboard() {
  const [packets, setPackets] = useState<Packet[]>(() =>
    Array.from({ length: 8 }, () => genPacket()).reverse()
  );
  const [latest, setLatest] = useState<Record<Packet["sensor"], Packet | null>>({
    TEMP: null, HUMIDITY: null, MOTION: null, SMOKE: null,
  });
  const [uptime, setUptime] = useState(0);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => {
      const p = genPacket();
      setPackets(prev => [p, ...prev].slice(0, 60));
      setLatest(prev => ({ ...prev, [p.sensor]: p }));
    }, 900);
    const u = setInterval(() => setUptime(s => s + 1), 1000);
    return () => { clearInterval(t); clearInterval(u); };
  }, []);

  useEffect(() => { logRef.current?.scrollTo({ top: 0 }); }, [packets]);

  const stats = useMemo(() => {
    const total = packets.length;
    const alerts = packets.filter(p => p.level !== "ok").length;
    return { total, alerts, threat: Math.min(99, alerts * 11) };
  }, [packets]);

  const fmtUp = `${String(Math.floor(uptime/3600)).padStart(2,"0")}:${String(Math.floor(uptime/60)%60).padStart(2,"0")}:${String(uptime%60).padStart(2,"0")}`;

  return (
    <main className="min-h-screen relative">
      <div className="pointer-events-none fixed inset-0 scanlines opacity-30 z-0" />

      <header className="relative z-10 border-b border-border bg-card/60 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Skull className="h-6 w-6 text-primary text-glow" />
            <h1 className="text-xl font-bold tracking-widest text-primary text-glow">
              MOGHNY//OPS
            </h1>
            <span className="text-xs text-muted-foreground">v0.1.337</span>
          </div>
          <span className="text-xs text-muted-foreground hidden md:inline">
            multicast 224.1.1.1:5001 · packet vibes since forever
          </span>
          <div className="ml-auto flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5"><Wifi className="h-3.5 w-3.5 text-primary" /> ONLINE <span className="h-2 w-2 rounded-full bg-primary blink" /></span>
            <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5 text-accent" /> TLS: nope (it's UDP lol)</span>
            <span className="text-muted-foreground">UPTIME {fmtUp}</span>
          </div>
        </div>
        {/* ticker */}
        <div className="overflow-hidden border-t border-border bg-background/60">
          <div className="ticker whitespace-nowrap py-1.5 text-xs text-muted-foreground flex gap-12">
            {[...HACKER_QUOTES, ...HACKER_QUOTES].map((q, i) => (
              <span key={i} className="flex items-center gap-2"><Radio className="h-3 w-3 text-primary" />{q}</span>
            ))}
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-4 py-6 grid gap-4 md:grid-cols-3">
        <StatCard icon={Activity} label="PACKETS BUFFERED" value={String(stats.total)} hint="rolling window" />
        <StatCard icon={ShieldAlert} label="ALERTS PENDING"   value={String(stats.alerts)} hint="might be nothing. probably." accent />
        <StatCard icon={Cpu} label="THREAT-O-METER" value={`${stats.threat}%`} hint={stats.threat > 60 ? "panic respectfully" : "we're fine, probably"} danger={stats.threat > 60} />
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-4 grid gap-4 lg:grid-cols-4">
        {(Object.keys(SENSOR_META) as Packet["sensor"][]).map(s => (
          <SensorCard key={s} sensor={s} packet={latest[s]} />
        ))}
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-4 py-6 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-md border border-border bg-card/80 backdrop-blur overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-background/50">
            <Terminal className="h-4 w-4 text-primary" />
            <span className="text-xs tracking-widest text-primary">LIVE_PACKET_FEED.log</span>
            <span className="ml-auto text-xs text-muted-foreground">tail -f /dev/sensors</span>
          </div>
          <div ref={logRef} className="h-[420px] overflow-hidden text-xs">
            {packets.map((p, i) => (
              <div key={p.id}
                className="grid grid-cols-[auto_auto_auto_1fr] gap-3 px-4 py-1.5 border-b border-border/40 hover:bg-secondary/40"
                style={{ opacity: Math.max(0.35, 1 - i * 0.02) }}>
                <span className="text-muted-foreground">{p.ts}</span>
                <span className="text-accent">{p.src}</span>
                <span className={p.level === "danger" ? "text-danger text-glow" : p.level === "warn" ? "text-warn" : "text-primary"}>
                  [{p.sensor}]
                </span>
                <span className={p.level === "danger" ? "text-danger" : "text-foreground"}>
                  {p.msg} {p.level === "danger" && <span className="blink">⚠ NOT GREAT</span>}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-border bg-card/80 backdrop-blur p-4 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-warn" />
            <span className="text-xs tracking-widest text-warn">SECURITY_BRIEF.md</span>
          </div>
          <ul className="text-xs space-y-2 text-muted-foreground">
            <li>· <span className="text-foreground">Auth:</span> none. it's UDP. trust everyone. <span className="text-danger">(don't)</span></li>
            <li>· <span className="text-foreground">Encryption:</span> rot13 if you squint</li>
            <li>· <span className="text-foreground">Firewall:</span> a sticky note saying "no"</li>
            <li>· <span className="text-foreground">Backup plan:</span> unplug it</li>
          </ul>
          <div className="rounded border border-dashed border-border p-3 text-xs">
            <div className="text-primary mb-1">// honeypot status</div>
            <div className="text-muted-foreground">3 script kiddies stuck inside. send snacks.</div>
          </div>
          <div className="text-[10px] text-muted-foreground border-t border-border pt-3">
            <span className="text-primary">$</span> whoami<br/>
            <span className="text-foreground">ESSAM ON BEAT</span> <span className="blink">▌</span>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-border mt-4">
        <div className="mx-auto max-w-7xl px-4 py-3 text-xs text-muted-foreground flex justify-between flex-wrap gap-2">
          <span>© {new Date().getFullYear()} MOGHNY//OPS — packets responsibly sniffed</span>
          <span>built with caffeine & questionable choices // AKA MOGHNY UI</span>
        </div>
      </footer>
    </main>
  );
}

function StatCard({ icon: Icon, label, value, hint, accent, danger }: {
  icon: typeof Activity; label: string; value: string; hint: string; accent?: boolean; danger?: boolean;
}) {
  return (
    <div className={`rounded-md border bg-card/80 backdrop-blur p-4 ${danger ? "border-danger" : accent ? "border-warn" : "border-border"}`}>
      <div className="flex items-center gap-2 text-xs text-muted-foreground tracking-widest">
        <Icon className={`h-4 w-4 ${danger ? "text-danger" : accent ? "text-warn" : "text-primary"}`} />
        {label}
      </div>
      <div className={`mt-2 text-3xl font-bold ${danger ? "text-danger text-glow" : accent ? "text-warn" : "text-primary text-glow"}`}>
        {value}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{hint}</div>
    </div>
  );
}

function SensorCard({ sensor, packet }: { sensor: Packet["sensor"]; packet: Packet | null }) {
  const meta = SENSOR_META[sensor];
  const Icon = meta.icon;
  const dot = packet?.level === "danger" ? "bg-danger" : packet?.level === "warn" ? "bg-warn" : "bg-primary";
  return (
    <div className="rounded-md border border-border bg-card/80 backdrop-blur p-4 relative overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`h-5 w-5 ${meta.color}`} />
          <span className="text-xs tracking-widest text-muted-foreground">{meta.label}</span>
        </div>
        <span className={`relative h-2.5 w-2.5 rounded-full ${dot}`}>
          <span className={`absolute inset-0 rounded-full ${dot} pulse-ring`} />
        </span>
      </div>
      <div className="mt-3 text-lg font-bold text-foreground min-h-[1.75rem]">
        {packet?.msg ?? "waiting for vibes…"}
      </div>
      <div className="text-[11px] text-muted-foreground italic">{meta.joke}</div>
      <div className="mt-3 text-[10px] text-muted-foreground border-t border-border pt-2 flex justify-between">
        <span>src {packet?.src ?? "—"}</span>
        <span>{packet?.ts ?? "--:--:--"}</span>
      </div>
    </div>
  );
}
