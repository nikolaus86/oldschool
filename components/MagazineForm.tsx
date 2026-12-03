"use client";

import { useState } from "react";
import type { MagazineParams } from "@/types/magazine";

interface Props {
  initialParams: MagazineParams;
  onGenerate: (params: MagazineParams) => void;
  loading: boolean;
}

const TOTAL_STEPS = 11;

const STEP_NAMES = ["ФОРМАТ","ОБЛОЖКА","ВСЕЛЕННАЯ","ЛИЧНОСТЬ","ПОРТРЕТ","ТЕСТЫ","ОБРАЗЫ","КОМИКС","ИГРЫ","ИНТЕРВЬЮ","ПОЖЕЛАНИЯ"];

const REMAINING = ["ОСТАЛОСЬ 4 ШАГА", "ОСТАЛОСЬ 3 ШАГА", "ОСТАЛОСЬ 2 ШАГА", "ОСТАЛСЯ 1 ШАГ"];

const CARTOON_UNIVERSES = [
  "Смешарики", "Винкс", "Барби", "Монстр Хай", "Принцессы Дисней",
  "Чародейки", "Hello Kitty", "My little pony", "Bratz", "Скубиду",
  "Тачки", "Черепашки ниндзя", "Феи (динь-динь)", "Трансформеры", "Hot Wheels",
  "Звездные войны", "Корпорация монстров", "Ким 5+", "Кик Бутовски",
];

const SERIES_UNIVERSES = [
  "H2O", "Гарри Поттер", "Волшебники из Беверли-Хилс", "Ханна Монтана",
  "Как стать принцессой за 10 дней", "Ранетки", "Дрянные девчонки", "Отличница лёгкого поведения",
];

const RELATIONS = ["Подруга", "Друг", "Мама", "Папа", "Сестра", "Брат", "Любимый человек", "Коллега", "Одногруппник", "Другое"];

const GAMES = ["Раскраска", "Рисунок по точкам", "Кроссворд", "Филворд", "Найди отличия", "Лабиринт"];

const MAX_UNIVERSES = 3;
const MAX_PHOTOS = 4;

// Сжимаем фото перед отправкой: данные уходят в Supabase как base64
async function fileToCompressedDataUrl(
  file: File,
  maxSize = 1280,
  quality = 0.75
): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const img = document.createElement("img");
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = dataUrl;
  });

  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

export default function MagazineForm({ initialParams, onGenerate, loading }: Props) {
  const [step, setStep] = useState(1);
  const [chosen, setChosen] = useState<Partial<Record<keyof MagazineParams, string>>>({});
  const choose = (key: keyof MagazineParams, value: string) => { setChosen(prev => ({ ...prev, [key]: value })); update(key, value); };
  const [params, setParams] = useState<MagazineParams & { clothingStyle?: string }>({
    ...initialParams,
    universes: [...new Set(initialParams.universes || [])].slice(0, MAX_UNIVERSES),
    games: initialParams.games || [],
    extraPhotos: initialParams.extraPhotos || [],
    portraitPhotos: initialParams.portraitPhotos || [],
    memoryPhotos: initialParams.memoryPhotos || [],
  });

  const update = (key: keyof MagazineParams, value: any) =>
    setParams(prev => ({ ...prev, [key]: value }));

  const toggleArrayItem = (key: "universes" | "games", item: string) => {
    setParams(prev => {
      const arr = prev[key] || [];
      if (arr.includes(item)) return { ...prev, [key]: arr.filter(i => i !== item) };
      if (key === "universes" && arr.length >= MAX_UNIVERSES) return prev;
      return { ...prev, [key]: [...arr, item] };
    });
  };

  const addPhotos = async (
    key: "heroPhoto" | "extraPhotos" | "portraitPhotos" | "memoryPhotos" | "associationPhotos" | "stylePhotos" | "storyPhotos",
    files: FileList | null
  ) => {
    if (!files || !files.length) return;

    // heroPhoto — строка, остальные — массивы
    if (key === "heroPhoto") {
      const compressed = await fileToCompressedDataUrl(files[0], 1600, 0.85);
      update("heroPhoto", compressed);
      return;
    }

    const compressed: string[] = [];
    for (const file of Array.from(files).slice(0, MAX_PHOTOS)) {
      compressed.push(await fileToCompressedDataUrl(file));
    }

    setParams(prev => {
      const arr = (prev[key] as string[]) || [];
      const free = Math.max(0, MAX_PHOTOS - arr.length);
      return { ...prev, [key]: [...arr, ...compressed.slice(0, free)] };
    });
  };

  const removePhoto = (key: "extraPhotos" | "portraitPhotos" | "memoryPhotos" | "associationPhotos" | "stylePhotos" | "storyPhotos", index: number) => {
    setParams(prev => {
      const arr = (prev[key] as string[]) || [];
      return { ...prev, [key]: arr.filter((_, i) => i !== index) };
    });
  };

  const requiredChoice = ({5:"portraitType",6:"testType",7:"imageType"} as Record<number, keyof MagazineParams>)[step];
  const nextStep = () => { if (!requiredChoice || chosen[requiredChoice]) setStep(s => Math.min(s + 1, TOTAL_STEPS)); };
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < TOTAL_STEPS) {
      nextStep();
      return;
    }
    const universesStr = (params.universes || []).join(" and ") || "Y2K";
    const aiPrompt = `Character named ${params.heroName || "Hero"}, ${params.uniqueness || "cool"}, associated with ${universesStr}. style of ${params.favoriteCharacter || "fashion"}. aesthetic: ${params.favoriteColor || "pink"}.`;
    onGenerate({ ...params, imagePrompt: aiPrompt });
  };

  const titles = ["Формат — выбери подарок","Обложка — знакомство с героем","В какой вселенной окажется герой?","Личность","Портрет или тёплое послание","Любимое занятие детства — тесты!","Человек в образах","Комикс по вашей истории","Игромания — Play your game","Time to shine — время интервью","Wishes — оставим слова на память"];
  const hints: Partial<Record<keyof MagazineParams, string>> = {
    heroName: "Например, Саша", association: "Рыжий мультяшный герой, кот в очках, звезда обложки 2005 года…", pseudonym: "Например, Тайный поклонник журналов", city: "Например, Санкт-Петербург", favoriteCharacter: "Например, Муза из Winx", favoriteColor: "Например, розовый", pet: "Например, кот Барсик", uniqueness: "Например, умеет поднять настроение даже в дождливый день…", qualities: "Добрый, весёлый, творческий…", favoriteFood: "Паста по-домашнему, латте овсяный…", favoritePlace: "Кухня в три часа ночи, набережная, свой двор…", favoriteSeason: "Лето, потому что вода и свободные вечера…", favoriteHobby: "Рисовать в скетчбуке, кататься на самокате…", personalLetter: "За что ты ценишь человека, что чувствуешь к нему и что хотел бы сказать от всего сердца…", testTopic: "Например, какой ты персонаж мультфильма?", playlist: "Название песни — исполнитель…", cinema: "Названия любимых фильмов…", styleNote: "Оверсайз-худи, серёжки-кольца, зелёный цвет", attributes: "Например, наушники, блокнот, любимая кружка…", story: "Однажды мы… Расскажи, где это было и чем всё закончилось.", gameDetails: "Наши любимые шутки, слова и забавные случаи…", interviewQuestions: "1. О чём ты мечтаешь?\n2. Какой день ты запомнишь навсегда?…", wishes: "Желаю тебе…", contactName: "Например, Маша", contactEmail: "name@example.com"
  };
  const field = (key: keyof MagazineParams, label: string, area = false, type = "text") => <label className="question-field"><span>{label}</span>{area ? <textarea rows={5} placeholder={hints[key]} value={String(params[key] || "")} onChange={e=>update(key,e.target.value)}/> : <input type={type} placeholder={hints[key]} value={String(params[key] || "")} onChange={e=>update(key,e.target.value)}/>}</label>;
  const upload = (key: Parameters<typeof addPhotos>[0], multiple = true) => <label className="question-upload"><span className="question-upload-icon" aria-hidden="true">＋</span><span><strong>Прикрепить {multiple ? "фотографии" : "фото"}</strong><small>Нажми, чтобы выбрать {multiple ? "до 4 фото" : "фотографию"} · JPG, PNG</small></span><input type="file" accept="image/*" multiple={multiple} onChange={async e=>{const files=e.currentTarget.files; try {await addPhotos(key,files);} catch {alert("Не удалось открыть фото. Попробуй другой файл.");} }}/></label>;
  const choices = (key: keyof MagazineParams, options: string[][]) => <div className="question-choices">{options.map(([value,label,desc])=><button type="button" key={value} aria-pressed={(["portraitType","testType","imageType","gamePersonal"].includes(key) ? chosen[key] : params[key])===value} onClick={()=>choose(key,value)}>{label}{desc&&<small>{desc}</small>}</button>)}</div>;
  const photos = (key: "extraPhotos"|"portraitPhotos"|"memoryPhotos"|"associationPhotos"|"stylePhotos"|"storyPhotos", label: string) => <div><div className="question-field">{label}</div>{upload(key)}<div className="question-photos">{(params[key]||[]).map((src,i)=><div key={i}><img src={src} alt="Фото"/><button type="button" onClick={()=>removePhoto(key,i)}>×</button></div>)}</div></div>;
  const note = (text:string, color="cyan") => <p className={`question-note ${color}`}>{text}</p>;
  return <div className={`question-paper${step===7 ? " question-paper-images" : ""}`}><div className="question-progress"><div style={{width:`${step/11*100}%`}}/></div><p className="question-page">СТРАНИЦА <em className="question-accent">{step}</em> ИЗ 11 — {STEP_NAMES[step-1]}</p><form onSubmit={handleSubmit}><h2 key={step} className="nostalgia-step-title">{titles[step-1]}</h2>
  {step===1&&<><p>Формат определяет рубрики и настроение номера.</p><h4>Выбери формат подарка</h4>{choices("format",[["Classic","Classic","Журнал для любого повода"],["Happy birthday","Happy birthday","Праздничная версия с поздравлениями"],["To my love","To my love","Для второй половинки"]])}</>}
  {step===2&&<><div className="question-grid">{field("heroName","Кто станет героем журнала? Имя")}{field("heroBirthdate","Дата рождения",false,"date")}</div><h4>Как выглядит главный герой?</h4><p>Загрузи фотографию человека <em className="question-accent">в хорошем качестве</em>, которая могла бы стать обложкой!</p>{upload("heroPhoto",false)}{params.heroPhoto&&<img className="hero-preview" src={params.heroPhoto} alt="Фото героя"/>}{field("association","С какими образами и персонажами у тебя ассоциируется этот человек?",true)}{photos("associationPhotos" ,"Прикрепи фото образов (по желанию)")}{note("Можно выбрать эстетику, мультяшных героев, животных, предметы или любые другие образы.")}</>}
  {step===3&&<>
    <p>Выбери до <strong className="universe-accent">3 любимых вселенных</strong>, которые лучше всего передают характер получателя подарка.</p>
    {[["Мультвселенные", CARTOON_UNIVERSES], ["Сериалы", SERIES_UNIVERSES]].map(([heading, items]) => <div className="universe-group" key={heading as string}>
      <h4>{heading as string}</h4>
      <div className="question-choices">{(items as string[]).map(u => <button type="button" key={u} aria-pressed={params.universes.includes(u)} disabled={!params.universes.includes(u) && params.universes.length >= MAX_UNIVERSES} onClick={()=>toggleArrayItem("universes",u)}>{u}</button>)}</div>
    </div>)}
    <div role="status" aria-live="polite">{note(`Выбрано ${params.universes.length} из ${MAX_UNIVERSES}${params.universes.length === MAX_UNIVERSES ? " — больше нельзя, но можно изменить выбор" : ""}`)}</div>
    <h4>Кто является посланником подарка?</h4>{choices("giverType",[["self","Подарок от себя"],["friends","Подарок от компании / друзей"]])}{field("pseudonym","Псевдоним")}
  </>}
  {step===4&&<><div className="question-grid">{field("city","В каком городе живёт человек?")}{field("favoriteCharacter","Кто его любимый персонаж или герой?")}{field("favoriteColor","Какой его любимый цвет?")}{field("pet","Есть ли любимое животное или питомец?")}</div>{field("uniqueness","Что в нём есть такого, чего нет в других?",true)}{field("qualities","Какие 3–5 качеств лучше всего его описывают?")}{photos("extraPhotos","Прикрепи любимые фотографии")}{note("Вспомни привычки, забавные особенности, любимые фразы.","yellow")}</>}
  {step===5&&<><p>Выбирай один из вариантов наполнения.</p><h4>Что выбираем?</h4>{choices("portraitType",[["world","3.1 Маленький мир героя","Фото, еда, места, хобби"],["letter","3.2 Письмо от тебя","Личные слова от всего сердца"]])}{chosen.portraitType&&<div className="question-choice-panel" key={chosen.portraitType}>{chosen.portraitType==="world"?<div className="question-grid">{field("favoriteFood","Любимая еда и/или напиток")}{field("favoritePlace","Любимое место: страна, город или локация")}{field("favoriteSeason","Любимое время года")}{field("favoriteHobby","Любимое хобби или занятие")}</div>:field("personalLetter","Напиши те слова, которые ты давно хотел сказать этому человеку",true)}{photos("portraitPhotos","Прикрепляй больше фото!")}{chosen.portraitType==="world"?note("Расскажи о маленьких радостях и вещах, без которых сложно представить жизнь этого человека."):note("Здесь лучше написать не пожелания, а личные слова в формате письма — за что ценишь человека и что хочется сказать от всего сердца.","pink")}</div>}</>}
  {step===6&&<><p>Выбирай один из вариантов наполнения.</p><h4>Что выбираем?</h4>{choices("testType",[["points","4.1 Тест с баллами"],["arrows","4.2 Тест «стрелочки»"]])}{chosen.testType&&<div className="question-choice-panel" key={chosen.testType}>{field("testTopic","Тема теста (или мы придумаем сами)")}{note("Тему теста можешь придумать сам — или мы составим его, опираясь на всё, что ты рассказал о человеке.","yellow")}</div>}</>}
  {step===7&&<><p>Через что ты хотел бы раскрыть индивидуальность героя журнала? <em className="question-accent">Выбирай один из вариантов наполнения.</em></p><h4>Раздел «Мир ассоциаций»</h4>{choices("imageType",[["playlist","5.1 Плейлист","Саундтрек жизни"],["cinema","5.2 Кино","Фильмы о нём"],["style","5.3 Стиль и образ","Гардероб и детали"],["attributes","5.4 Личные атрибуты","Вещи, которые всегда с ним"]])}{chosen.imageType&&<div className="question-choice-panel" key={chosen.imageType}>{chosen.imageType==="playlist"?field("playlist","Какие песни могли бы стать саундтреком жизни этого человека?",true):chosen.imageType==="cinema"?field("cinema","Какие фильмы лучше всего передают характер и вкусы человека?",true):chosen.imageType==="style"?<>{photos("stylePhotos","Загрузи фотографию образа самого человека")}<div className="question-grid style-fields"><label className="question-field"><span>К какому стилю одежды он/она ближе?</span><select value={params.clothingStyle || ""} onChange={e=>setParams(prev=>({...prev,clothingStyle:e.target.value}))}><option value="">Выбери</option>{["Повседневный (casual)","Спортивный","Классический","Streetwear","Y2K","Романтический","Гранж","Минимализм","Эклектика","Другой / смешанный"].map(style=><option key={style} value={style}>{style}</option>)}</select></label>{field("styleNote","Какие вещи, цвета и детали чаще всего в гардеробе?")}</div></>:field("attributes","Какие вещи невозможно отделить от этого человека?",true)}</div>}</>}
  {step===8&&<>{field("story","Какую историю из вашей совместной жизни запечатлеть?",true)}{photos("storyPhotos" ,"Прикрепи фото героев")}{note("Не забудь, кто участвовал, где и когда всё произошло, чем закончилась история?","yellow")}{note("Просто расскажи историю своими словами!")}</>}
  {step===9&&<><p>Выбери 3–4 варианта наполнения.</p><div className="question-choices">{GAMES.map(g=><button key={g} type="button" aria-pressed={params.games.includes(g)} onClick={()=>{if(params.games.includes(g)||params.games.length<4)toggleArrayItem("games",g)}}>{g}</button>)}</div><h4>Связать игры с вашими шутками?</h4>{choices("gamePersonal",[["yes","Да, хочу добавить личные детали"],["no","Нет, пусть игры будут универсальными"]])}{chosen.gamePersonal==="yes"&&<div className="question-choice-panel">{field("gameDetails","Личные детали",true)}</div>}</>}
  {step===10&&<>{field("interviewQuestions","Твои 6 вопросов герою",true)}{note("Вопросы могут быть смешными, серьёзными, философскими, неожиданными или личными.")}</>}
  {step===11&&<>{field("wishes","Твои пожелания и послания",true)}{photos("memoryPhotos","Больше фото! Прикрепи фотографии памятных моментов")}{note("Пусть у получателя останется память о близких и дорогих друзьях.","yellow")}<h4>Куда написать редакции</h4><div className="question-grid">{field("contactName","Твоё имя")}{field("contactEmail","Email для связи",false,"email")}</div>{note("После отправки редакция свяжется с тобой и покажет макет обложки до печати.")}</>}
  <div className="question-nav">{step>1?<button type="button" onClick={prevStep}>← Назад</button>:<span/>}<small>{step===11?"Последняя страница":`Осталось ${11-step} страниц`}</small><button type="submit" disabled={loading || Boolean(requiredChoice && !chosen[requiredChoice])}>{loading?"Отправка…":step===11?"Отправить анкету":"Дальше →"}</button></div></form></div>;
}
