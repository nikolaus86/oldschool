
"use client";

import { useEffect, useState } from "react";
import MagazineForm from "@/components/MagazineForm";
import { DEFAULT_PARAMS, STORAGE_KEY } from "@/types/magazine";
import type { MagazineParams } from "@/types/magazine";

// Анимированные гирлянды-разделители между секциями
type GarlandVariant = "lights" | "stars" | "hearts" | "beads" | "neon" | "sparkles";

const GARLAND_GLYPHS: Partial<Record<GarlandVariant, string>> = {
  stars: "✦",
  hearts: "💗",
  sparkles: "✧",
};

function Garland({ variant }: { variant: GarlandVariant }) {
  if (variant === "beads" || variant === "neon") {
    return <div className={`garland garland-${variant}`} aria-hidden="true" />;
  }
  return (
    <div className={`garland garland-${variant}`} aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          className="g-item"
          style={{ left: `${(i + 0.5) * (100 / 14)}%`, animationDelay: `${(i % 5) * 0.22}s` }}
        >
          {GARLAND_GLYPHS[variant] ?? ""}
        </span>
      ))}
    </div>
  );
}

export default function Home() {
  const [navigating, setNavigating] = useState(false);
  const [isOrdered, setIsOrdered] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [showMiniMenu, setShowMiniMenu] = useState(false);
  const [showHeader, setShowHeader] = useState(false);

  // Шапка появляется после прокрутки первых 140px
  useEffect(() => {
    const onScroll = () => setShowHeader(window.scrollY > 140);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const menuItems = [
    { id: "hero", title: "Главная", sub: "→ титульный лист" },
    { id: "about", title: "Приветствие", sub: "с чего всё началось" },
    { id: "inside", title: "Что внутри", sub: "обложка · комикс · тест" },
    { id: "how", title: "Как заказать?", sub: "4 простых шага" },
    { id: "issues", title: "Выпуски", sub: "примеры номеров" },
    { id: "form", title: "Анкета", sub: "расскажи о герое" },
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    menuItems.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Мини-меню появляется, когда hero-секция ушла с экрана
  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowMiniMenu(!entry.isIntersecting),
      { rootMargin: "-100px 0px 0px 0px" }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const handleGenerate = async (params: MagazineParams) => {
    setNavigating(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      if (!res.ok) throw new Error("Ошибка отправки");

      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(params));
      setIsOrdered(true);
    } catch (error) {
      alert("Не удалось отправить заказ. Попробуйте еще раз.");
    } finally {
      setNavigating(false);
    }
  };

  return (
    <main className="min-h-screen w-full overflow-x-hidden font-inter text-white bg-[#1a0b2e]">

      {/* МОДАЛЬНОЕ ОКНО */}
      {isOrdered && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-grid-paper text-black p-5 sm:p-8 md:p-12 max-w-lg w-full text-center relative border-4 border-black shadow-[10px_10px_0px_#ff007f] rotate-1 animate-fade-in my-auto">

            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-32 h-8 bg-cyan-400/80 rotate-2 shadow-sm z-10" />

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-unbounded italic font-black text-kiosk-purple uppercase mb-4 leading-tight">
              Заказ отправлен!
            </h2>

            <p className="text-base sm:text-lg font-bold mb-6">
              Твоя анкета улетела в редакцию. Мы уже достаем ножницы, клей и достаем лучшие фотографии.
            </p>

            <div className="bg-white border-2 border-black p-4 mb-8 shadow-[3px_3px_0px_#000]">
              <p className="font-neucha text-xl sm:text-2xl text-kiosk-pink">
                «Совсем скоро твой личный журнал будет готов!»
              </p>
            </div>

            <button
              onClick={() => setIsOrdered(false)}
              className="bg-kiosk-pink text-white font-montserrat italic font-black text-lg px-8 py-3 rounded-full border-2 border-black shadow-[4px_4px_0px_#000] hover:translate-y-1 hover:shadow-[2px_2px_0px_#000] transition-all uppercase"
            >
              Отлично!
            </button>
          </div>
        </div>
      )}

      {/* ШАПКА — прозрачная, появляется при скролле вниз */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-2 sm:py-3 flex justify-between items-center transition-all duration-300 ${
          showHeader ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-full pointer-events-none"
        }`}
      >

        <a
          href="#hero"
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden hover:scale-105 transition-transform shrink-0"
        >
          <img
            src="/kiosk-logo.png"
            alt="Kiosk Logo"
            className="w-full h-full object-cover scale-[1.62]"
          />
        </a>

        <a
          href="#form"
          className="bg-kiosk-pink text-white font-unbounded font-bold text-xs sm:text-sm px-4 sm:px-6 py-2 rounded-full border-2 border-white shadow-[3px_3px_0px_#000] uppercase text-center"
        >
          Заполнить анкету
        </a>
      </header>

      {/* ОСНОВНОЙ КОНТЕЙНЕР — во всю ширину (лист ограничен внутри секций) */}
      <div className="w-full px-4 pt-0 pb-12 md:pb-20 flex justify-center gap-8">

        {/* ОСНОВНОЙ КОНТЕНТ — лист 76% ширины (поля ~12%, как в образце) */}
        <div className="w-full sm:w-[76%] max-w-[1460px] min-w-0 mx-auto space-y-24 md:space-y-40">

          {/* 1. HERO */}
          <section
            id="hero"
            className="relative grad-hero dots px-6 sm:px-10 lg:px-24 xl:px-28 2xl:px-10 pt-4 md:pt-10 flex flex-col md:flex-row items-center justify-center gap-8"
          >

            {/* Анимированный динамический фон — как в макете */}
            <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
              {/* Дышащее малиновое свечение */}
              <div className="absolute inset-0 hero-bg-glow bg-[radial-gradient(ellipse_65%_75%_at_78%_8%,rgba(147,38,143,0.9)_0%,rgba(74,14,107,0.45)_48%,transparent_78%)]" />
              {/* Кольца — медленно пульсируют и вращаются */}
              <div className="absolute top-[-320px] right-[3%] w-[740px] h-[740px] rounded-full border-[46px] border-[#e02583] hero-ring-pulse" />
              <div className="absolute bottom-[-240px] left-[-210px] w-[480px] h-[480px] rounded-full border-[38px] border-[#e02583]/55 hero-ring-pulse" style={{ animationDelay: '3s' }} />
              {/* Бирюзовая лента через угол */}
              <div className="absolute bottom-[3%] -left-24 w-[360px] h-12 bg-gradient-to-r from-[#1fb6c9]/80 to-[#1fb6c9]/10 -rotate-[30deg] rounded-full" />
              {/* Взлетающие светящиеся частицы */}
              {[
                { left: '6%', delay: '0s', dur: '11s', size: 5, color: '#ff007f' },
                { left: '16%', delay: '2.5s', dur: '13s', size: 4, color: '#00e5ff' },
                { left: '26%', delay: '5s', dur: '10s', size: 6, color: '#ffe600' },
                { left: '37%', delay: '1.2s', dur: '12s', size: 4, color: '#ff007f' },
                { left: '48%', delay: '3.4s', dur: '14s', size: 5, color: '#cfc3f7' },
                { left: '58%', delay: '6s', dur: '11s', size: 4, color: '#00e5ff' },
                { left: '68%', delay: '0.8s', dur: '13s', size: 6, color: '#ff007f' },
                { left: '78%', delay: '4.2s', dur: '12s', size: 5, color: '#ffe600' },
                { left: '88%', delay: '2s', dur: '10s', size: 4, color: '#cfc3f7' },
                { left: '95%', delay: '5.5s', dur: '12s', size: 5, color: '#00e5ff' },
              ].map((p, i) => (
                <span
                  key={i}
                  className="hero-particle"
                  style={{
                    left: p.left,
                    bottom: '-10px',
                    width: p.size,
                    height: p.size,
                    background: p.color,
                    boxShadow: `0 0 10px ${p.color}`,
                    animationDuration: p.dur,
                    animationDelay: p.delay,
                  }}
                />
              ))}
              {/* Мерцающая искра */}
              <div className="absolute left-[44%] top-[17%] text-6xl text-[#cfc3f7] drop-shadow-[0_0_16px_rgba(207,195,247,0.9)] select-none hero-sparkle-twinkle">
                ✦
              </div>
            </div>

            {/* ЛОГО — большое слева сверху, как в макете */}
            <div className="hidden lg:block absolute left-[5%] top-[14px] w-[170px] h-[170px] rounded-full border-[6px] border-white shadow-[0_0_30px_rgba(255,0,127,0.45)] overflow-hidden z-10">
              <img
                src="/kiosk-logo.png"
                alt="Kiosk Logo"
                className="w-full h-full object-cover scale-[1.62]"
              />
            </div>

            {/* МЕНЮ СЛЕВА — как в макете (от 1024px) */}
            <div className="hero-menu hidden lg:flex flex-col self-start gap-7 w-48 shrink-0 xl:w-56 pt-[200px] relative z-10 font-unbounded font-black text-xl xl:text-2xl uppercase tracking-tight leading-none">
              {menuItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`flex flex-col transition-colors ${
                    activeSection === item.id
                      ? "text-kiosk-yellow"
                      : "text-white hover:text-kiosk-yellow"
                  }`}
                >
                  {item.title}
                  <span className="text-xs xl:text-sm text-white/50 tracking-normal not-italic font-medium mt-1.5">
                    {item.sub}
                  </span>
                </a>
              ))}
            </div>

            {/* ТЕКСТ */}
            <div className="relative z-10 flex-1 w-full min-w-0 xl:max-w-[640px]">

              <div className="bg-kiosk-pink text-white font-bold text-xs px-4 py-1 w-max max-w-full -rotate-2 mb-6 border-2 border-white shadow-[3px_3px_0px_#000] uppercase tracking-wider">
                Специальный выпуск о тебе
              </div>

              <h1 className="mb-6 w-full">
                <span className="sr-only">КИОСК</span>
                <svg viewBox="0 0 340 100" className="block w-full h-auto overflow-visible" aria-hidden="true">
                  <text
                    x="0"
                    y="80"
                    textLength="322"
                    lengthAdjust="spacingAndGlyphs"
                    className="font-montserrat italic font-black uppercase"
                    style={{
                      fontSize: "92px",
                      fill: "#ffffff",
                      stroke: "#ff007f",
                      strokeWidth: 4,
                      paintOrder: "stroke",
                      filter: "drop-shadow(6px 6px 0px #000)",
                    }}
                  >
                    КИОСК
                  </text>
                </svg>
              </h1>

              <p className="text-xl sm:text-2xl md:text-3xl text-kiosk-yellow font-montserrat italic font-extrabold mb-6 md:mb-8">
                журнал, которого не было ни в одном киоске
              </p>

              <p className="text-white/90 max-w-xl text-base sm:text-lg leading-relaxed mb-8">
                Помнишь, как выбирал журналы у дома? Мы вернули это чувство — только теперь{" "}
                <strong className="text-kiosk-yellow">
                  каждый номер посвящён твоему человеку
                </strong>
                : обложка с его лицом, письмо редактора, комикс, тесты и лист стикеров внутри.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap gap-4">

                <a
                  href="#form"
                  className="bg-kiosk-pink text-white font-montserrat italic font-black text-base px-6 sm:px-8 py-3 rounded-full border-2 border-white shadow-[4px_4px_0px_#000] hover:-translate-y-1 transition-all text-center"
                >
                  СОБРАТЬ СВОЙ ВЫПУСК
                </a>

                <a
                  href="#issues"
                  className="bg-[#2a1245] text-kiosk-yellow font-montserrat italic font-black text-base px-6 sm:px-8 py-3 rounded-full border-2 border-white shadow-[4px_4px_0px_#000] hover:-translate-y-1 transition-all text-center"
                >
                  ПОСМОТРЕТЬ НОМЕРА
                </a>

              </div>
            </div>

            {/* Стикер «НОВЫЙ ВЫПУСК!» — справа у края, как в макете */}
            <div
              className="starburst absolute right-[3%] top-[46%] rotate-[10deg] z-20"
              style={{ width: 190, height: 190, fontSize: 20 }}
            >
              НОВЫЙ
              <br />
              ВЫПУСК!
            </div>

            {/* ДРАКУЛАУРА — почти на весь отдел */}
            <div className="w-full md:w-[340px] 2xl:w-[400px] md:shrink-0 relative z-10 flex justify-center items-end">

              <div className="relative w-full max-w-[340px] h-[430px] sm:max-w-[440px] sm:h-[560px] md:max-w-none md:w-full md:h-[880px] 2xl:h-[1080px] flex items-end justify-center">

                <img
                  src="/draculaura-cut.png"
                  alt="Draculaura"
                  className="w-full h-full object-contain object-bottom drop-shadow-[0_0_30px_rgba(255,0,127,0.6)]"
                />

              </div>
            </div>

            {/* БЕЙДЖ НОМЕРА — правый верхний угол, как в макете */}
            <div className="absolute right-[4%] top-[20px] z-20 bg-[#1a0b2e] border-2 border-dashed border-kiosk-cyan/50 p-2 sm:p-3 rounded-sm text-center text-[10px] sm:text-xs font-bold text-kiosk-yellow shadow-lg rotate-3">
              <span className="text-white">№ 001</span>
              <br />
              ВЕСНА 2026
              <br />
              <span className="text-white/50 text-[9px] sm:text-[10px]">
                ТИРАЖ: 1 ШТ.
              </span>
            </div>

          </section>

          <Garland variant="lights" />

          {/* 2. О НАС — разворот журнала как в референсе */}
          <section id="about" className="relative grad-hero dots">

            <div className="bg-paper text-black rounded-lg flex flex-col md:flex-row md:h-[80vh] md:max-h-[880px] shadow-[12px_12px_0px_rgba(12,7,40,0.9)] relative">

              {/* ЛЕВАЯ СТРАНИЦА — текст + девушка у сгиба */}
              <div className="flex-1 min-w-0 p-5 sm:p-8 md:p-12 pb-64 sm:pb-80 md:pb-[400px] relative bg-grid-paper">

                {/* Силуэт девушки целиком — у сгиба снизу, как в референсе */}
                <img
                  src="/silhouette.png"
                  alt="Девушка с плеером"
                  className="absolute bottom-0 left-[62%] -translate-x-1/2 h-56 sm:h-72 md:h-[360px] w-auto object-contain opacity-90 z-0 pointer-events-none"
                />

                <h2 className="relative z-10 text-3xl sm:text-4xl md:text-5xl font-unbounded italic font-black text-kiosk-purple uppercase mb-6 leading-tight">
                  Мы вернули те самые журналы
                </h2>

                <div className="relative z-10 space-y-4 text-sm sm:text-base font-medium md:max-w-[520px]">
                  <p>
                    В детстве всё важное было на бумаге: обложка с обладателем премии, вкладыш с наклейками, страница с тестом, который решал, кем тебе быть в этом месяце.
                  </p>

                  <p className="font-bold">
                    <span className="bg-kiosk-yellow/90 px-1 box-decoration-clone">
                      Выбирать журнал у киоска было целым событием
                    </span>{" "}
                    — ты держал его в руках, листал прямо у стенки и уносил домой.
                  </p>

                  <p>
                    Мы сделали «Киоск» из тоски по этим ощущениям. Только теперь на обложке — не дальняя звезда, а твой одногруппник, твоя сестра или человек, с которым у вас своя история.
                  </p>
                </div>

                <p className="relative z-10 font-neucha text-2xl text-kiosk-pink mt-8">
                  бумага, клей, ножницы и очень много любви
                </p>

                {/* Сгиб разворота */}
                <div className="hidden md:block absolute top-0 bottom-0 right-0 w-[2px] bg-black/15" />
                <div className="hidden md:block absolute top-0 bottom-0 right-0 w-16 bg-gradient-to-r from-transparent to-black/10" />
              </div>

              {/* ПРАВАЯ СТРАНИЦА — журнал на ленте + цитата */}
              <div className="flex-1 min-w-0 p-5 sm:p-8 md:p-12 bg-grid-paper relative flex flex-col items-center justify-start">

                {/* Сгиб разворота — тень слева */}
                <div className="hidden md:block absolute top-0 bottom-0 left-0 w-10 bg-gradient-to-r from-black/15 to-transparent pointer-events-none" />

                <div className="relative z-10 w-full max-w-[280px] sm:max-w-[360px] md:max-w-[460px] bg-white shadow-2xl flex items-center justify-center mb-2 rotate-2 p-1 border-2 border-gray-300 hover:rotate-0 transition-transform duration-300 mt-6 md:mt-10">

                  {/* Голубая лента сверху журнала */}
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-7 bg-[#7fd4e8]/85 -rotate-2 shadow-sm" />

                  <img
                    src="/magazine-cover.jpg"
                    alt="Magazine Cover"
                    className="w-full h-auto object-cover"
                  />

                </div>

                <p className="relative z-10 font-neucha italic text-xl text-[#6b5d3f] self-start ml-2 -rotate-2 mb-6">
                  первый тираж
                </p>

                <div className="relative z-10 bg-yellow-200 p-4 w-full max-w-xs font-bold text-center border-2 border-black -rotate-1 text-sm shadow-[3px_3px_0px_#000] self-end mr-2 mt-auto">
                  «Каждый номер печатается в одном экземпляре — второго такого не будет»
                </div>

              </div>
            </div>

            {/* Розовый баннер под разворотом — как в референсе */}
            <div className="mt-8 md:mt-10 flex justify-center px-2">
              <div className="bg-kiosk-pink text-white font-montserrat italic font-black text-lg sm:text-xl md:text-2xl uppercase text-center leading-snug px-6 sm:px-10 py-4 sm:py-5 max-w-2xl border-2 border-black shadow-[8px_8px_0px_rgba(0,0,0,0.35)] -rotate-1">
                Не лента, не сторис, не скриншот — а журнал, который можно поставить на полку
              </div>
            </div>
          </section>

          <Garland variant="stars" />

          {/* 3. ЧТО ВНУТРИ ЖУРНАЛА */}
          <section id="inside" className="relative grad-inside dots">

            <h2 data-text="Что внутри журнала" className="text-center text-3xl sm:text-4xl md:text-5xl font-unbounded italic font-black text-outline-pink mb-2 uppercase tracking-tight">
              Что внутри журнала
            </h2>

            <p className="text-center text-kiosk-cyan font-open-sans italic font-normal subtitle-shadow text-lg md:text-2xl mb-6 md:mb-8">
              Открываешь назад — и начинается диалог…
            </p>

            <div className="bg-grid-paper p-4 sm:p-6 md:p-8 rounded-lg shadow-2xl relative border-4 border-[#e5dec5]">

              <div className="absolute -top-4 left-5 sm:left-10 w-24 h-8 bg-cyan-400/80 rotate-[-5deg] shadow-sm z-10" />
              <div className="absolute -top-4 right-5 sm:right-20 w-20 h-8 bg-yellow-400/80 rotate-[3deg] shadow-sm z-10" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10 md:gap-y-12">

                {[
                  {
                    q: "А как выглядит журнал?",
                    title: "ОБЛОЖКА",
                    badge: "СТР. 1",
                    text: "Фото человека, его имя и номер выпуска — как в том самом журнале из детства.",
                    first: true,
                  },
                  {
                    q: "А что-то кроме фото?",
                    title: "ИГРЫ И ТЕСТЫ",
                    badge: "СТР. 6–7",
                    text: "Да-да, те самые игры и тесты, которые так интересно было решать на переменах или после уроков.",
                  },
                  {
                    q: "А комиксы есть? Без них не считается!",
                    title: "КОМИКС",
                    badge: "СТР. 8–9",
                    text: "Целый разворот комикса, где во главе всего — ваша история: как вы познакомились или что было потом.",
                  },
                  {
                    q: "А что-то кроме журнала?",
                    title: "Подарок и наклейки",
                    badge: "СТР. 12",
                    text: "Лист наклеек — их можно оторвать и приклеить на тетрадь. А также секретная игрушка прямиком из детства",
                    last: true,
                  },
                ].map((pair, i) => (
                  <div key={i} className="flex flex-col relative mt-4">

                    {/* Вопрос — поверх карточки, чтобы диалог читался */}
                    <div className="relative z-30">
                      {pair.first && (
                        <span className="absolute -left-4 -top-5 bg-kiosk-pink text-white text-[10px] font-black px-2 py-0.5 border border-black -rotate-6 shadow-[2px_2px_0px_#000] z-20">
                          читай вслух!
                        </span>
                      )}
                      {/* Голубой вопрос — во всю ширину колонки, ровно */}
                      <div className="bubble-cyan px-4 py-2 font-montserrat italic font-bold text-sm md:text-base w-full">
                        {pair.q}
                      </div>
                    </div>

                    {/* Жёлтая карточка ответа — ровно, хвост по центру */}
                    <div className="answer-card p-5 mt-2 ml-4 w-[95%] relative">
                      <div className={`absolute -right-3 -top-3 w-11 h-11 bg-kiosk-pink rounded-full border-2 border-black flex items-center justify-center font-unbounded text-white text-[8px] font-black text-center leading-tight ${i % 2 === 0 ? "rotate-12" : "-rotate-12"}`}>
                        {pair.badge}
                      </div>

                      <div className="w-full max-w-[280px] mb-1">
                        <svg viewBox="0 0 300 44" className="block w-full h-auto" aria-hidden="true">
                          <text
                            x="150"
                            y="33"
                            textAnchor="middle"
                            className="font-unbounded"
                            style={{
                              fontSize: pair.title.length > 16 ? 18 : pair.title.length > 12 ? 21 : 25,
                              fontWeight: 900,
                              fontStyle: "italic",
                              textTransform: "uppercase",
                              fill: "#ffffff",
                              stroke: "#ff007f",
                              strokeWidth: 7,
                              paintOrder: "stroke",
                              filter: "drop-shadow(3px 3px 0px rgba(0, 0, 0, 0.9))",
                            }}
                          >
                            {pair.title}
                          </text>
                        </svg>
                      </div>

                      <p className="text-sm font-medium">
                        {pair.text}
                      </p>

                      {pair.last && (
                        <div className="bg-[#ffe600] border-2 border-black px-3 py-1 text-xs font-black inline-block absolute -bottom-9 right-2 -rotate-2 shadow-[2px_2px_0px_#000]">
                          продолжение на стр. 12
                        </div>
                      )}
                    </div>
                  </div>
                ))}

              </div>

              <div className="mt-8 md:mt-10 flex flex-col md:flex-row items-center justify-center gap-6 border-t-2 border-dashed border-gray-400 pt-8">

                <p
                  data-text="Хватит читать — пора делать свой номер!"
                  className="text-outline-yellow font-montserrat italic font-black text-xl sm:text-2xl md:text-3xl text-center uppercase inline-block -skew-x-[10deg]"
                >
                  Хватит читать — пора делать свой номер!
                </p>

                <a
                  href="#form"
                  className="bg-kiosk-pink text-white font-montserrat italic font-black text-base px-6 py-3 rounded-full border-2 border-black shadow-[3px_3px_0px_#000] hover:translate-y-1 hover:shadow-none transition-all uppercase text-center"
                >
                  Заполнить анкету
                </a>

              </div>
            </div>
          </section>

          <Garland variant="hearts" />

          {/* 4. КАК ЗАКАЗАТЬ — белые карточки-стикеры, свои границы и отступы */}
          <section id="how" className="relative grad-quiz dots">

            <h2 data-text="Как заказать свой номер?" className="text-center text-3xl sm:text-4xl md:text-5xl font-unbounded italic font-black text-outline-cyan mb-12 md:mb-16 uppercase">
              Как заказать свой номер?
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

              {[
                {
                  num: 1,
                  title: "ВЫБЕРИ ГЕРОЯ",
                  text: "Подумай, какие цветы нравятся герою или твоей второй половинке. Главное — чтобы герой был твой.",
                  time: "1 мин",
                },
                {
                  num: 2,
                  title: "РАССКАЖИ О НЁМ",
                  text: "Заполни анкету: расскажи о герое и загрузи фотографии — чем больше, тем лучше.",
                  time: "10 мин",
                },
                {
                  num: 3,
                  title: "МЫ ДЕЛАЕМ НОМЕР",
                  text: "Пишем тексты, рисуем комикс, собираем обложку и отправляем номер в печать.",
                  time: "5 дней",
                },
                {
                  num: 4,
                  title: "ЗАБИРАЙ И ДАРИ",
                  text: "Через 7 дней номер готов — забирай и подари: эмоций на весь год.",
                  time: "",
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="bg-white text-black p-6 pt-10 relative shadow-[0_12px_30px_rgba(0,0,0,0.4)]"
                >

                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-kiosk-pink text-white rounded-full flex items-center justify-center font-montserrat font-black text-xl border-[3px] border-white shadow-md">
                    {step.num}
                  </div>

                  {step.time && (
                    <div className="absolute top-3 right-3 bg-kiosk-cyan border-2 border-black px-2 py-0.5 text-[10px] font-black">
                      {step.time}
                    </div>
                  )}

                  <h3 className="font-montserrat italic font-black text-lg mb-2 text-center">
                    {step.title}
                  </h3>

                  <p className="text-sm font-medium text-center">
                    {step.text}
                  </p>

                </div>
              ))}

            </div>

            {/* Подпись и кнопка — как в образце */}
            <div className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
              <p className="font-open-sans italic font-normal subtitle-shadow text-base md:text-lg text-white/85 text-center">
                Осталось узнать немного — просто ответь на вопросы анкеты
              </p>
              <a
                href="#form"
                className="bg-kiosk-pink text-white font-unbounded font-bold text-base px-8 py-3 rounded-full border-2 border-white shadow-[3px_3px_0px_#000] uppercase"
              >
                Начать анкету
              </a>
            </div>
          </section>

          <Garland variant="beads" />

          {/* 5. ЦЕНА */}
          <section id="price" className="relative grad-price dots">

            <h2 data-text="Цена" className="text-center text-3xl sm:text-4xl md:text-5xl font-unbounded italic font-black text-outline-cyan mb-3 uppercase">
              Цена
            </h2>

            <p className="text-center text-kiosk-cyan font-open-sans italic font-normal subtitle-shadow text-lg md:text-2xl mb-10 md:mb-12">
              От чего зависит
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* КЛАССИК */}
              <div className="bg-[#f8c8dc] text-[#3a1524] p-6 sm:p-8 rounded-[2rem] flex flex-col h-full border-4 border-[#e59fb6] relative overflow-hidden">

                <img
                  src="/magazine-cover.jpg"
                  alt="Пример журнала Классик"
                  className="hidden sm:block absolute -right-6 -bottom-10 w-40 lg:w-44 rotate-[8deg] border-4 border-white shadow-[0_10px_25px_rgba(0,0,0,0.3)] pointer-events-none"
                />

                <div className="relative z-10 flex flex-col h-full sm:max-w-[62%]">
                  <h3 className="font-montserrat font-bold text-2xl mb-2 uppercase">
                    КЛАССИК
                  </h3>

                  <p className="text-sm font-medium mb-6">
                    Для любого повода: выпускной, 8 марта, 23 февраля, просто порадовать. В главной роли — человек и его увлечения.
                  </p>

                  <div className="flex flex-wrap gap-2 mb-6">
                    <span className="bg-white px-3 py-1 rounded-full text-xs font-bold border border-[#e59fb6]">
                      24–40 фото
                    </span>

                    <span className="bg-white px-3 py-1 rounded-full text-xs font-bold border border-[#e59fb6]">
                      12 разворотов
                    </span>
                  </div>

                  <p className="font-montserrat font-black text-3xl mb-1 mt-auto">
                    от 3 000 руб.
                  </p>

                  <p className="text-xs font-bold uppercase tracking-wide opacity-70 mb-5">
                    В стоимость сразу входит печать
                  </p>

                  <a
                    href="#form"
                    className="w-max bg-white text-black font-montserrat italic font-black text-sm uppercase px-6 py-2.5 rounded-full border-2 border-black shadow-[3px_3px_0px_#000] hover:translate-y-0.5 hover:shadow-none transition-all"
                  >
                    Выбрать
                  </a>
                </div>

              </div>

              {/* ДЕНЬ РОЖДЕНИЯ */}
              <div className="bg-[#c0e8f9] text-[#1a3a4c] p-6 sm:p-8 rounded-[2rem] flex flex-col h-full border-4 border-[#8ad1ed] relative overflow-hidden">

                <img
                  src="/magazine2.png"
                  alt="Пример журнала Happy Birthday"
                  className="hidden sm:block absolute -right-6 -bottom-10 w-40 lg:w-44 -rotate-[8deg] border-4 border-white shadow-[0_10px_25px_rgba(0,0,0,0.3)] pointer-events-none"
                />

                <div className="absolute top-4 right-4 z-20 bg-orange-400 text-white text-xs font-bold px-3 py-1 rounded-full border-2 border-white">
                  Хит
                </div>

                <div className="relative z-10 flex flex-col h-full sm:max-w-[62%]">
                  <h3 className="font-montserrat font-bold text-2xl mb-2 uppercase">
                    HAPPY BIRTHDAY
                  </h3>

                  <p className="text-sm font-medium mb-6">
                    Праздничная версия с поздравлением. Страница с тёплыми пожеланиями от близких, много совместных фотографий.
                  </p>

                  <div className="flex flex-wrap gap-2 mb-6">
                    <span className="bg-white px-3 py-1 rounded-full text-xs font-bold border border-[#8ad1ed]">
                      Больше фото
                    </span>

                    <span className="bg-white px-3 py-1 rounded-full text-xs font-bold border border-[#8ad1ed]">
                      20 разворотов
                    </span>
                  </div>

                  <p className="font-montserrat font-black text-3xl mb-1 mt-auto">
                    от 3 000 руб.
                  </p>

                  <p className="text-xs font-bold uppercase tracking-wide opacity-70 mb-5">
                    В стоимость сразу входит печать
                  </p>

                  <a
                    href="#form"
                    className="w-max bg-white text-black font-montserrat italic font-black text-sm uppercase px-6 py-2.5 rounded-full border-2 border-black shadow-[3px_3px_0px_#000] hover:translate-y-0.5 hover:shadow-none transition-all"
                  >
                    Выбрать
                  </a>
                </div>

              </div>

              {/* TO MY LOVE */}
              <div className="bg-[#f9d8b6] text-[#4a2c16] p-6 sm:p-8 rounded-[2rem] flex flex-col h-full border-4 border-[#eab582] relative overflow-hidden">

                <img
                  src="/magazine3.jpg"
                  alt="Пример журнала To My Love"
                  className="hidden sm:block absolute -right-6 -bottom-10 w-40 lg:w-44 rotate-[8deg] border-4 border-white shadow-[0_10px_25px_rgba(0,0,0,0.3)] pointer-events-none"
                />

                <div className="relative z-10 flex flex-col h-full sm:max-w-[62%]">
                  <h3 className="font-montserrat font-bold text-2xl mb-2 uppercase">
                    TO MY LOVE
                  </h3>

                  <p className="text-sm font-medium mb-6">
                    Для второй половинки. Отдельная страница с романтичной запиской, гороскоп совместимости и много совместных фото.
                  </p>

                  <div className="flex flex-wrap gap-2 mb-6">
                    <span className="bg-white px-3 py-1 rounded-full text-xs font-bold border border-[#eab582]">
                      99–150 фото
                    </span>

                    <span className="bg-white px-3 py-1 rounded-full text-xs font-bold border border-[#eab582]">
                      30 разворотов
                    </span>
                  </div>

                  <p className="font-montserrat font-black text-3xl mb-1 mt-auto">
                    от 3 000 руб.
                  </p>

                  <p className="text-xs font-bold uppercase tracking-wide opacity-70 mb-5">
                    В стоимость сразу входит печать
                  </p>

                  <a
                    href="#form"
                    className="w-max bg-white text-black font-montserrat italic font-black text-sm uppercase px-6 py-2.5 rounded-full border-2 border-black shadow-[3px_3px_0px_#000] hover:translate-y-0.5 hover:shadow-none transition-all"
                  >
                    Выбрать
                  </a>
                </div>

              </div>

            </div>

            {/* ДОПОЛНИТЕЛЬНО */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">

              <div className="bg-paper text-black p-5 sm:p-6 border-2 border-black shadow-[4px_4px_0px_#00e5ff]">
                <h4 className="font-montserrat italic font-black text-lg mb-1 uppercase">
                  ДОСТАВКА — 500–1000 руб.
                </h4>
                <p className="text-sm font-medium">
                  Отправляем СДЭКом и ОЗОН-доставкой по всей России. Оплачивается отдельно.
                </p>
              </div>

              <div className="bg-paper text-black p-5 sm:p-6 border-2 border-black shadow-[4px_4px_0px_#ffe600]">
                <h4 className="font-montserrat italic font-black text-lg mb-1 uppercase">
                  СЕКРЕТНЫЙ ПОДАРОК
                </h4>
                <p className="text-sm font-medium">
                  Игрушка или предмет из нашего детства в тему выпуска — как тогда, из киоска.
                </p>
              </div>

            </div>
          </section>

          <Garland variant="neon" />

          {/* 6. ВЫПУСКИ */}
          <section id="issues" className="relative grad-inside dots">

            <h2 data-text="Наши выпуски" className="text-center text-3xl sm:text-4xl md:text-5xl font-unbounded italic font-black text-outline-pink mb-3 uppercase">
              Наши выпуски
            </h2>

            <p className="text-center text-kiosk-cyan font-open-sans italic font-normal subtitle-shadow text-lg md:text-2xl mb-10 md:mb-12 max-w-md mx-auto">
              Четыре номера, четыре человека, четыре повода плакать от нежности
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">

              {[
                {
                  num: "№ 01",
                  month: "март",
                  color: "bg-kiosk-pink text-white",
                  star: "rotate-6",
                  cardRotate: "sm:-rotate-1",
                  image: "/issue-1.jpg",
                  chips: [
                    { text: "ТЕСТ: МЫ НА ЛЕТО?", color: "bg-kiosk-cyan text-black" },
                    { text: "КОМИКС: ТА САМАЯ ВСТРЕЧА", color: "bg-[#2a1245] text-white" },
                    { text: "12 ФАКТОВ О НЕЙ", color: "bg-kiosk-yellow text-black" },
                  ],
                  description: (
                    <>
                      <strong className="text-kiosk-pink">Выпуск про подругу.</strong> От подруги-подруги: «спасала на каждой второй странице».
                    </>
                  ),
                },
                {
                  num: "№ 02",
                  month: "апрель",
                  color: "bg-kiosk-cyan text-black",
                  star: "-rotate-6",
                  cardRotate: "sm:rotate-1",
                  image: "/issue-2.jpg",
                  chips: [
                    { text: "ОН И ЕГО ПЛЕЙЛИСТ", color: "bg-kiosk-pink text-white" },
                    { text: "НАША ХРОНОЛОГИЯ", color: "bg-[#2a1245] text-white" },
                    { text: "ШУТКА НА ПОЛЯХ", color: "bg-kiosk-cyan text-black" },
                  ],
                  description: (
                    <>
                      <strong className="text-kiosk-pink">Выпуск про парня.</strong> Два экземпляра: один — ему, второй — «на память».
                    </>
                  ),
                },
                {
                  num: "№ 03",
                  month: "май",
                  color: "bg-kiosk-yellow text-black",
                  star: "rotate-6",
                  cardRotate: "sm:-rotate-1",
                  image: "/issue-3.jpg",
                  chips: [
                    { text: "РЕЦЕПТ ЕЁ ПИРОГА", color: "bg-kiosk-yellow text-black" },
                    { text: "ПИСЬМО ДОЧЕРИ", color: "bg-[#2a1245] text-white" },
                    { text: "НАКЛЕЙКИ В ПОДАРОК", color: "bg-kiosk-pink text-white" },
                  ],
                  description: (
                    <>
                      <strong className="text-kiosk-pink">Выпуск про маму.</strong> Подарок на 8 Марта, который она поставила на самую верхнюю полку.
                    </>
                  ),
                },
                {
                  num: "№ 04",
                  month: "июнь",
                  color: "bg-kiosk-pink text-white",
                  star: "-rotate-6",
                  cardRotate: "sm:rotate-1",
                  image: "/issue-4.jpg",
                  chips: [
                    { text: "ДУЭТ ГОДА", color: "bg-kiosk-cyan text-black" },
                    { text: "МЕМЫ НА РАЗВОРОТЕ", color: "bg-[#2a1245] text-white" },
                    { text: "ЧТО БУДЕТ ДАЛЬШЕ", color: "bg-kiosk-yellow text-black" },
                  ],
                  description: (
                    <>
                      <strong className="text-kiosk-pink">Выпуск на двоих.</strong> Один номер, две обложки: переворачиваешь — другой герой.
                    </>
                  ),
                },
              ].map((issue, i) => (
                <div key={i} className={`flex flex-col min-w-0 ${issue.cardRotate} transition-transform hover:rotate-0`}>
                  <div className="bg-white border-2 border-black shadow-[5px_5px_0px_#ff007f] relative">

                    {/* Шапка журнала */}
                    <div className={`${issue.color} border-b-2 border-black px-3 py-1.5 flex items-center justify-between`}>
                      <span className="font-montserrat italic font-black text-lg">КИОСК</span>
                      <span className="text-[10px] font-bold uppercase tracking-widest">{issue.month}</span>
                    </div>

                    {/* Звёздочка с номером */}
                    <div className={`starburst-sm absolute -top-4 -right-3 ${issue.star} z-10`}>
                      {issue.num}
                    </div>

                    {/* Фото журнала — во всю ширину карточки */}
                    <div className="aspect-[3/5] overflow-hidden group">
                      <img
                        src={issue.image}
                        alt={`Выпуск ${issue.num} — ${issue.month}`}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>

                    {/* Чипы с содержимым */}
                    <div className="px-2 pt-2 space-y-1.5">
                      {issue.chips.map((chip, j) => (
                        <div key={j} className={`${chip.color} border-2 border-black px-2 py-1 text-[11px] font-montserrat font-black uppercase leading-tight text-center`}>
                          {chip.text}
                        </div>
                      ))}
                    </div>

                    {/* Описание */}
                    <p className="px-3 py-3 text-[13px] font-medium text-black leading-snug">
                      {issue.description}
                    </p>

                  </div>
                </div>
              ))}

            </div>
          </section>

          <Garland variant="sparkles" />

          {/* 7. АНКЕТА */}
          <section id="form" className="relative pt-6 md:pt-10 grad-quiz dots">

            <div className="w-full max-w-4xl mx-auto text-center mb-8 md:mb-10">

              <h2 data-text="Анкета будущего номера" className="text-3xl sm:text-4xl md:text-5xl font-unbounded italic font-black text-outline-pink uppercase mb-4">
                Анкета будущего номера
              </h2>

              <p className="text-white/70 text-lg sm:text-xl font-open-sans italic font-normal subtitle-shadow">
                Пять коротких шагов — и у редакции появляется весь материал
              </p>

            </div>

            <MagazineForm
              initialParams={DEFAULT_PARAMS}
              onGenerate={handleGenerate}
              loading={navigating}
            />

          </section>

        </div>
      </div>

      {/* РАЗДЕЛИТЕЛЬ ИЗ ЛАМПОЧЕК */}
      <div className="dots-divider" aria-hidden="true" />

      {/* 8. ФУТЕР */}
      <footer className="border-t-2 border-white/10 grad-foot py-12 md:py-16 px-5 sm:px-6">

        <div className="max-w-[1400px] mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 md:gap-12">

          <div>

            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-pink-500 bg-white flex items-center justify-center mb-6 shadow-[0_0_20px_#ff007f] overflow-hidden">
              <img
                src="/kiosk-logo.png"
                alt="Kiosk Logo"
                className="w-full h-full object-cover scale-[1.62]"
              />
            </div>

            <h3 data-text="КИОСК" className="text-5xl font-unbounded italic font-black text-outline-pink mb-2 uppercase">
              КИОСК
            </h3>

            <p className="font-neucha text-kiosk-yellow text-xl">
              Печатаем чувства. Поштучно, на бумаге, с наклейками.
            </p>

          </div>

          <div>

            <h4 className="font-montserrat italic font-black text-lg text-white mb-6 uppercase">
              В номере
            </h4>

            <ul className="space-y-4 font-montserrat italic font-black text-base text-kiosk-pink">
              <li>
                <a href="#about" className="uppercase hover:underline">О бренде</a>
                <span className="block text-xs text-kiosk-cyan not-italic font-medium mt-0.5">зачем мы всё это</span>
              </li>
              <li>
                <a href="#inside" className="uppercase hover:underline">Что внутри</a>
                <span className="block text-xs text-kiosk-cyan not-italic font-medium mt-0.5">обложка · комикс · тест</span>
              </li>
              <li>
                <a href="#how" className="uppercase hover:underline">Как заказать</a>
                <span className="block text-xs text-kiosk-cyan not-italic font-medium mt-0.5">4 простых шага</span>
              </li>
              <li>
                <a href="#issues" className="uppercase hover:underline">Выпуски</a>
                <span className="block text-xs text-kiosk-cyan not-italic font-medium mt-0.5">примеры номеров</span>
              </li>
              <li>
                <a href="#form" className="uppercase hover:underline">Анкета</a>
                <span className="block text-xs text-kiosk-cyan not-italic font-medium mt-0.5">расскажи о герое</span>
              </li>
            </ul>

          </div>

          <div>

            <h4 className="font-montserrat italic font-black text-lg text-white mb-6 uppercase">
              Связь
            </h4>

            <ul className="space-y-4 font-montserrat italic font-black text-base text-kiosk-pink">
              <li>
                <a href="mailto:privet@kiosk-mag.nu" className="uppercase hover:underline">Почта</a>
                <span className="block text-white/80 font-medium mt-0.5">privet@kiosk-mag.nu</span>
              </li>
              <li>
                <a href="https://t.me/kiosk_mag" target="_blank" rel="noopener noreferrer" className="uppercase hover:underline">Телеграм</a>
                <span className="block text-white/80 font-medium mt-0.5">@kiosk_mag</span>
              </li>
              <li>
                <a href="#" className="uppercase hover:underline">Инстаграм</a>
                <span className="block text-white/80 font-medium mt-0.5">там же лежат наши макеты</span>
              </li>
              <li>
                <span className="uppercase">Киоск</span>
                <span className="block text-white/80 font-medium mt-0.5">Москва, у любимого метро, с 2026 года</span>
              </li>
            </ul>

          </div>

        </div>
      </footer>

    </main>
  );
}
