import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type IconProps = React.SVGProps<SVGSVGElement>;

const stroke = {
  fill: "none" as const,
  stroke: "currentColor" as const,
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const IconPin = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} {...p}>
    <path d="M12 21s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12z" />
    <circle cx="12" cy="9" r="2.5" />
  </svg>
);

const IconCamera = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} {...p}>
    <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2L10 4h4l1.5 2h2A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);

const IconBolt = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M13 2 4 14h6l-1 8 9-12h-6z" />
  </svg>
);

const IconShield = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} {...p}>
    <path d="M12 3 4 6v6c0 5 3.6 8.5 8 9 4.4-.5 8-4 8-9V6z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const IconHeart = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} {...p}>
    <path d="M12 21s-7-4.35-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.65-9.5 9-9.5 9z" />
  </svg>
);

const IconCheck = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} strokeWidth={2.2} {...p}>
    <path d="m5 12 4.5 4.5L19 7" />
  </svg>
);

const IconAI = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} {...p}>
    <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
    <circle cx="12" cy="12" r="4" />
  </svg>
);

const IconClock = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const IconUsers = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} {...p}>
    <path d="M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0z" />
    <path d="M3 21c0-3.3 3.6-6 9-6s9 2.7 9 6" />
  </svg>
);

const IconArrow = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const IconLock = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} {...p}>
    <rect x="4" y="10" width="16" height="11" rx="2.5" />
    <path d="M8 10V7a4 4 0 1 1 8 0v3" />
  </svg>
);

const IconClose = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const IconMenu = (p: IconProps) => (
  <svg viewBox="0 0 24 24" {...stroke} {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

const formatTime = (d: Date) =>
  d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

type GeoStatus = "idle" | "requesting" | "granted" | "denied" | "unavailable";

interface LocationSnapshot {
  status: GeoStatus;
  lat: number | null;
  lon: number | null;
  accuracy: number | null;
  place: string | null;
  error: string | null;
}

const FALLBACK_LAT = 43.6532;
const FALLBACK_LON = 51.1583;
const FALLBACK_PLACE = "Актау, Казахстан";

const formatLat = (lat: number) =>
  `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? "N" : "S"}`;
const formatLon = (lon: number) =>
  `${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? "E" : "W"}`;
const formatAccuracy = (m: number) =>
  m >= 1000 ? `±${(m / 1000).toFixed(1)} км` : `±${Math.round(m)} м`;

async function reverseGeocode(
  lat: number,
  lon: number,
  signal: AbortSignal,
): Promise<string | null> {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=ru`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const data: {
      city?: string;
      locality?: string;
      principalSubdivision?: string;
      countryName?: string;
    } = await res.json();
    const town = data.city || data.locality || data.principalSubdivision;
    const country = data.countryName;
    if (town && country) return `${town}, ${country}`;
    return town || country || null;
  } catch {
    return null;
  }
}

const GEO_OPTS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 12_000,
  maximumAge: 30_000,
};

const supportsGeolocation = () =>
  typeof window !== "undefined" && "geolocation" in navigator;

function useGeolocation() {
  const [loc, setLoc] = useState<LocationSnapshot>(() => ({
    status: supportsGeolocation() ? "requesting" : "unavailable",
    lat: null,
    lon: null,
    accuracy: null,
    place: null,
    error: supportsGeolocation()
      ? null
      : "Геолокация не поддерживается этим браузером",
  }));
  const abortRef = useRef<AbortController | null>(null);

  const handleSuccess = useCallback((pos: GeolocationPosition) => {
    const { latitude, longitude, accuracy } = pos.coords;
    setLoc({
      status: "granted",
      lat: latitude,
      lon: longitude,
      accuracy,
      place: null,
      error: null,
    });
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    reverseGeocode(latitude, longitude, ctrl.signal).then((place) => {
      if (!place) return;
      setLoc((prev) =>
        prev.status === "granted" ? { ...prev, place } : prev,
      );
    });
  }, []);

  const handleError = useCallback((err: GeolocationPositionError) => {
    const denied = err.code === err.PERMISSION_DENIED;
    setLoc({
      status: denied ? "denied" : "unavailable",
      lat: null,
      lon: null,
      accuracy: null,
      place: null,
      error: err.message,
    });
  }, []);

  const request = useCallback(() => {
    if (!supportsGeolocation()) {
      setLoc({
        status: "unavailable",
        lat: null,
        lon: null,
        accuracy: null,
        place: null,
        error: "Геолокация не поддерживается этим браузером",
      });
      return;
    }
    setLoc((prev) => ({ ...prev, status: "requesting", error: null }));
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, GEO_OPTS);
  }, [handleSuccess, handleError]);

  useEffect(() => {
    if (!supportsGeolocation()) return;
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, GEO_OPTS);
    return () => {
      abortRef.current?.abort();
    };
  }, [handleSuccess, handleError]);

  return { loc, request };
}

type StageKey = "photo" | "gps" | "analysis" | "dispatch" | "done";

interface Stage {
  key: StageKey;
  title: string;
  hint: string;
  duration: number;
}

const STAGES: Stage[] = [
  { key: "photo",    title: "Получение фото",        hint: "Шифрование и сжатие изображения",       duration: 1100 },
  { key: "gps",      title: "Определение координат", hint: "Триангуляция по GPS / Wi-Fi / соте",    duration: 1300 },
  { key: "analysis", title: "Анализ ситуации",       hint: "Оценка приоритета и типа происшествия", duration: 1500 },
  { key: "dispatch", title: "Заявка отправлена",     hint: "Уведомление ближайших служб помощи",    duration: 1100 },
];

const NAV_HEIGHT = 56;

export default function App() {
  const { loc, request: requestLocation } = useGeolocation();

  return (
    <div className="min-h-full bg-white text-[#1d1d1f]">
      <NavBar />

      <main>
        <Hero loc={loc} />
        <DemoSection loc={loc} requestLocation={requestLocation} />
        <HowItWorks />
        <Features />
        <Disclaimer />
      </main>

      <Footer />
    </div>
  );
}

function NavBar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("top");

  useEffect(() => {
    const ids = ["top", "demo", "how", "features", "safety"];
    const onScroll = () => {
      const y = window.scrollY + NAV_HEIGHT + 24;
      let current = "top";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.offsetTop <= y) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onNavClick = () => setOpen(false);

  const links: { id: string; label: string }[] = [
    { id: "demo",     label: "Демо" },
    { id: "how",      label: "Как работает" },
    { id: "features", label: "Возможности" },
    { id: "safety",   label: "Безопасность" },
  ];

  return (
    <header
      className="glass sticky top-0 z-50 border-b border-black/[0.08]"
      style={{ minHeight: NAV_HEIGHT }}
    >
      <div className="mx-auto flex h-14 w-full max-w-[1262px] items-center justify-between px-5">
        <a href="#top" aria-label="ResQ — на главную" className="flex items-center gap-2">
          <LogoMark className="h-7 w-7" />
          <span className="text-[17px] font-semibold tracking-tight text-[#1d1d1f]">
            ResQ
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => {
            const isActive = active === l.id;
            return (
              <a
                key={l.id}
                href={`#${l.id}`}
                className={`flex h-11 items-center px-3 text-[14px] font-semibold transition-colors ${
                  isActive ? "text-[#0071e3]" : "text-[rgba(0,0,0,0.8)] hover:text-[#0071e3]"
                }`}
              >
                {l.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#demo"
            className="hidden sm:inline-flex h-11 items-center gap-1.5 rounded-full bg-[#0071e3] px-5 text-[14px] font-semibold text-white transition hover:bg-[#006edb] active:bg-[#0076df]"
          >
            Открыть демо
            <IconArrow className="h-4 w-4" />
          </a>
          <button
            type="button"
            aria-label={open ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="md:hidden grid h-11 w-11 place-items-center rounded-full text-[#1d1d1f] hover:bg-black/5"
          >
            {open ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-black/[0.08] bg-white/95 backdrop-blur">
          <nav className="mx-auto flex max-w-[1262px] flex-col px-5 py-2">
            {links.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={onNavClick}
                className="flex h-11 items-center text-[15px] font-semibold text-[#1d1d1f] hover:text-[#0071e3]"
              >
                {l.label}
              </a>
            ))}
            <a
              href="#demo"
              onClick={onNavClick}
              className="mb-3 mt-2 inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#0071e3] px-5 text-[14px] font-semibold text-white"
            >
              Открыть демо
              <IconArrow className="h-4 w-4" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}

function LogoMark({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`relative inline-grid place-items-center rounded-[8px] bg-[#ff3b30] text-white ${className}`}
    >
      <IconHeart className="h-[58%] w-[58%]" />
    </span>
  );
}

function Hero({ loc }: { loc: LocationSnapshot }) {
  return (
    <section
      id="top"
      className="relative px-5 pt-12 sm:pt-16 lg:pt-20"
      style={{ scrollMarginTop: NAV_HEIGHT }}
    >
      <div className="mx-auto grid max-w-[1262px] items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="rise-in">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#0071e3]">
            Демо-прототип · NIS Aktau, 2026
          </p>

          <h1 className="mt-4 font-[var(--font-display)] text-[40px] font-semibold leading-[44px] tracking-tight text-[#1d1d1f] sm:text-[56px] sm:leading-[60px] lg:text-[64px] lg:leading-[68px]">
            Быстрая помощь рядом.
          </h1>

          <p className="mt-5 max-w-xl text-[17px] leading-[25px] text-[#333336]">
            ResQ помогает за секунды сообщить о человеке, которому стало плохо.
            Фото, GPS и одно нажатие — и ближайшие службы получают уведомление.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#demo"
              className="group inline-flex h-11 items-center gap-1.5 rounded-full bg-[#0071e3] px-6 text-[15px] font-semibold text-white transition hover:bg-[#006edb] active:bg-[#0076df]"
            >
              Открыть демо
              <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#how"
              className="inline-flex h-11 items-center gap-1.5 rounded-full border-2 border-[#0071e3] px-6 text-[15px] font-semibold text-[#0071e3] transition hover:bg-[rgba(0,113,227,0.05)]"
            >
              Как это работает
            </a>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-3">
            {[
              { k: "<3 сек", v: "до отправки" },
              { k: "GPS",    v: "точное место" },
              { k: "24/7",   v: "доступно" },
            ].map((m) => (
              <div
                key={m.k}
                className="border border-[#ededf2] bg-white px-4 py-3"
              >
                <dt className="text-[20px] font-semibold leading-7 tracking-tight text-[#1d1d1f]">
                  {m.k}
                </dt>
                <dd className="text-[12px] leading-4 text-[#6e6e73]">{m.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-[420px] lg:max-w-none lg:justify-self-end">
          <PhoneMockup loc={loc} />
        </div>
      </div>
    </section>
  );
}

function PhoneMockup({ loc }: { loc: LocationSnapshot }) {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const isLive = loc.status === "granted" && loc.lat !== null && loc.lon !== null;
  const place = isLive ? loc.place ?? "Текущее местоположение" : FALLBACK_PLACE;
  const lat = isLive ? loc.lat! : FALLBACK_LAT;
  const lon = isLive ? loc.lon! : FALLBACK_LON;
  const acc =
    isLive && loc.accuracy !== null ? formatAccuracy(loc.accuracy) : "±12 м";
  const isRequesting = loc.status === "requesting" || loc.status === "idle";

  return (
    <div className="float-slow relative">
      <div className="relative mx-auto aspect-[9/19] w-full max-w-[360px] rounded-[3rem] bg-[#1d1d1f] p-2 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.25)]">
        <div className="absolute left-1/2 top-3 z-20 h-7 w-28 -translate-x-1/2 rounded-full bg-black" />

        <div className="relative h-full w-full overflow-hidden rounded-[2.5rem] bg-white">
          <div className="flex items-center justify-between px-7 pt-3 text-[11px] font-semibold text-[#1d1d1f]">
            <span>{formatTime(now)}</span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-3 rounded-sm bg-[#1d1d1f]" />
              <span className="inline-block h-2 w-3 rounded-sm bg-[#1d1d1f]/60" />
              <span className="inline-block h-2 w-5 rounded-sm border border-[#1d1d1f]/60" />
            </span>
          </div>

          <div className="px-5 pt-7">
            <p className="text-[12px] leading-4 text-[#6e6e73]">Привет 👋</p>
            <h3 className="mt-1 text-[24px] font-semibold leading-[28px] tracking-tight text-[#1d1d1f]">
              Кому-то нужна<br/>помощь?
            </h3>
          </div>

          <div className="mx-5 mt-5 border border-[#ededf2] bg-white p-3">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[rgba(0,113,227,0.1)] text-[#0071e3]">
                <IconPin className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-[#1d1d1f]">
                  {isRequesting ? "Определяем местоположение…" : place}
                </p>
                <p className="truncate text-[11px] text-[#6e6e73]">
                  {isRequesting
                    ? "разрешите доступ"
                    : `${formatLat(lat)} · ${formatLon(lon)} · ${acc}`}
                </p>
              </div>
            </div>
          </div>

          <div className="relative mx-5 mt-6 grid place-items-center">
            <div className="sos-ring absolute h-44 w-44 rounded-full border border-[#ff3b30]/40" />
            <div
              className="sos-ring absolute h-44 w-44 rounded-full border border-[#ff3b30]/40"
              style={{ animationDelay: "1s" }}
            />
            <div
              role="img"
              aria-label="SOS"
              className="sos-pulse relative grid h-36 w-36 place-items-center rounded-full bg-[#ff3b30] text-white"
            >
              <span className="text-[24px] font-bold tracking-[0.22em]">SOS</span>
              <span className="absolute -bottom-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-white text-[#ff3b30]">
                <IconBolt className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          <p className="mt-4 px-5 text-center text-[11px] leading-4 text-[#6e6e73]">
            Нажмите и удерживайте, чтобы отправить
          </p>

          <div className="mx-5 mt-5 grid grid-cols-3 gap-2">
            {[
              { Icon: IconCamera, label: "Фото" },
              { Icon: IconUsers,  label: "Близкие" },
              { Icon: IconShield, label: "Защита" },
            ].map((d) => (
              <div
                key={d.label}
                className="flex flex-col items-center gap-1 border border-[#ededf2] bg-white py-3 text-[11px] leading-4 text-[#6e6e73]"
              >
                <d.Icon className="h-5 w-5 text-[#1d1d1f]" />
                {d.label}
              </div>
            ))}
          </div>

          <div className="absolute inset-x-0 bottom-2 mx-auto h-1 w-28 rounded-full bg-[#1d1d1f]/85" />
        </div>
      </div>
    </div>
  );
}

function DemoSection({
  loc,
  requestLocation,
}: {
  loc: LocationSnapshot;
  requestLocation: () => void;
}) {

  const [photo, setPhoto] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [stage, setStage] = useState<StageKey | "idle">("idle");
  const [progress, setProgress] = useState(0);
  const [requestId, setRequestId] = useState<string>("");
  const [completedAt, setCompletedAt] = useState<Date | null>(null);
  const [completedLoc, setCompletedLoc] = useState<LocationSnapshot | null>(null);
  const [holding, setHolding] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const holdTimer = useRef<number | null>(null);
  const stageTimers = useRef<number[]>([]);
  const locRef = useRef(loc);

  useEffect(() => {
    locRef.current = loc;
  }, [loc]);

  const isProcessing = stage !== "idle" && stage !== "done";
  const isDone = stage === "done";

  useEffect(() => {
    return () => {
      stageTimers.current.forEach((t) => window.clearTimeout(t));
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
    };
  }, []);

  const startSOS = () => {
    if (isProcessing) return;
    setCompletedAt(null);
    setCompletedLoc(null);
    setRequestId(generateRequestId());
    setProgress(0);
    setStage("photo");

    let elapsed = 0;
    const total = STAGES.reduce((s, x) => s + x.duration, 0);

    STAGES.forEach((s, i) => {
      const next = STAGES[i + 1]?.key ?? "done";
      elapsed += s.duration;
      const t = window.setTimeout(() => {
        setStage(next);
        setProgress(Math.round((elapsed / total) * 100));
        if (next === "done") {
          setCompletedAt(new Date());
          setCompletedLoc(locRef.current);
          setProgress(100);
        }
      }, elapsed);
      stageTimers.current.push(t);
    });
  };

  const reset = () => {
    stageTimers.current.forEach((t) => window.clearTimeout(t));
    stageTimers.current = [];
    setStage("idle");
    setProgress(0);
    setCompletedAt(null);
    setCompletedLoc(null);
    setRequestId("");
  };

  const onPickPhoto = (file?: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPhoto(url);
  };

  const onPressStart = () => {
    if (isProcessing || isDone) return;
    setHolding(true);
    holdTimer.current = window.setTimeout(() => {
      setHolding(false);
      startSOS();
    }, 700);
  };
  const onPressEnd = () => {
    setHolding(false);
    if (holdTimer.current) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  const stageIndex = useMemo(() => {
    const order: (StageKey | "idle")[] = ["idle", "photo", "gps", "analysis", "dispatch", "done"];
    return order.indexOf(stage);
  }, [stage]);

  return (
    <section
      id="demo"
      className="border-t border-[#ededf2] bg-[#fbfbfd] px-5 py-20 sm:py-28"
      style={{ scrollMarginTop: NAV_HEIGHT }}
    >
      <div className="mx-auto max-w-[1262px]">
        <SectionHeader
          eyebrow="Интерактив"
          title="Попробуйте демо ResQ"
          subtitle="Загрузите любое фото, добавьте короткий комментарий и нажмите SOS. Все действия — имитация для презентации."
        />

        <div className="mt-12 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="border border-[#ededf2] bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h3 className="text-[20px] font-semibold leading-7 tracking-tight text-[#1d1d1f]">
                Новая заявка
              </h3>
              <span className="inline-flex items-center gap-1.5 border border-[#ededf2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#34c759]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#34c759]" />
                Готово
              </span>
            </div>

            <div className="mt-7">
              <label className="block text-[12px] font-semibold leading-4 text-[#1d1d1f]">
                Фотография ситуации
              </label>
              <div className="mt-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onPickPhoto(e.target.files?.[0])}
                />
                {photo ? (
                  <div className="relative overflow-hidden border border-[#ededf2] bg-white">
                    <img src={photo} alt="Превью" className="aspect-video w-full object-cover" />
                    <div className="absolute right-3 top-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="h-9 rounded-full bg-white/95 px-3 text-[13px] font-semibold text-[#1d1d1f] backdrop-blur transition hover:bg-white"
                      >
                        Заменить
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhoto(null)}
                        className="h-9 rounded-full bg-[#1d1d1f]/85 px-3 text-[13px] font-semibold text-white backdrop-blur transition hover:bg-[#1d1d1f]"
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="group flex w-full items-center gap-4 border border-dashed border-[#d5d5d7] bg-[#fbfbfd] px-4 py-5 text-left transition hover:border-[#0071e3] hover:bg-white"
                  >
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-[rgba(0,113,227,0.1)] text-[#0071e3]">
                      <IconCamera className="h-6 w-6" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-[15px] font-semibold text-[#1d1d1f]">
                        Загрузить фото
                      </span>
                      <span className="mt-0.5 block text-[12px] leading-4 text-[#6e6e73]">
                        JPG, PNG · до 10 МБ · виден только службе помощи
                      </span>
                    </span>
                    <IconArrow className="h-5 w-5 text-[#6e6e73] transition group-hover:translate-x-0.5 group-hover:text-[#0071e3]" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-6">
              <label
                htmlFor="comment"
                className="block text-[12px] font-semibold leading-4 text-[#1d1d1f]"
              >
                Комментарий
              </label>
              <textarea
                id="comment"
                rows={3}
                maxLength={240}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Например: мужчина около 40 лет, упал у автобусной остановки, в сознании, дышит."
                className="mt-2 w-full resize-none rounded-[8px] border border-[#d5d5d7] bg-white px-4 py-3 text-[15px] leading-6 text-[#1d1d1f] outline-none transition placeholder:text-[#6e6e73] focus:border-[#0071e3] focus:shadow-[0_0_0_3px_rgba(0,113,227,0.1)]"
              />
              <div className="mt-1 flex justify-end text-[11px] text-[#6e6e73]">
                {comment.length}/240
              </div>
            </div>

            <GpsCard loc={loc} requestLocation={requestLocation} />


            <div className="mt-8 grid place-items-center">
              <div className="relative grid place-items-center">
                {!isProcessing && !isDone && (
                  <>
                    <span className="sos-ring absolute h-40 w-40 rounded-full border border-[#ff3b30]/35" />
                    <span
                      className="sos-ring absolute h-40 w-40 rounded-full border border-[#ff3b30]/35"
                      style={{ animationDelay: "1s" }}
                    />
                  </>
                )}

                <button
                  type="button"
                  aria-label="SOS — нажмите и удерживайте"
                  onMouseDown={onPressStart}
                  onMouseUp={onPressEnd}
                  onMouseLeave={onPressEnd}
                  onTouchStart={onPressStart}
                  onTouchEnd={onPressEnd}
                  onClick={(e) => e.preventDefault()}
                  disabled={isProcessing || isDone}
                  className={`sos-pulse relative grid h-32 w-32 place-items-center rounded-full text-white transition-transform duration-200 ${
                    isProcessing || isDone
                      ? "bg-[#1d1d1f]/15 text-[#6e6e73]"
                      : "bg-[#ff3b30] hover:bg-[#e0322a]"
                  } ${holding ? "scale-95" : ""}`}
                >
                  <span className="text-[22px] font-bold tracking-[0.22em]">SOS</span>
                  {holding && (
                    <span className="absolute inset-2 rounded-full border-[3px] border-white/40" />
                  )}
                </button>
              </div>
              <p className="mt-3 text-center text-[12px] text-[#6e6e73]">
                {isProcessing
                  ? "Обработка заявки…"
                  : isDone
                    ? "Заявка успешно создана"
                    : "Нажмите и удерживайте кнопку SOS"}
              </p>
            </div>
          </div>

          <StatusPanel
            stage={stage}
            stageIndex={stageIndex}
            progress={progress}
            photo={photo}
            comment={comment}
            requestId={requestId}
            completedAt={completedAt}
            completedLoc={completedLoc}
            onReset={reset}
          />
        </div>
      </div>
    </section>
  );
}

interface StatusPanelProps {
  stage: StageKey | "idle";
  stageIndex: number;
  progress: number;
  photo: string | null;
  comment: string;
  requestId: string;
  completedAt: Date | null;
  completedLoc: LocationSnapshot | null;
  onReset: () => void;
}

function StatusPanel({
  stage,
  stageIndex,
  progress,
  photo,
  comment,
  requestId,
  completedAt,
  completedLoc,
  onReset,
}: StatusPanelProps) {
  const isIdle = stage === "idle";
  const isDone = stage === "done";

  return (
    <div className="border border-[#ededf2] bg-white p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <h3 className="text-[20px] font-semibold leading-7 tracking-tight text-[#1d1d1f]">
          {isDone ? "Заявка отправлена" : "Статус заявки"}
        </h3>
        <span className="inline-flex items-center gap-1.5 border border-[#ededf2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0071e3]">
          <IconLock className="h-3 w-3" />
          Защищённый канал
        </span>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6e6e73]">
          <span>Прогресс</span>
          <span>{progress}%</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#ededf2]">
          <div
            className="h-full rounded-full bg-[#0071e3] transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <ol className="mt-6 space-y-2.5">
        {STAGES.map((s, i) => {
          const order: (StageKey | "idle")[] = [
            "idle",
            "photo",
            "gps",
            "analysis",
            "dispatch",
            "done",
          ];
          const myIdx = order.indexOf(s.key);
          const isActive = stage === s.key;
          const isComplete = stageIndex > myIdx || isDone;
          return (
            <li
              key={s.key}
              className={`flex items-center gap-3 border px-3 py-3 transition ${
                isActive
                  ? "border-[#0071e3] bg-[rgba(0,113,227,0.04)]"
                  : isComplete
                    ? "border-[#ededf2] bg-white"
                    : "border-[#ededf2] bg-white"
              }`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${
                  isComplete
                    ? "bg-[#34c759]"
                    : isActive
                      ? "bg-[#0071e3]"
                      : "bg-[#ededf2] text-[#6e6e73]"
                }`}
              >
                {isComplete ? (
                  <IconCheck className="h-4 w-4 pop-in" />
                ) : isActive ? (
                  <span className="block h-3 w-3 rounded-full border-2 border-white border-t-transparent spin" />
                ) : (
                  <span className="text-[11px] font-semibold">{i + 1}</span>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-[14px] font-semibold ${
                    isActive
                      ? "text-[#0071e3]"
                      : isComplete
                        ? "text-[#1d1d1f]"
                        : "text-[#1d1d1f]"
                  }`}
                >
                  {s.title}
                </p>
                <p className="truncate text-[12px] text-[#6e6e73]">{s.hint}</p>
              </div>
              <span className="text-[11px] text-[#6e6e73]">
                {isActive ? "сейчас" : isComplete ? "готово" : "ожидание"}
              </span>
            </li>
          );
        })}
      </ol>

      {isDone ? (
        <SuccessBlock
          requestId={requestId}
          comment={comment}
          photo={photo}
          completedAt={completedAt}
          completedLoc={completedLoc}
          onReset={onReset}
        />
      ) : (
        <div className="mt-6 border border-[#ededf2] bg-[#fbfbfd] p-4 text-[13px] leading-5 text-[#6e6e73]">
          {isIdle ? (
            <>
              Когда вы нажмёте{" "}
              <span className="font-semibold text-[#1d1d1f]">SOS</span>, здесь
              появятся этапы обработки заявки в реальном времени. Это
              полностью имитация для демонстрации.
            </>
          ) : (
            <>
              Идёт{" "}
              <span className="font-semibold text-[#1d1d1f]">
                {STAGES.find((s) => s.key === stage)?.title.toLowerCase()}
              </span>
              … не закрывайте окно.
            </>
          )}
        </div>
      )}
    </div>
  );
}

function SuccessBlock({
  requestId,
  comment,
  photo,
  completedAt,
  completedLoc,
  onReset,
}: {
  requestId: string;
  comment: string;
  photo: string | null;
  completedAt: Date | null;
  completedLoc: LocationSnapshot | null;
  onReset: () => void;
}) {
  const isLive =
    completedLoc?.status === "granted" &&
    completedLoc.lat !== null &&
    completedLoc.lon !== null;
  const place = isLive
    ? completedLoc!.place ?? "Текущее местоположение"
    : FALLBACK_PLACE;
  const lat = isLive ? completedLoc!.lat! : FALLBACK_LAT;
  const lon = isLive ? completedLoc!.lon! : FALLBACK_LON;
  const accLine =
    isLive && completedLoc!.accuracy !== null
      ? ` · ${formatAccuracy(completedLoc!.accuracy!)}`
      : "";
  const isDemoLocation = !isLive;
  return (
    <div className="rise-in mt-6 border border-[#ededf2] bg-white p-5">
      <div className="flex items-start gap-4">
        <span className="pop-in grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#34c759] text-white">
          <IconCheck className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-[#1d1d1f]">
            Демонстрационная заявка успешно создана
          </p>
          <p className="mt-1 text-[13px] leading-5 text-[#6e6e73]">
            Помощь уведомлена. В реальном приложении здесь была бы карта,
            ETA и связь с диспетчером.
          </p>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-[12px]">
            <div className="border border-[#ededf2] p-2.5">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6e6e73]">
                ID заявки
              </dt>
              <dd className="font-mono text-[13px] text-[#1d1d1f]">
                {requestId}
              </dd>
            </div>
            <div className="border border-[#ededf2] p-2.5">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6e6e73]">
                Время
              </dt>
              <dd className="text-[13px] text-[#1d1d1f]">
                {completedAt ? formatTime(completedAt) : "—"}
              </dd>
            </div>
            <div className="col-span-2 border border-[#ededf2] p-2.5">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6e6e73]">
                {isDemoLocation ? "Локация (демо)" : "Локация"}
              </dt>
              <dd className="text-[13px] text-[#1d1d1f]">
                {place} · {formatLat(lat)}, {formatLon(lon)}{accLine}
              </dd>
            </div>
            {comment.trim() && (
              <div className="col-span-2 border border-[#ededf2] p-2.5">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6e6e73]">
                  Комментарий
                </dt>
                <dd className="line-clamp-3 text-[13px] text-[#1d1d1f]">
                  {comment}
                </dd>
              </div>
            )}
            {photo && (
              <div className="col-span-2 overflow-hidden border border-[#ededf2]">
                <img
                  src={photo}
                  alt="Прикреплённое фото"
                  className="aspect-video w-full object-cover"
                />
              </div>
            )}
          </dl>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#0071e3] px-5 text-[14px] font-semibold text-white transition hover:bg-[#006edb] active:bg-[#0076df]"
            >
              Создать новую заявку
            </button>
            <a
              href="#safety"
              className="inline-flex h-11 items-center gap-1.5 rounded-full border-2 border-[#0071e3] px-5 text-[14px] font-semibold text-[#0071e3] transition hover:bg-[rgba(0,113,227,0.05)]"
            >
              Безопасность
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function generateRequestId() {
  const t = Date.now().toString(36).toUpperCase().slice(-4);
  const r = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `RQ-${t}-${r}`;
}

function GpsCard({
  loc,
  requestLocation,
}: {
  loc: LocationSnapshot;
  requestLocation: () => void;
}) {
  const isLive = loc.status === "granted" && loc.lat !== null && loc.lon !== null;
  const isRequesting = loc.status === "requesting" || loc.status === "idle";
  const isDenied = loc.status === "denied";
  const isUnavailable = loc.status === "unavailable";

  const place = isLive ? loc.place ?? "Текущее местоположение" : FALLBACK_PLACE;
  const lat = isLive ? loc.lat! : FALLBACK_LAT;
  const lon = isLive ? loc.lon! : FALLBACK_LON;
  const accText =
    isLive && loc.accuracy !== null
      ? `точность ${formatAccuracy(loc.accuracy)}`
      : "точность ±12 м";

  return (
    <div className="mt-3 border border-[#ededf2] bg-white p-3">
      <div className="flex items-center gap-3">
        <span
          className={`grid h-10 w-10 place-items-center rounded-full ${
            isRequesting
              ? "bg-[rgba(0,113,227,0.1)] text-[#0071e3]"
              : isLive
                ? "bg-[rgba(0,113,227,0.1)] text-[#0071e3]"
                : "bg-[#ededf2] text-[#6e6e73]"
          }`}
        >
          {isRequesting ? (
            <span className="block h-3.5 w-3.5 rounded-full border-2 border-[#0071e3] border-t-transparent spin" />
          ) : (
            <IconPin className="h-5 w-5" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          {isRequesting ? (
            <>
              <p className="truncate text-[14px] font-semibold text-[#1d1d1f]">
                Определяем местоположение…
              </p>
              <p className="truncate text-[12px] text-[#6e6e73]">
                Разрешите доступ к геолокации в браузере.
              </p>
            </>
          ) : isLive ? (
            <>
              <p className="truncate text-[14px] font-semibold text-[#1d1d1f]">
                {place}
              </p>
              <p className="truncate text-[12px] text-[#6e6e73]">
                {formatLat(lat)} · {formatLon(lon)} · {accText}
              </p>
            </>
          ) : (
            <>
              <p className="truncate text-[14px] font-semibold text-[#1d1d1f]">
                {isDenied ? "Геолокация отключена" : "Геолокация недоступна"}
              </p>
              <p className="truncate text-[12px] text-[#6e6e73]">
                Демо: {FALLBACK_PLACE} · {formatLat(FALLBACK_LAT)} · {formatLon(FALLBACK_LON)}
              </p>
            </>
          )}
        </div>
        {isLive ? (
          <span className="hidden items-center gap-1 border border-[#ededf2] bg-white px-2 py-1 text-[11px] font-medium text-[#34c759] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#34c759]" /> Точно
          </span>
        ) : (isDenied || isUnavailable) ? (
          <button
            type="button"
            onClick={requestLocation}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-[#0071e3] bg-white px-3 text-[12px] font-semibold text-[#0071e3] transition hover:bg-[rgba(0,113,227,0.05)]"
          >
            Включить
          </button>
        ) : null}
      </div>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    { n: "01", Icon: IconUsers,  title: "Замечаете проблему",  text: "Прохожему стало плохо — вы рядом и хотите быстро помочь." },
    { n: "02", Icon: IconCamera, title: "Фото и комментарий",  text: "Делаете снимок и описываете ситуацию в одной строке." },
    { n: "03", Icon: IconBolt,   title: "Нажимаете SOS",       text: "Одно нажатие — и заявка отправляется со всеми данными." },
    { n: "04", Icon: IconShield, title: "Помощь уведомлена",   text: "Система передаёт информацию ближайшим службам помощи." },
  ];

  return (
    <section
      id="how"
      className="border-t border-[#ededf2] bg-white px-5 py-20 sm:py-28"
      style={{ scrollMarginTop: NAV_HEIGHT }}
    >
      <div className="mx-auto max-w-[1262px]">
        <SectionHeader
          eyebrow="Как это работает"
          title="Четыре шага до отправки заявки"
          subtitle="Интуитивный сценарий, который любой человек освоит за минуту."
        />

        <ol className="mt-12 grid gap-px bg-[#ededf2] sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <li key={s.n} className="bg-white p-8">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[rgba(0,113,227,0.1)] text-[#0071e3]">
                  <s.Icon className="h-5 w-5" />
                </span>
                <span className="text-[11px] font-semibold tracking-[0.16em] text-[#6e6e73]">
                  {s.n}
                </span>
              </div>
              <h3 className="mt-6 text-[18px] font-semibold leading-6 tracking-tight text-[#1d1d1f]">
                {s.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[22px] text-[#333336]">
                {s.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Features() {
  const items = [
    { Icon: IconBolt,   title: "Скорость превыше всего",   text: "Один экран, одна большая кнопка. Заявка уходит за пару секунд — без меню и лишних шагов.", tag: "<3 сек" },
    { Icon: IconCamera, title: "Фото вместо тысячи слов",  text: "Снимок помогает службам мгновенно понять характер ситуации и подготовить нужную помощь.", tag: "AI-оценка" },
    { Icon: IconPin,    title: "Точная геолокация",        text: "GPS, Wi-Fi и сотовая связь работают вместе, чтобы определить место с точностью до метров.", tag: "±10 м" },
    { Icon: IconHeart,  title: "Простой интерфейс",        text: "Понятно и подростку, и пожилому человеку. Никаких форм, регистраций и сложных полей.", tag: "0 шагов" },
    { Icon: IconClock,  title: "Этапы в реальном времени", text: "Вы видите, что происходит с заявкой: получение фото, анализ, отправка, уведомление.", tag: "Live" },
    { Icon: IconShield, title: "Конфиденциально",          text: "Никаких лишних персональных данных. Только то, что нужно, чтобы помочь — и ничего больше.", tag: "Privacy" },
  ];

  return (
    <section
      id="features"
      className="border-t border-[#ededf2] bg-[#fbfbfd] px-5 py-20 sm:py-28"
      style={{ scrollMarginTop: NAV_HEIGHT }}
    >
      <div className="mx-auto max-w-[1262px]">
        <SectionHeader
          eyebrow="Возможности"
          title="Почему ResQ работает"
          subtitle="Минимум действий, максимум смысла. Каждая деталь — ради того, чтобы помощь пришла быстрее."
        />

        <div className="mt-12 grid gap-px bg-[#ededf2] sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => (
            <article
              key={it.title}
              className="group flex h-full flex-col bg-white p-8 transition hover:bg-white"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[rgba(0,113,227,0.1)] text-[#0071e3]">
                  <it.Icon className="h-5 w-5" />
                </span>
                <span className="border border-[#ededf2] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6e6e73]">
                  {it.tag}
                </span>
              </div>
              <h3 className="mt-6 text-[18px] font-semibold leading-6 tracking-tight text-[#1d1d1f]">
                {it.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[22px] text-[#333336]">
                {it.text}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-px grid gap-px border border-[#ededf2] bg-[#ededf2] sm:grid-cols-3">
          {[
            { Icon: IconClock, k: "≈ 7 мин",       v: "среднее время прибытия помощи в городе" },
            { Icon: IconAI,    k: "AI-приоритет",  v: "система оценивает срочность по фото и тексту" },
            { Icon: IconUsers, k: "Ближайшие",     v: "уведомление получает ближайший доступный экипаж" },
          ].map((m) => (
            <div key={m.v} className="flex items-start gap-3 bg-white p-6">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[rgba(0,113,227,0.08)] text-[#0071e3]">
                <m.Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[16px] font-semibold tracking-tight text-[#1d1d1f]">{m.k}</p>
                <p className="mt-0.5 text-[13px] leading-5 text-[#6e6e73]">{m.v}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Disclaimer() {
  return (
    <section
      id="safety"
      className="border-t border-[#ededf2] bg-white px-5 py-20 sm:py-28"
      style={{ scrollMarginTop: NAV_HEIGHT }}
    >
      <div className="mx-auto max-w-[1262px]">
        <div className="grid gap-10 lg:grid-cols-[auto_1fr] lg:items-start">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-[rgba(0,113,227,0.1)] text-[#0071e3]">
            <IconShield className="h-7 w-7" />
          </div>

          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#0071e3]">
              Безопасность и дисклеймер
            </p>
            <h2 className="mt-3 text-[28px] font-semibold leading-[32px] tracking-tight text-[#1d1d1f] sm:text-[34px] sm:leading-[38px]">
              Это демонстрационный учебный прототип
            </h2>
            <p className="mt-4 max-w-3xl text-[17px] leading-[25px] text-[#333336]">
              ResQ <span className="font-semibold text-[#1d1d1f]">не вызывает</span>{" "}
              реальные экстренные службы и{" "}
              <span className="font-semibold text-[#1d1d1f]">не заменяет</span>{" "}
              звонок по номеру 112. Все действия в этом приложении — визуальная имитация
              для презентации идеи. В настоящей экстренной ситуации всегда звоните{" "}
              <span className="font-semibold text-[#1d1d1f]">112</span>.
            </p>

            <div className="mt-7 grid gap-px border border-[#ededf2] bg-[#ededf2] sm:grid-cols-3">
              {[
                { k: "Нет backend",  v: "никаких реальных запросов на сервер" },
                { k: "Нет 112",      v: "вызовы экстренных служб не выполняются" },
                { k: "Нет данных",   v: "ваши фото и текст остаются на устройстве" },
              ].map((c) => (
                <div key={c.k} className="bg-white p-5">
                  <p className="text-[14px] font-semibold text-[#1d1d1f]">{c.k}</p>
                  <p className="mt-1 text-[13px] leading-5 text-[#6e6e73]">{c.v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[#ededf2] bg-[#fbfbfd] px-5 py-10">
      <div className="mx-auto grid max-w-[1262px] items-center gap-6 sm:grid-cols-[auto_1fr_auto]">
        <div className="flex items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <div>
            <p className="text-[14px] font-semibold tracking-tight text-[#1d1d1f]">
              ResQ
            </p>
            <p className="text-[12px] leading-4 text-[#6e6e73]">
              Учебный проект по информатике
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-[rgba(0,0,0,0.7)] sm:justify-center">
          <a className="transition hover:text-[#0071e3]" href="#demo">Демо</a>
          <a className="transition hover:text-[#0071e3]" href="#how">Как работает</a>
          <a className="transition hover:text-[#0071e3]" href="#features">Возможности</a>
          <a className="transition hover:text-[#0071e3]" href="#safety">Безопасность</a>
        </nav>

        <p className="text-[12px] text-[#6e6e73] sm:text-right">
          NIS Aktau, 2026 · © {new Date().getFullYear()} ResQ Demo
        </p>
      </div>
    </footer>
  );
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="max-w-3xl">
      <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#0071e3]">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-[34px] font-semibold leading-[40px] tracking-tight text-[#1d1d1f] sm:text-[40px] sm:leading-[44px]">
        {title}
      </h2>
      <p className="mt-4 text-[17px] leading-[25px] text-[#333336]">
        {subtitle}
      </p>
    </div>
  );
}
