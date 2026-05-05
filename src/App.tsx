import { useEffect, useMemo, useRef, useState } from "react";

/**
 * ResQ — демонстрационный прототип приложения экстренной помощи.
 *
 * Это сайт-прототип для школьного проекта (NIS Aktau, 2026).
 * Никаких реальных вызовов экстренных служб, никаких backend-запросов.
 * Все «отправки» — это красивая имитация для демонстрации UX-идеи.
 */

// ---------- Иконки (минимальные, в стиле iOS / SF Symbols) ----------

const IconPin = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M12 21s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12z" />
    <circle cx="12" cy="9" r="2.5" />
  </svg>
);

const IconCamera = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2L10 4h4l1.5 2h2A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);

const IconBolt = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M13 2 4 14h6l-1 8 9-12h-6z" />
  </svg>
);

const IconShield = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M12 3 4 6v6c0 5 3.6 8.5 8 9 4.4-.5 8-4 8-9V6z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const IconHeart = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M12 21s-7-4.35-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.65-9.5 9-9.5 9z" />
  </svg>
);

const IconCheck = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="m5 12 4.5 4.5L19 7" />
  </svg>
);

const IconAI = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
    <circle cx="12" cy="12" r="4" />
  </svg>
);

const IconClock = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const IconUsers = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0z" />
    <path d="M3 21c0-3.3 3.6-6 9-6s9 2.7 9 6" />
  </svg>
);

const IconArrow = (p: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

// ---------- Утилиты ----------

const formatTime = (d: Date) =>
  d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

// ---------- Этапы обработки SOS ----------

type StageKey = "photo" | "gps" | "analysis" | "dispatch" | "done";

interface Stage {
  key: StageKey;
  title: string;
  hint: string;
  duration: number; // мс
}

const STAGES: Stage[] = [
  { key: "photo",    title: "Получение фото",        hint: "Шифрование и сжатие изображения",            duration: 1100 },
  { key: "gps",      title: "Определение координат", hint: "Триангуляция по GPS / Wi-Fi / соте",          duration: 1300 },
  { key: "analysis", title: "Анализ ситуации",       hint: "Оценка приоритета и типа происшествия",       duration: 1500 },
  { key: "dispatch", title: "Заявка отправлена",     hint: "Уведомление ближайших служб помощи",          duration: 1100 },
];

// ---------- Главный компонент ----------

export default function App() {
  return (
    <div className="relative min-h-full overflow-x-hidden text-resq-ink">
      {/* Декоративные градиентные шары на фоне */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="blob absolute -top-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-[#0a84ff]/15" />
        <div className="blob absolute top-1/3 -right-40 h-[32rem] w-[32rem] rounded-full bg-[#ff3b30]/10" style={{ animationDelay: "-6s" }} />
        <div className="blob absolute bottom-0 left-1/3 h-[24rem] w-[24rem] rounded-full bg-[#34c759]/10" style={{ animationDelay: "-12s" }} />
      </div>

      <NavBar />
      <Hero />
      <DemoSection />
      <HowItWorks />
      <Features />
      <Disclaimer />
      <Footer />
    </div>
  );
}

// ---------- Навбар (sticky, glass) ----------

function NavBar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? "py-2" : "py-3"
      }`}
    >
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 ${
          scrolled ? "" : ""
        }`}
      >
        <div className={`flex w-full items-center justify-between rounded-2xl px-3 py-2 transition-all duration-300 ${scrolled ? "glass" : "bg-transparent"}`}>
          <a href="#top" className="flex items-center gap-2">
            <LogoMark className="h-8 w-8" />
            <span className="text-base font-semibold tracking-tight">ResQ</span>
          </a>

          <nav className="hidden items-center gap-6 text-sm text-resq-muted md:flex">
            <a href="#demo"     className="transition hover:text-resq-ink">Демо</a>
            <a href="#how"      className="transition hover:text-resq-ink">Как работает</a>
            <a href="#features" className="transition hover:text-resq-ink">Возможности</a>
            <a href="#safety"   className="transition hover:text-resq-ink">Безопасность</a>
          </nav>

          <a
            href="#demo"
            className="inline-flex items-center gap-1.5 rounded-full bg-resq-ink px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 active:scale-[0.98]"
          >
            Открыть демо <IconArrow className="h-4 w-4" />
          </a>
        </div>
      </div>
    </header>
  );
}

function LogoMark({ className = "" }: { className?: string }) {
  return (
    <span className={`relative inline-grid place-items-center rounded-[10px] bg-gradient-to-br from-[#ff5d52] to-[#ff3b30] text-white shadow-[0_6px_18px_-4px_rgba(255,59,48,0.55)] ${className}`}>
      <IconHeart className="h-[58%] w-[58%]" />
    </span>
  );
}

// ---------- Hero ----------

function Hero() {
  return (
    <section id="top" className="relative px-4 pt-8 sm:px-6 sm:pt-12">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-12 lg:pt-10">
        <div className="rise-in">
          <div className="inline-flex items-center gap-2 rounded-full border border-resq-line bg-white/70 px-3 py-1 text-xs font-medium text-resq-muted backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-resq-mint" />
            Демо-прототип · NIS Aktau, 2026
          </div>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            Быстрая помощь
            <span className="block bg-gradient-to-r from-[#ff3b30] to-[#ff7a45] bg-clip-text text-transparent">
              рядом.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-resq-muted sm:text-lg">
            ResQ помогает за секунды сообщить о человеке, которому стало плохо.
            Фото, GPS и одно нажатие — и ближайшие службы получают уведомление.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#demo"
              className="group inline-flex items-center gap-2 rounded-full bg-resq-ink px-5 py-3 text-sm font-medium text-white shadow-[0_10px_30px_-10px_rgba(11,18,32,0.5)] transition hover:opacity-95 active:scale-[0.98]"
            >
              Открыть демо
              <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#how"
              className="inline-flex items-center gap-2 rounded-full border border-resq-line bg-white/70 px-5 py-3 text-sm font-medium text-resq-ink backdrop-blur transition hover:bg-white"
            >
              Как это работает
            </a>
          </div>

          {/* Метрики-доверия */}
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
            {[
              { k: "<3 сек", v: "до отправки" },
              { k: "GPS",    v: "точное место" },
              { k: "24/7",   v: "поддержка" },
            ].map((m) => (
              <div key={m.k} className="rounded-2xl border border-resq-line bg-white/60 px-3 py-3 backdrop-blur">
                <dt className="text-lg font-semibold tracking-tight">{m.k}</dt>
                <dd className="text-xs text-resq-muted">{m.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Mockup экрана */}
        <div className="relative mx-auto w-full max-w-[420px] lg:max-w-none lg:justify-self-end">
          <PhoneMockup />
        </div>
      </div>
    </section>
  );
}

// ---------- Mockup телефона (для Hero) ----------

function PhoneMockup() {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="float-slow relative">
      {/* Радужное свечение под устройством */}
      <div aria-hidden className="absolute inset-x-10 -bottom-10 h-24 rounded-[100%] bg-gradient-to-r from-[#0a84ff]/30 via-[#ff3b30]/30 to-[#ff9f0a]/30 blur-2xl" />

      {/* Корпус */}
      <div className="relative mx-auto aspect-[9/19] w-full max-w-[360px] rounded-[3rem] bg-gradient-to-b from-[#1c1f29] to-[#0b0d13] p-2 shadow-[0_40px_80px_-30px_rgba(11,18,32,0.45)]">
        <div className="absolute left-1/2 top-3 z-20 h-7 w-28 -translate-x-1/2 rounded-full bg-black" />

        {/* Экран */}
        <div className="relative h-full w-full overflow-hidden rounded-[2.5rem] bg-gradient-to-b from-[#fdfdff] to-[#eef0f5]">
          {/* Status bar */}
          <div className="flex items-center justify-between px-7 pt-3 text-[11px] font-semibold text-resq-ink">
            <span>{formatTime(now)}</span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-3 rounded-sm bg-resq-ink" />
              <span className="inline-block h-2 w-3 rounded-sm bg-resq-ink/60" />
              <span className="inline-block h-2 w-5 rounded-sm border border-resq-ink/60" />
            </span>
          </div>

          <div className="px-5 pt-7">
            <p className="text-xs text-resq-muted">Привет 👋</p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight">
              Кому-то нужна<br/>помощь?
            </h3>
          </div>

          {/* Карточка GPS */}
          <div className="mx-5 mt-5 rounded-2xl border border-resq-line bg-white/80 p-3 backdrop-blur">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-resq-blue/10 text-resq-blue">
                <IconPin className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">Актау, Казахстан</p>
                <p className="truncate text-xs text-resq-muted">43.65° N · 51.16° E · ±12 м</p>
              </div>
            </div>
          </div>

          {/* Большая кнопка SOS */}
          <div className="relative mx-5 mt-6 grid place-items-center">
            <div className="sos-ring absolute h-44 w-44 rounded-full border border-[#ff3b30]/40" />
            <div className="sos-ring absolute h-44 w-44 rounded-full border border-[#ff3b30]/40" style={{ animationDelay: "1s" }} />
            <button
              type="button"
              aria-label="SOS"
              className="sos-pulse relative grid h-36 w-36 place-items-center rounded-full bg-gradient-to-br from-[#ff5d52] to-[#ff2d20] text-white"
            >
              <span className="text-2xl font-bold tracking-[0.2em]">SOS</span>
              <span className="absolute -bottom-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-white text-resq-red shadow">
                <IconBolt className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>

          <p className="mt-4 px-5 text-center text-xs text-resq-muted">
            Нажмите и удерживайте, чтобы отправить
          </p>

          {/* Док-плашки */}
          <div className="mx-5 mt-5 grid grid-cols-3 gap-2">
            {[
              { Icon: IconCamera, label: "Фото"  },
              { Icon: IconUsers,  label: "Близкие" },
              { Icon: IconShield, label: "Защита" },
            ].map((d) => (
              <div key={d.label} className="flex flex-col items-center gap-1 rounded-2xl border border-resq-line bg-white/70 py-3 text-[11px] text-resq-muted backdrop-blur">
                <d.Icon className="h-5 w-5 text-resq-ink" />
                {d.label}
              </div>
            ))}
          </div>

          {/* Home indicator */}
          <div className="absolute inset-x-0 bottom-2 mx-auto h-1 w-28 rounded-full bg-resq-ink/80" />
        </div>
      </div>
    </div>
  );
}

// ---------- Демо-секция (интерактив) ----------

function DemoSection() {
  // Состояние демо-приложения
  const [photo, setPhoto] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [stage, setStage] = useState<StageKey | "idle">("idle");
  const [progress, setProgress] = useState(0);
  const [requestId, setRequestId] = useState<string>("");
  const [completedAt, setCompletedAt] = useState<Date | null>(null);
  const [holding, setHolding] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const holdTimer = useRef<number | null>(null);
  const stageTimers = useRef<number[]>([]);

  const isProcessing = stage !== "idle" && stage !== "done";
  const isDone = stage === "done";

  // Очистка таймеров при размонтировании
  useEffect(() => {
    return () => {
      stageTimers.current.forEach((t) => window.clearTimeout(t));
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
    };
  }, []);

  // Имитация запуска SOS
  const startSOS = () => {
    if (isProcessing) return;
    setCompletedAt(null);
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
    setRequestId("");
  };

  const onPickPhoto = (file?: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPhoto(url);
  };

  // Hold-to-send: нажать и удерживать ~700мс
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
    <section id="demo" className="relative px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="Интерактив"
          title="Попробуйте демо ResQ"
          subtitle="Загрузите любое фото, добавьте короткий комментарий и нажмите SOS. Все действия — имитация для презентации."
        />

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          {/* Левая колонка: форма */}
          <div className="glass relative overflow-hidden rounded-[28px] p-6 sm:p-7">
            <div className="grain absolute inset-0" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold tracking-tight">Новая заявка</h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-resq-mint/15 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-resq-mint" />
                  Готово к отправке
                </span>
              </div>

              {/* Загрузка фото */}
              <div className="mt-5">
                <label className="text-xs font-medium uppercase tracking-wider text-resq-muted">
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
                    <div className="relative overflow-hidden rounded-2xl border border-resq-line bg-white">
                      <img src={photo} alt="Превью" className="aspect-video w-full object-cover" />
                      <div className="absolute right-3 top-3 flex gap-2">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-resq-ink shadow backdrop-blur transition hover:bg-white"
                        >
                          Заменить
                        </button>
                        <button
                          onClick={() => setPhoto(null)}
                          className="rounded-full bg-resq-ink/85 px-3 py-1 text-xs font-medium text-white shadow backdrop-blur transition hover:bg-resq-ink"
                        >
                          Удалить
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="group flex w-full items-center gap-4 rounded-2xl border border-dashed border-resq-line bg-white/60 px-4 py-5 text-left transition hover:border-resq-blue/60 hover:bg-white"
                    >
                      <span className="grid h-12 w-12 place-items-center rounded-xl bg-resq-blue/10 text-resq-blue transition group-hover:bg-resq-blue/15">
                        <IconCamera className="h-6 w-6" />
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm font-medium">Загрузить фото</span>
                        <span className="block text-xs text-resq-muted">JPG, PNG · до 10 МБ · виден только службе помощи</span>
                      </span>
                      <IconArrow className="h-5 w-5 text-resq-muted transition group-hover:translate-x-0.5 group-hover:text-resq-ink" />
                    </button>
                  )}
                </div>
              </div>

              {/* Комментарий */}
              <div className="mt-5">
                <label className="text-xs font-medium uppercase tracking-wider text-resq-muted" htmlFor="comment">
                  Комментарий
                </label>
                <textarea
                  id="comment"
                  rows={3}
                  maxLength={240}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Например: мужчина около 40 лет, упал у автобусной остановки, в сознании, дышит."
                  className="mt-2 w-full resize-none rounded-2xl border border-resq-line bg-white/80 px-4 py-3 text-sm leading-relaxed outline-none transition placeholder:text-resq-muted focus:border-resq-blue/40"
                />
                <div className="mt-1 flex justify-end text-[11px] text-resq-muted">
                  {comment.length}/240
                </div>
              </div>

              {/* GPS */}
              <div className="mt-3 rounded-2xl border border-resq-line bg-white/80 p-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-resq-blue/10 text-resq-blue">
                    <IconPin className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">Актау, Казахстан</p>
                    <p className="truncate text-xs text-resq-muted">43.65° N · 51.16° E · точность ±12 м</p>
                  </div>
                  <span className="hidden items-center gap-1 rounded-full bg-resq-mint/15 px-2 py-1 text-[11px] font-medium text-emerald-700 sm:inline-flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-resq-mint" /> Точно
                  </span>
                </div>
              </div>

              {/* Кнопка SOS (hold-to-send) */}
              <div className="mt-7 grid place-items-center">
                <div className="relative grid place-items-center">
                  {!isProcessing && !isDone && (
                    <>
                      <span className="sos-ring absolute h-40 w-40 rounded-full border border-[#ff3b30]/35" />
                      <span className="sos-ring absolute h-40 w-40 rounded-full border border-[#ff3b30]/35" style={{ animationDelay: "1s" }} />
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
                      isProcessing || isDone ? "bg-resq-ink/20 text-resq-muted" : "bg-gradient-to-br from-[#ff5d52] to-[#ff2d20]"
                    } ${holding ? "scale-95" : ""}`}
                  >
                    <span className="text-xl font-bold tracking-[0.22em]">SOS</span>
                    {holding && (
                      <span className="absolute inset-2 rounded-full border-[3px] border-white/40" />
                    )}
                  </button>
                </div>
                <p className="mt-3 text-center text-xs text-resq-muted">
                  {isProcessing
                    ? "Обработка заявки…"
                    : isDone
                      ? "Заявка успешно создана"
                      : "Нажмите и удерживайте кнопку SOS"}
                </p>
              </div>
            </div>
          </div>

          {/* Правая колонка: статус-панель / mockup */}
          <div className="relative">
            <StatusPanel
              stage={stage}
              stageIndex={stageIndex}
              progress={progress}
              photo={photo}
              comment={comment}
              requestId={requestId}
              completedAt={completedAt}
              onReset={reset}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- Status panel (правая колонка демо) ----------

interface StatusPanelProps {
  stage: StageKey | "idle";
  stageIndex: number;
  progress: number;
  photo: string | null;
  comment: string;
  requestId: string;
  completedAt: Date | null;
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
  onReset,
}: StatusPanelProps) {
  const isIdle = stage === "idle";
  const isDone = stage === "done";

  return (
    <div className="glass relative overflow-hidden rounded-[28px] p-6 sm:p-7">
      <div className="grain absolute inset-0" />
      <div className="relative">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold tracking-tight">
            {isDone ? "Заявка отправлена" : "Статус заявки"}
          </h3>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-resq-blue/10 px-2.5 py-1 text-[11px] font-medium text-resq-blue">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-resq-blue" />
            Безопасный канал
          </span>
        </div>

        {/* Прогресс-бар */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-resq-muted">
            <span>Прогресс</span>
            <span>{progress}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-resq-ink/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-resq-blue via-[#3aa8ff] to-resq-mint transition-[width] duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Этапы */}
        <ol className="mt-6 space-y-3">
          {STAGES.map((s, i) => {
            const order: (StageKey | "idle")[] = ["idle", "photo", "gps", "analysis", "dispatch", "done"];
            const myIdx = order.indexOf(s.key);
            const isActive = stage === s.key;
            const isComplete = stageIndex > myIdx || isDone;
            return (
              <li
                key={s.key}
                className={`flex items-center gap-3 rounded-2xl border px-3 py-3 transition ${
                  isActive
                    ? "border-resq-blue/30 bg-resq-blue/5"
                    : isComplete
                      ? "border-resq-mint/30 bg-resq-mint/5"
                      : "border-resq-line bg-white/70"
                }`}
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${
                    isComplete
                      ? "bg-resq-mint"
                      : isActive
                        ? "bg-resq-blue"
                        : "bg-resq-ink/15"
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
                  <p className={`truncate text-sm font-medium ${isActive ? "text-resq-blue" : isComplete ? "text-emerald-700" : "text-resq-ink"}`}>
                    {s.title}
                  </p>
                  <p className="truncate text-xs text-resq-muted">{s.hint}</p>
                </div>
                <span className="text-[11px] text-resq-muted">
                  {isActive ? "сейчас" : isComplete ? "готово" : "ожидание"}
                </span>
              </li>
            );
          })}
        </ol>

        {/* Резюме / success */}
        {isDone ? (
          <SuccessBlock
            requestId={requestId}
            comment={comment}
            photo={photo}
            completedAt={completedAt}
            onReset={onReset}
          />
        ) : (
          <div className="mt-6 rounded-2xl border border-resq-line bg-white/70 p-4 text-sm text-resq-muted">
            {isIdle ? (
              <>
                Когда вы нажмёте <span className="font-medium text-resq-ink">SOS</span>, здесь появятся этапы обработки заявки в реальном времени. Это полностью имитация для демонстрации.
              </>
            ) : (
              <>
                Идёт <span className="font-medium text-resq-ink">{STAGES.find((s) => s.key === stage)?.title.toLowerCase()}</span>… не закрывайте окно.
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SuccessBlock({
  requestId,
  comment,
  photo,
  completedAt,
  onReset,
}: {
  requestId: string;
  comment: string;
  photo: string | null;
  completedAt: Date | null;
  onReset: () => void;
}) {
  return (
    <div className="rise-in mt-6 overflow-hidden rounded-2xl border border-resq-mint/30 bg-gradient-to-br from-white to-resq-mint/10 p-5">
      <div className="flex items-start gap-4">
        <span className="pop-in grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-resq-mint text-white">
          <IconCheck className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-emerald-800">
            Демонстрационная заявка успешно создана
          </p>
          <p className="mt-1 text-xs text-emerald-900/70">
            Помощь уведомлена. В реальном приложении здесь была бы карта, ETA и связь с диспетчером.
          </p>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-white/70 p-2.5">
              <dt className="text-[10px] uppercase tracking-wider text-resq-muted">ID заявки</dt>
              <dd className="font-mono text-[13px] text-resq-ink">{requestId}</dd>
            </div>
            <div className="rounded-xl bg-white/70 p-2.5">
              <dt className="text-[10px] uppercase tracking-wider text-resq-muted">Время</dt>
              <dd className="text-[13px] text-resq-ink">{completedAt ? formatTime(completedAt) : "—"}</dd>
            </div>
            <div className="col-span-2 rounded-xl bg-white/70 p-2.5">
              <dt className="text-[10px] uppercase tracking-wider text-resq-muted">Локация</dt>
              <dd className="text-[13px] text-resq-ink">Актау · 43.65° N, 51.16° E</dd>
            </div>
            {comment.trim() && (
              <div className="col-span-2 rounded-xl bg-white/70 p-2.5">
                <dt className="text-[10px] uppercase tracking-wider text-resq-muted">Комментарий</dt>
                <dd className="line-clamp-3 text-[13px] text-resq-ink">{comment}</dd>
              </div>
            )}
            {photo && (
              <div className="col-span-2 overflow-hidden rounded-xl bg-white/70">
                <img src={photo} alt="Прикреплённое фото" className="aspect-video w-full object-cover" />
              </div>
            )}
          </dl>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-full bg-resq-ink px-4 py-2 text-xs font-medium text-white transition hover:opacity-90 active:scale-[0.98]"
            >
              Создать новую заявку
            </button>
            <a
              href="#safety"
              className="inline-flex items-center gap-1.5 rounded-full border border-resq-line bg-white/80 px-4 py-2 text-xs font-medium text-resq-ink transition hover:bg-white"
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

// ---------- Как это работает ----------

function HowItWorks() {
  const steps = [
    {
      n: "01",
      Icon: IconUsers,
      title: "Замечаете проблему",
      text: "Прохожему стало плохо — вы рядом и хотите быстро помочь.",
    },
    {
      n: "02",
      Icon: IconCamera,
      title: "Фото и комментарий",
      text: "Делаете снимок и описываете ситуацию в одной строке.",
    },
    {
      n: "03",
      Icon: IconBolt,
      title: "Нажимаете SOS",
      text: "Одно нажатие — и заявка отправляется со всеми данными.",
    },
    {
      n: "04",
      Icon: IconShield,
      title: "Помощь уведомлена",
      text: "Система передаёт информацию ближайшим службам помощи.",
    },
  ];

  return (
    <section id="how" className="relative px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="Как это работает"
          title="Четыре шага до отправки заявки"
          subtitle="Интуитивный сценарий, который любой человек освоит за минуту."
        />

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li
              key={s.n}
              className="group relative overflow-hidden rounded-3xl border border-resq-line bg-white/70 p-6 backdrop-blur transition hover:-translate-y-0.5 hover:border-resq-line/0 hover:shadow-[0_20px_50px_-20px_rgba(11,18,32,0.18)]"
            >
              <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-resq-blue/10 to-transparent blur-xl transition group-hover:scale-110" />

              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-resq-ink text-white">
                  <s.Icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold tracking-widest text-resq-muted">{s.n}</span>
              </div>

              <h3 className="mt-5 text-base font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-resq-muted">{s.text}</p>

              {i < steps.length - 1 && (
                <span aria-hidden className="absolute right-3 top-1/2 hidden -translate-y-1/2 text-resq-line lg:block">
                  <IconArrow className="h-5 w-5" />
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ---------- Преимущества ----------

function Features() {
  const items = [
    {
      Icon: IconBolt,
      tone: "from-[#ff5d52] to-[#ff3b30]",
      title: "Скорость превыше всего",
      text: "Один экран, одна большая кнопка. Заявка уходит за пару секунд — без меню и лишних шагов.",
      tag: "<3 сек",
    },
    {
      Icon: IconCamera,
      tone: "from-[#0a84ff] to-[#3aa8ff]",
      title: "Фото вместо тысячи слов",
      text: "Снимок помогает службам мгновенно понять характер ситуации и подготовить нужную помощь.",
      tag: "AI-оценка",
    },
    {
      Icon: IconPin,
      tone: "from-[#34c759] to-[#1fa84a]",
      title: "Точная геолокация",
      text: "GPS, Wi-Fi и сотовая связь работают вместе, чтобы определить место с точностью до метров.",
      tag: "±10 м",
    },
    {
      Icon: IconHeart,
      tone: "from-[#ff9f0a] to-[#ff7a00]",
      title: "Простой интерфейс",
      text: "Понятно даже подростку и пожилому человеку. Никаких форм, регистраций и сложных полей.",
      tag: "0 шагов",
    },
    {
      Icon: IconClock,
      tone: "from-[#5e5ce6] to-[#3a37cd]",
      title: "Этапы в реальном времени",
      text: "Вы видите, что происходит с вашей заявкой: получение фото, анализ, отправка, уведомление.",
      tag: "Live",
    },
    {
      Icon: IconShield,
      tone: "from-[#0b1220] to-[#3a4456]",
      title: "Конфиденциально",
      text: "Никаких лишних персональных данных. Только то, что нужно, чтобы помочь — и ничего больше.",
      tag: "Privacy-first",
    },
  ];

  return (
    <section id="features" className="relative px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="Преимущества"
          title="Почему ResQ работает"
          subtitle="Минимум действий, максимум смысла. Каждая деталь — ради того, чтобы помощь пришла быстрее."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => (
            <article
              key={it.title}
              className="group relative overflow-hidden rounded-3xl border border-resq-line bg-white/75 p-6 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-20px_rgba(11,18,32,0.18)]"
            >
              <div className="flex items-center justify-between">
                <span className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${it.tone} text-white shadow-lg`}>
                  <it.Icon className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-resq-line bg-white/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-resq-muted">
                  {it.tag}
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold tracking-tight">{it.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-resq-muted">{it.text}</p>
            </article>
          ))}
        </div>

        {/* Дополнительная плашка-метрика */}
        <div className="mt-10 grid gap-4 rounded-3xl border border-resq-line bg-white/75 p-6 backdrop-blur sm:grid-cols-3">
          {[
            { Icon: IconClock, k: "≈ 7 мин", v: "среднее время прибытия помощи в городе" },
            { Icon: IconAI,    k: "AI-приоритет", v: "система оценивает срочность по фото и тексту" },
            { Icon: IconUsers, k: "Ближайшие", v: "уведомление получает ближайший доступный экипаж" },
          ].map((m) => (
            <div key={m.v} className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-resq-ink/5 text-resq-ink">
                <m.Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-base font-semibold tracking-tight">{m.k}</p>
                <p className="text-sm text-resq-muted">{m.v}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- Безопасность / дисклеймер ----------

function Disclaimer() {
  return (
    <section id="safety" className="relative px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <div className="relative overflow-hidden rounded-[32px] border border-white/40 bg-gradient-to-br from-[#0b1220] to-[#1a2233] p-8 text-white sm:p-12">
          <div aria-hidden className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-resq-red/30 blur-3xl" />
          <div aria-hidden className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-resq-blue/30 blur-3xl" />

          <div className="relative grid items-center gap-8 lg:grid-cols-[auto_1fr]">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/10 backdrop-blur">
              <IconShield className="h-8 w-8 text-white" />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
                Безопасность и дисклеймер
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                Это демонстрационный учебный прототип
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75 sm:text-base">
                ResQ <span className="font-semibold text-white">не вызывает</span> реальные экстренные службы и
                <span className="font-semibold text-white"> не заменяет</span> звонок по номеру 112. Все действия в этом
                приложении — визуальная имитация для презентации идеи. В настоящей экстренной ситуации
                всегда звоните <span className="font-semibold text-white">112</span>.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  { k: "Нет backend",   v: "никаких реальных запросов на сервер" },
                  { k: "Нет 112",       v: "вызовы экстренных служб не выполняются" },
                  { k: "Нет данных",    v: "ваши фото и текст остаются на устройстве" },
                ].map((c) => (
                  <div key={c.k} className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur">
                    <p className="text-sm font-semibold">{c.k}</p>
                    <p className="text-xs text-white/65">{c.v}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- Footer ----------

function Footer() {
  return (
    <footer className="relative px-4 pb-12 pt-8 sm:px-6">
      <div className="mx-auto grid max-w-6xl items-center gap-6 rounded-3xl border border-resq-line bg-white/60 p-6 backdrop-blur sm:grid-cols-[auto_1fr_auto]">
        <div className="flex items-center gap-3">
          <LogoMark className="h-9 w-9" />
          <div>
            <p className="text-sm font-semibold tracking-tight">ResQ</p>
            <p className="text-xs text-resq-muted">Учебный проект по информатике</p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-resq-muted sm:justify-center">
          <a className="transition hover:text-resq-ink" href="#demo">Демо</a>
          <a className="transition hover:text-resq-ink" href="#how">Как работает</a>
          <a className="transition hover:text-resq-ink" href="#features">Возможности</a>
          <a className="transition hover:text-resq-ink" href="#safety">Безопасность</a>
        </nav>

        <p className="text-xs text-resq-muted sm:text-right">
          NIS Aktau, 2026 · © {new Date().getFullYear()} ResQ Demo
        </p>
      </div>
    </footer>
  );
}

// ---------- Section header ----------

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
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-resq-blue">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-resq-muted sm:text-lg">
        {subtitle}
      </p>
    </div>
  );
}
