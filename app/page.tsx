"use client";

import { useEffect, useState } from "react";
import Nostalgia from "@/components/Nostalgia";
import MagazineForm from "@/components/MagazineForm";
import { DEFAULT_PARAMS, STORAGE_KEY } from "@/types/magazine";
import type { MagazineParams } from "@/types/magazine";

const MENU_ITEMS = [
  {
    id: "hero",
    title: "Главная",
    sub: "Что такое «КИОСК»",
  },
  {
    id: "about",
    title: "О нас",
    sub: "Это не просто журнал",
  },
  {
    id: "issues",
    title: "Форматы",
    sub: "Classic · Birthday · Love",
  },
  {
    id: "inside",
    title: "Что внутри?",
    sub: "Обложка · Комикс · Тест",
  },
  {
    id: "price",
    title: "Цена",
    sub: "От чего зависит",
  },
  {
    id: "how",
    title: "Как заказать?",
    sub: "5 шагов",
  },
  {
    id: "form",
    title: "Анкета",
    sub: "11 страниц о герое",
  },
 ];

export default function Home() {
  const [navigating, setNavigating] = useState(false);
  const [isOrdered, setIsOrdered] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  
  const [showHeader, setShowHeader] = useState(false);

  // Запускаем анимацию только при появлении элемента на экране.
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const nodes = document.querySelectorAll<HTMLElement>(
      '#about > div, .design-section > h2, .section-sub, .formats-grid > article, .paper-grid > article, .steps-grid > article, .gift-box, .price-dialog > .dialog-message'
    );
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) {
          target.classList.add('kiosk-reveal');
          observer.unobserve(target);
        }
      });
    }, { threshold: 0.12 });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  // Шапка появляется после прокрутки первых 140px
  useEffect(() => {
    const onScroll = () => setShowHeader(window.scrollY > 140);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);



  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    MENU_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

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

      if (!res.ok) {
        const result = await res.json().catch(() => null);
        throw new Error(result?.error || `Ошибка отправки (${res.status})`);
      }

      try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(params)); } catch {}
      setIsOrdered(true);
    } catch (error) {
      console.error("Ошибка заказа:", error);
      alert(error instanceof Error ? error.message : "Не удалось отправить заказ. Попробуйте еще раз.");
    } finally {
      setNavigating(false);
    }
  };

  return (
    <main className="kiosk-site min-h-screen w-full overflow-x-hidden text-white">
<Nostalgia/>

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
      <div className="kiosk-shell w-full pt-0 pb-12 md:pb-20 flex justify-center">

        {/* ОСНОВНОЙ КОНТЕНТ — единая ширина всех разделов */}
        <div className="kiosk-content w-full min-w-0 mx-auto">

          {/* 1. HERO */}
          <section
            id="hero"
            className="relative px-6 sm:px-10 lg:px-24 xl:px-28 2xl:px-10 pt-4 md:pt-10 flex flex-col md:flex-row items-center justify-center gap-8"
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
              {MENU_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`flex flex-col transition-colors ${
                    activeSection === item.id
                      ? "text-kiosk-yellow"
                      : "text-white hover:text-kiosk-yellow"
                  }`}
                >
                  <span className="hero-menu-title">{item.title}</span>
                  <span className="hero-menu-sub text-xs xl:text-sm text-white/50 tracking-normal not-italic font-medium mt-1.5">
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
                      filter: "none",
                    }}
                  >
                    КИОСК
                  </text>
                </svg>
              </h1>

              <p className="text-xl sm:text-2xl md:text-3xl text-kiosk-yellow font-montserrat italic font-extrabold mb-6 md:mb-8">
                журнал, которого не было ни в одном киоске
              </p>

              <p className="hero-intro-copy">
                Помнишь запах нового журнала из киоска? Игрушка, которая шла в комплекте. Тест «На сколько хорошо ты знаешь…?», анкета «Кто ты из…?» на последней странице. Все эти журналы были про кого-то: про звёзд, про героев сериалов, про мультфильмы.{' '}
                <strong>Мы сделали лучше. Главный герой — реальный человек.</strong>{' '}
                Ты, твой близкий или твой знакомый.
              </p>
              <div className="hero-intro-actions">
                <a href="#form" className="design-button hero-intro-cta">БЕГИ ЗАПОЛНЯТЬ АНКЕТУ</a>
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

          {/* 2. О НАС — разворот журнала как в референсе */}
          <section id="about" className="about-editorial">
            <div className="about-book">
              <div className="about-tape" aria-hidden="true" />
              <div className="about-page about-left">
                <h2>Мы вернули те<br className="about-break" /> самые журналы</h2>
                <div className="about-copy">
                  <p>В детстве всё важное было на бумаге: обложка с обладателем премии, вкладыш с наклейками, страница с тестом, который решал, кем тебе быть в этом месяце. <mark>Выбирать журнал у киоска было целым событием</mark> — ты держал его в руках, листал прямо у стенки и уносил домой.</p>
                  <p>Мы сделали «Киоск» из тоски по этим ощущениям. Только теперь на обложке — не дальняя звезда, а твой одногруппник, твоя сестра или человек, с которым у вас своя история.</p>
                </div>
                <p className="about-note">бумага, клей, ножницы и очень много любви</p>
                <img className="about-silhouette" src="/silhouette.png" alt="Девушка с плеером" />
              </div>
              <div className="about-page about-right">
                <figure className="about-cover">
                  <img src="/magazine-cover.jpg" alt="Обложка журнала" />
                  <figcaption>первый тираж</figcaption>
                </figure>
                <blockquote className="about-quote">«Каждый номер печатается в одном экземпляре — второго такого не будет»</blockquote>
              </div>
            </div>
            <div className="about-banner">Не лента, не сторис, не скриншот — а журнал, который можно поставить на полку</div>
          </section>

          {/* 3. ЧТО ВНУТРИ ЖУРНАЛА */}
          <section id="issues" className="design-section formats-section">
            <h2>Форматы выпуска</h2>
            <p className="section-sub">Три обложки — три повода. Нажми на формат, чтобы увидеть<br className="hidden md:block"/> его в разделе «Наши выпуски»</p>
            <div className="formats-grid">
              {[
                ["Classic", "Журнал для любого повода:", "выпускной, 8 марта, 23 февраля, просто порадовать. В главной роли — человек и его увлечения.", "/format-classic.jpg", "ПОВОД ЕСТЬ ВСЕГДА"],
                ["Happy birthday", "Праздничная версия с поздравлением:", "страница с тёплыми пожеланиями от близких, много совместных фотографий.", "/format-birthday.jpg", "ДЕНЬ РОЖДЕНИЯ"],
                ["To my love", "Для второй половинки:", "отдельная страница с романтичной запиской, гороскоп совместимости и много совместных фото.", "/format-love.jpg", "ДЛЯ СВОЕЙ ПОЛОВИНКИ"],
              ].map(([title, lead, desc, img, badge]) => (
                <article key={title}>
                  <a className="format-cover" href="#form" onClick={e=>{e.preventDefault();window.dispatchEvent(new CustomEvent("kiosk-preview",{detail:{title,src:img}}))}} aria-label={title}><img src={img} alt={title}/><span className="format-cover-badge">{badge}</span></a>
                  <h4>{title}</h4>
                  <p><strong>{lead}</strong> {desc}</p>
                  <a className="format-link" href="#form" onClick={e=>{e.preventDefault();window.dispatchEvent(new CustomEvent("kiosk-preview",{detail:{title,src:img}}))}}>Смотреть обложки →</a>
                </article>
              ))}
            </div>
          </section>

<section id="inside" className="design-section"><span className="nostalgia-sticker" aria-hidden="true">WOW!</span><h2>Что внутри номера</h2><p className="section-sub">Целый персональный подарок, в котором каждая деталь — про твоего человека</p><h3>Персональный журнал</h3><div className="paper-grid">{[["Обложка","Твой человек — на обложке настоящего журнала"],["Маленький мир героя","Места, еда, хобби и любимые вещи"],["Игры и тесты","Тесты с баллами и стрелочками"],["Мир ассоциаций","Музыка, кино, стиль и личные вещи"],["Комикс по вашей истории","Ваша история в формате зарисовок"],["Игры","Раскраски, кроссворды и лабиринты"],["Интервью","Шесть вопросов герою"],["Пожелания","Тёплые слова и памятные фотографии"]].map(([title,desc],i)=><article key={title}><b className="number">{String(i+1).padStart(2,"0")}</b><h4>{title}</h4><p>{desc}</p></article>)}</div><div className="gift-box"><h3>Подарочный комплект</h3><p>Вместе с журналом ты получишь целый набор приятностей!</p><strong>ПОСТЕР + НАКЛЕЙКИ + ПОДАРОЧНАЯ УПАКОВКА + СЕКРЕТНАЯ ИГРУШКА (+300 ₽)</strong></div></section>

<section id="price" className="price-section">
  <div className="price-decor" aria-hidden="true">
    <img className="price-decor-disc" src="/price-disc.png" alt="" />
    <img className="price-decor-guitar" src="/price-guitar.png" alt="" />
  </div>
  <h2 className="price-heading">
    ЦЕНА — ОТ ЧЕГО ЗАВИСИТ
  </h2>

  <p className="price-subtitle">
    Без секретов. Ну, почти!
  </p>

  <div className="price-dialog">

    <div className="dialog-message customer">
      Привет! Сколько стоит свой журнал?
    </div>

    <div className="dialog-message kiosk">
      <h3>ЖУРНАЛ <span>3 000 ₽</span></h3>
      <p>
        Твой персональный номер: обложка, комикс,
        тесты, игры и пожелания.
        Печать уже включена!
      </p>
    </div>

    <div className="dialog-message customer">
      А доставка? 📦
    </div>

    <div className="dialog-message kiosk">
      <h3>ДОСТАВКА <span>500–1 000 ₽</span></h3>
      <p>
        Отправляем СДЭКом и Ozon по всей России —
        до двери или пункта выдачи.
      </p>
    </div>

    <div className="dialog-message customer">
      А можно добавить что-нибудь особенное?
    </div>

    <div className="dialog-message kiosk secret">
      <h3>
        СЕКРЕТНЫЙ ПОДАРОК <span>+300 ₽</span>
      </h3>
      <p>
        Игрушка или предмет из нашего детства
        в тему выпуска. Что именно — сюрприз!
      </p>
    </div>

  </div>
</section>

<section id="how" className="design-section">
  <h2>Как заказать свой номер</h2>
  <p className="section-sub">Пять шагов — и твой человек попадает на обложку</p>
  <div className="steps-grid">
    {[
      {title: "Выбери повод", time: "1 мин", body: <div className="step-formats">{[["Classic", "журнал для любого повода"], ["Happy birthday", "праздничная версия с поздравлением"], ["To my love", "для второй половинки"]].map(([name, description]) => <div key={name}><strong>{name}</strong><small>{description}</small></div>)}</div>},
      {title: "Заполни анкету", time: "10 мин", body: <p>Всего <em>11 страниц анкеты</em>, на вопросы которых тебе предстоит ответить. А также загрузить фотографии.</p>},
      {title: "Создание номера", time: "5 дней", body: <p>Пишем тексты, создаём комикс и тесты, собираем обложку. А также <em>запускаем в печать.</em></p>},
      {title: "Доставка", time: "Оплачивается отдельно", body: <p>Доставим <em>СДЭКом или Ozon</em> в кратчайшие сроки — до двери или до пункта выдачи.</p>},
      {title: "Забирай и дари", time: "Самое приятное", body: <p>Вручи номер, сними реакцию и поставь журнал <em>на самую верхнюю полку</em> — как тогда, в детстве.</p>}
    ].map(({title, time, body}, i) => <article key={title}>
      <b className="number">{i+1}</b>
      {i < 4 && <svg className="step-arrow" viewBox="0 0 56 40" fill="none" aria-hidden="true"><path d="M3 32 C7 1 36 0 48 30 M34 20 L48 32 L53 15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      <h4>{title}</h4>{body}<span className="step-time">{time}</span>
    </article>)}
  </div>
  <div className="steps-cta"><p>не нужно ничего уметь — просто ответь на вопросы анкеты</p><a className="design-button" href="#form">Начать анкету</a></div>
</section>

          {/* 7. АНКЕТА */}
          <section id="form" className="pt-6 md:pt-10">

            <div className="w-full max-w-4xl mx-auto text-center mb-8 md:mb-10">

              <h2 data-text="Анкета будущего номера" className="text-3xl sm:text-4xl md:text-5xl font-unbounded italic font-black text-outline-pink uppercase mb-4">
                Анкета будущего номера
              </h2>

              <p className="text-white/70 text-lg sm:text-xl font-open-sans italic font-normal subtitle-shadow">
                Одиннадцать страниц анкеты — и у редакции появляется весь материал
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

      {/* 8. ФУТЕР */}
      <footer className="border-t-2 border-white/10 py-12 md:py-16 px-5 sm:px-6">

        <div className="kiosk-footer-content mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 md:gap-12">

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
                <span className="block text-xs text-kiosk-cyan not-italic font-medium mt-0.5">5 простых шагов</span>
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
        <p className="nostalgia-footer">✦ Сделано с любовью к нулевым ✦</p>
      </footer>

    </main>
  );
}
