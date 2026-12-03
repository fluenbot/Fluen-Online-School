import React, { useState, useEffect } from 'react';
import { X, Check, ArrowRight, ArrowLeft, Send, MessageCircle, Instagram, Copy } from 'lucide-react';
import {
  Language,
  SchoolConfig,
  ForWhom,
  Format,
  EnglishLevel,
  Goal,
  ContactChannel,
} from '../types';
import { translations } from '../i18n/translations';
import { saveNewLead } from '../utils/leadsStorage';

interface LeadFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: SchoolConfig;
  lang: Language;
  initialForWhom?: ForWhom;
  initialFormat?: Format;
  initialLevel?: EnglishLevel;
  onSuccessSubmitted?: () => void;
}

export const LeadFormModal: React.FC<LeadFormModalProps> = ({
  isOpen,
  onClose,
  config,
  lang,
  initialForWhom = 'myself',
  initialFormat = 'undecided',
  initialLevel = 'unknown',
  onSuccessSubmitted,
}) => {
  const t = translations[lang].form;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [forWhom, setForWhom] = useState<ForWhom>(initialForWhom);
  const [format, setFormat] = useState<Format>(initialFormat);
  const [level, setLevel] = useState<EnglishLevel>(initialLevel);
  const [goal, setGoal] = useState<Goal>('speaking');
  const [name, setName] = useState('');
  const [channel, setChannel] = useState<ContactChannel | ''>('');
  const [contact, setContact] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [showFallbackForm, setShowFallbackForm] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (initialForWhom) setForWhom(initialForWhom);
      if (initialFormat) setFormat(initialFormat);
      if (initialLevel) setLevel(initialLevel);
      setStep(1);
      setChannel('');
      setContact('');
      setName('');
      setShowFallbackForm(false);
      setCopiedNotice(false);
      setIsSuccess(false);
      setErrorMsg('');
    }
  }, [isOpen, initialForWhom, initialFormat, initialLevel]);

  if (!isOpen) return null;

  const getQuizMessageText = () => {
    const forWhomLabel =
      lang === 'ka'
        ? forWhom === 'child' ? 'ბავშვისთვის' : 'ჩემთვის'
        : lang === 'en'
        ? forWhom === 'child' ? 'For my child' : 'For myself'
        : forWhom === 'child' ? 'Для ребёнка' : 'Для себя';

    const formatLabel =
      lang === 'ka'
        ? format === 'group' ? 'მინი-ჯგუფი' : format === 'individual' ? 'ინდივიდუალური' : 'მიჭირს არჩევა'
        : lang === 'en'
        ? format === 'group' ? 'Mini-group' : format === 'individual' ? '1-on-1' : 'Advise me'
        : format === 'group' ? 'Мини-группа' : format === 'individual' ? 'Индивидуально' : 'Посоветуйте формат';

    const levelLabel =
      lang === 'ka'
        ? level === 'zero'
          ? 'ნულიდან'
          : level === 'beginner'
          ? 'საწყისი (A1-A2)'
          : level === 'intermediate'
          ? 'საშუალო (B1-B2)'
          : 'განსაზღვრა მჭირდება'
        : lang === 'en'
        ? level === 'zero'
          ? 'From scratch'
          : level === 'beginner'
          ? 'Elementary (A1-A2)'
          : level === 'intermediate'
          ? 'Intermediate (B1-B2)'
          : 'Need assessment'
        : level === 'zero'
        ? 'С нуля'
        : level === 'beginner'
        ? 'Начальный (A1-A2)'
        : level === 'intermediate'
        ? 'Средний (B1-B2)'
        : 'Нужно определить';

    const goalMap: Record<Goal, { ru: string; en: string; ka: string }> = {
      speaking: { ru: 'Разговорный английский', en: 'Speaking fluency', ka: 'სასაუბრო ინგლისური' },
      work: { ru: 'Для работы и карьеры', en: 'Career & work', ka: 'სამსახურისთვის' },
      travel: { ru: 'Путешествия и переезд', en: 'Travel & relocation', ka: 'მოგზაურობისთვის' },
      child: { ru: 'Занятия для ребёнка', en: 'English for child', ka: 'ბავშვისთვის' },
      study: { ru: 'Учёба и экзамены', en: 'Studies & exams', ka: 'სწავლისა და გამოცდებისთვის' },
      other: { ru: 'Другая цель', en: 'Other goal', ka: 'სხვა მიზანი' },
    };

    const goalLabel = goalMap[goal][lang];

    if (lang === 'ka') {
      return `გამარჯობა! მინდა ინგლისურის გაკვეთილების შერჩევა Fluen-ში 😊\n• ვისთვის: ${forWhomLabel}\n• ფორმატი: ${formatLabel}\n• დონე: ${levelLabel}\n• მიზანი: ${goalLabel}`;
    }
    if (lang === 'en') {
      return `Hi Fluen! I'd like to find an English course 😊\n• For: ${forWhomLabel}\n• Format: ${formatLabel}\n• Level: ${levelLabel}\n• Goal: ${goalLabel}`;
    }
    return `Здравствуйте! Хочу подобрать занятия в Fluen 😊\n• Для кого: ${forWhomLabel}\n• Формат: ${formatLabel}\n• Уровень: ${levelLabel}\n• Цель: ${goalLabel}`;
  };

  const getDirectTelegramLink = () => {
    return `${config.telegramUrl}?text=${encodeURIComponent(getQuizMessageText())}`;
  };

  const getDirectMessengerLink = () => {
    const base = config.messengerUrl || 'https://m.me/Fluen.Online.School';
    return `${base}?text=${encodeURIComponent(getQuizMessageText())}`;
  };

  const handleCopyAndOpenInstagram = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(getQuizMessageText()).catch(() => {});
      setCopiedNotice(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (honeypot) {
      setIsSuccess(true);
      return;
    }

    if (!name.trim()) {
      setErrorMsg(
        lang === 'ka'
          ? 'გთხოვთ მიუთითოთ თქვენი სახელი.'
          : lang === 'en'
          ? 'Please enter your name.'
          : 'Пожалуйста, укажите ваше имя.'
      );
      return;
    }

    if (!channel) {
      setErrorMsg(
        lang === 'ka'
          ? 'გთხოვთ აირჩიოთ სოციალური ქსელი კავშირისთვის.'
          : lang === 'en'
          ? 'Please select a social network to chat.'
          : 'Пожалуйста, выберите соцсеть для переписки.'
      );
      return;
    }

    if (!contact.trim()) {
      setErrorMsg(
        lang === 'ka'
          ? 'გთხოვთ მიუთითოთ საკონტაქტო იუზერნეიმი ან ლინკი.'
          : lang === 'en'
          ? 'Please enter your handle or profile link.'
          : 'Пожалуйста, укажите ваш ник или ссылку на профиль.'
      );
      return;
    }

    setIsSubmitting(true);

    // ⚠️ ВСТАВЬ СЮДА СВОЙ ТОКЕН И CHAT ID
    const TELEGRAM_BOT_TOKEN = '9129798366:AAFxgQMBS5nc-RYlxjYaJ7b70AgWeD3_97A';
    const TELEGRAM_CHAT_ID = '8471051119';

    const cleanHandle = contact.trim().replace(/^@/, '');
    const quickLink =
      channel === 'telegram'
        ? `https://t.me/${contact.trim().startsWith('+') ? contact.trim() : cleanHandle}`
        : channel === 'instagram'
        ? `https://instagram.com/${cleanHandle}`
        : contact.trim().startsWith('http')
        ? contact.trim()
        : `https://www.facebook.com/search/top/?q=${encodeURIComponent(contact.trim())}`;

    const messageText = `🔥 *Новая заявка на сайте Fluen!*

👤 *Имя:* ${name.trim()}
📱 *Соцсеть:* ${channel.toUpperCase()}
✉️ *Контакт:* ${contact.trim()}
🔗 *Открыть чат:* ${quickLink}
👥 *Для кого:* ${forWhom === 'child' ? 'Для ребёнка' : 'Для себя'}
📚 *Формат:* ${format === 'group' ? 'Мини-группа' : format === 'individual' ? 'Индивидуально' : 'Не определился'}
📊 *Уровень:* ${level}
🎯 *Цель:* ${goal}
🌐 *Язык сайта:* ${lang.toUpperCase()}`;

    fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: messageText,
        parse_mode: 'Markdown',
      }),
    })
      .then(() => {
        saveNewLead({
          name: name.trim(),
          contact: contact.trim(),
          channel: channel as ContactChannel,
          forWhom,
          format,
          level,
          goal,
          sourceLanguage: lang,
        });
        setIsSubmitting(false);
        setIsSuccess(true);
        if (onSuccessSubmitted) onSuccessSubmitted();
      })
      .catch((err) => {
        console.error('Telegram error:', err);
        setIsSubmitting(false);
        setIsSuccess(true);
      });
  };

  const step3Subtitle =
    lang === 'ka'
      ? 'ნაბიჯი 3: ჩატის არჩევა'
      : lang === 'en'
      ? 'Step 3: Choose Chat'
      : 'Шаг 3: Выбор мессенджера';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8"
        role="dialog"
        aria-modal="true"
      >
        <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{t.title}</h3>
            {!isSuccess && (
              <p className="text-xs text-slate-500 mt-0.5">
                {step === 1 ? t.step1 : step === 2 ? t.step2 : step3Subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isSuccess && (
          <div className="h-1 bg-slate-100 w-full flex">
            <div
              className="h-full bg-sky-500 transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        )}

        <div className="p-6 sm:p-8">
          {isSuccess ? (
            <div className="text-center py-6 animate-in fade-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 mx-auto mb-5 shadow-xs">
                <Check className="w-8 h-8" />
              </div>
              <h4 className="text-2xl font-bold text-slate-900 mb-3">{t.successTitle}</h4>
              <p className="text-base text-slate-600 leading-relaxed max-w-md mx-auto mb-8">
                {t.successText}
              </p>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 mb-8 max-w-md mx-auto text-left">
                <p className="text-xs font-semibold text-slate-500 mb-3">
                  {lang === 'ka'
                    ? 'ან მოგვწერეთ პირდაპირ ჩატში:'
                    : lang === 'en'
                    ? 'Or message us directly right now:'
                    : 'Или напишите нам прямо сейчас:'}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={getDirectTelegramLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-sky-500 hover:bg-sky-600 rounded-xl transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Telegram</span>
                  </a>
                  {config.messengerUrl && (
                    <a
                      href={getDirectMessengerLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Messenger</span>
                    </a>
                  )}
                  {config.instagramUrl && (
                    <a
                      href={config.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors"
                    >
                      <Instagram className="w-3.5 h-3.5 text-pink-600" />
                      <span>Instagram</span>
                    </a>
                  )}
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full sm:w-auto px-8 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                {t.closeButton}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="website_fluen_trap"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
              />

              {/* STEP 1 */}
              {step === 1 && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-3">
                      {t.forWhomLabel}
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setForWhom('myself')}
                        className={`p-3.5 text-left rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                          forWhom === 'myself'
                            ? 'border-sky-500 bg-sky-50/50 text-slate-900 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{t.forMyself}</span>
                          {forWhom === 'myself' && <Check className="w-4 h-4 text-sky-600" />}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setForWhom('child')}
                        className={`p-3.5 text-left rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                          forWhom === 'child'
                            ? 'border-sky-500 bg-sky-50/50 text-slate-900 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{t.forChild}</span>
                          {forWhom === 'child' && <Check className="w-4 h-4 text-sky-600" />}
                        </div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-3">
                      {t.formatLabel}
                    </label>
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => setFormat('group')}
                        className={`w-full p-3.5 text-left rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                          format === 'group'
                            ? 'border-sky-500 bg-sky-50/50 text-slate-900 shadow-xs font-semibold'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-bold text-slate-900">{t.formatGroup}</div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {config.groupPriceGel} {config.currency} /{' '}
                              {lang === 'ka'
                                ? 'თვეში · 8 გაკვეთილი'
                                : lang === 'en'
                                ? 'month · 8 lessons in mini-group'
                                : 'месяц · 8 занятий в небольшой группе'}
                            </div>
                          </div>
                          {format === 'group' && <Check className="w-4 h-4 text-sky-600 shrink-0" />}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormat('individual')}
                        className={`w-full p-3.5 text-left rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                          format === 'individual'
                            ? 'border-sky-500 bg-sky-50/50 text-slate-900 shadow-xs font-semibold'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-bold text-slate-900">{t.formatIndividual}</div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {lang === 'ka'
                                ? 'პერსონალური გაკვეთილები 1-on-1'
                                : lang === 'en'
                                ? 'Personal 1-on-1 lessons tailored to your goals'
                                : 'Персональные занятия 1-на-1 под твои цели'}
                            </div>
                          </div>
                          {format === 'individual' && <Check className="w-4 h-4 text-sky-600 shrink-0" />}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormat('undecided')}
                        className={`w-full p-3.5 text-left rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                          format === 'undecided'
                            ? 'border-sky-500 bg-sky-50/50 text-slate-900 shadow-xs font-semibold'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-slate-800 font-medium">{t.formatUndecided}</span>
                          {format === 'undecided' && <Check className="w-4 h-4 text-sky-600 shrink-0" />}
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all cursor-pointer shadow-xs"
                    >
                      <span>{t.nextStep}</span>
                      <ArrowRight className="w-4 h-4 text-sky-400" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-3">
                      {t.levelLabel}
                    </label>
                    <div className="space-y-2">
                      {[
                        { id: 'zero', label: t.levelZero },
                        { id: 'beginner', label: t.levelBeginner },
                        { id: 'intermediate', label: t.levelIntermediate },
                        { id: 'unknown', label: t.levelUnknown },
                      ].map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setLevel(lvl.id as EnglishLevel)}
                          className={`w-full p-3 text-left rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                            level === lvl.id
                              ? 'border-sky-500 bg-sky-50/50 text-slate-900 font-semibold shadow-xs'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{lvl.label}</span>
                            {level === lvl.id && <Check className="w-4 h-4 text-sky-600 shrink-0" />}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-3">
                      {t.goalLabel}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        { id: 'speaking', label: t.goalSpeaking },
                        { id: 'work', label: t.goalWork },
                        { id: 'travel', label: t.goalTravel },
                        { id: 'child', label: t.goalChild },
                        { id: 'study', label: t.goalStudy },
                        { id: 'other', label: t.goalOther },
                      ].map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setGoal(g.id as Goal)}
                          className={`p-2.5 text-left rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                            goal === g.id
                              ? 'border-sky-500 bg-sky-50/50 text-slate-900 font-semibold shadow-xs'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{g.label}</span>
                            {goal === g.id && <Check className="w-3.5 h-3.5 text-sky-600 shrink-0" />}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-4 py-3 text-sm font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all cursor-pointer shadow-xs"
                    >
                      <span>{t.nextStep}</span>
                      <ArrowRight className="w-4 h-4 text-sky-400" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div>
                    <h4 className="text-base font-bold text-slate-900 mb-1">
                      {lang === 'ka'
                        ? 'თქვენი განაცხადი მზადაა! სად მოგვწერთ?'
                        : lang === 'en'
                        ? 'Your message is ready! Pick a chat:'
                        : 'Всё готово! Выберите удобный чат:'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {lang === 'ka'
                        ? 'ტექსტი ავტომატურად შეივსება — უბრალოდ დააჭირეთ გაგზავნას.'
                        : lang === 'en'
                        ? 'Your answers are pre-filled — just tap Send in the chat.'
                        : 'Ответы уже подставлены в сообщение — просто нажмите «Отправить».'}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                    {getQuizMessageText()}
                  </div>

                  <div className="space-y-2.5">
                    <a
                      href={getDirectTelegramLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold text-sm transition-all shadow-xs"
                    >
                      <span className="flex items-center gap-2.5">
                        <Send className="w-4 h-4" />
                        <span>
                          {lang === 'ka'
                            ? 'გაგზავნა Telegram-ში'
                            : lang === 'en'
                            ? 'Send via Telegram'
                            : 'Отправить в Telegram'}
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 opacity-80" />
                    </a>

                    {config.messengerUrl && (
                      <a
                        href={getDirectMessengerLink()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all shadow-xs"
                      >
                        <span className="flex items-center gap-2.5">
                          <MessageCircle className="w-4 h-4" />
                          <span>
                            {lang === 'ka'
                              ? 'მოწერა Facebook Messenger-ში'
                              : lang === 'en'
                              ? 'Chat in Facebook Messenger'
                              : 'Написать в Facebook Messenger'}
                          </span>
                        </span>
                        <ArrowRight className="w-4 h-4 opacity-80" />
                      </a>
                    )}

                    {config.instagramUrl && (
                      <a
                        href={config.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleCopyAndOpenInstagram}
                        className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-95 text-white font-semibold text-sm transition-all shadow-xs"
                      >
                        <span className="flex items-center gap-2.5">
                          <Instagram className="w-4 h-4" />
                          <span>
                            {lang === 'ka'
                              ? 'მოწერა Instagram Direct-ში'
                              : lang === 'en'
                              ? 'Message on Instagram Direct'
                              : 'Написать в Instagram Direct'}
                          </span>
                        </span>
                        <Copy className="w-4 h-4 opacity-80" />
                      </a>
                    )}

                    {copiedNotice && (
                      <p className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                        {lang === 'ka'
                          ? 'ტექსტი დაკოპირდა! უბრალოდ ჩასვით (Paste) Instagram-ის ჩატში.'
                          : lang === 'en'
                          ? 'Text copied! Just paste it into Instagram Direct.'
                          : 'Текст скопирован! Просто нажмите «Вставить» в чате Instagram.'}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setShowFallbackForm(!showFallbackForm)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline underline-offset-4 cursor-pointer"
                    >
                      {lang === 'ka'
                        ? 'გირჩევნიათ ჩვენ მოგწეროთ? დატოვეთ კონტაქტი'
                        : lang === 'en'
                        ? 'Prefer us to message you first? Leave your contact'
                        : 'Не хотите писать первыми? Оставьте свой контакт'}
                    </button>

                    {showFallbackForm && (
                      <div className="mt-4 space-y-4 pt-3 border-t border-slate-100 animate-in fade-in duration-150">
                        {errorMsg && (
                          <div className="p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
                            {errorMsg}
                          </div>
                        )}

                        <div>
                          <label className="block text-xs font-bold text-slate-900 mb-1.5">
                            {t.nameLabel} <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t.namePlaceholder}
                            className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 text-slate-900"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-900 mb-1.5">
                            {t.channelLabel} <span className="text-rose-500">*</span>
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            <button
                              type="button"
                              onClick={() => setChannel('telegram')}
                              className={`p-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                channel === 'telegram'
                                  ? 'border-sky-500 bg-sky-50 text-sky-700'
                                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <Send className="w-3.5 h-3.5 text-sky-500" />
                              <span>Telegram</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setChannel('messenger')}
                              className={`p-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                channel === 'messenger'
                                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-blue-500" />
                              <span>Facebook</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setChannel('instagram')}
                              className={`p-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                channel === 'instagram'
                                  ? 'border-pink-500 bg-pink-50 text-pink-700'
                                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <Instagram className="w-3.5 h-3.5 text-pink-500" />
                              <span>Instagram</span>
                            </button>
                          </div>
                        </div>

                        {channel && (
                          <div>
                            <label className="block text-xs font-bold text-slate-900 mb-1.5">
                              {channel === 'telegram'
                                ? lang === 'ka'
                                  ? 'თქვენი Telegram @username ან ნომერი (სადაც გაქვთ Telegram)'
                                  : lang === 'en'
                                  ? 'Your Telegram @username or Telegram number'
                                  : 'Ваш @username или номер с активным Telegram'
                                : channel === 'instagram'
                                ? lang === 'ka'
                                  ? 'თქვენი Instagram @username'
                                  : lang === 'en'
                                  ? 'Your Instagram @username'
                                  : 'Ваш ник в Instagram (@username)'
                                : lang === 'ka'
                                ? 'Facebook პროფილის ლინკი ან სახელი'
                                : lang === 'en'
                                ? 'Facebook profile link or full name'
                                : 'Ссылка на профиль Facebook или имя и фамилия'}{' '}
                              <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={contact}
                              onChange={(e) => setContact(e.target.value)}
                              placeholder={
                                channel === 'telegram'
                                  ? '@username'
                                  : channel === 'instagram'
                                  ? '@fluen.student'
                                  : 'https://facebook.com/...'
                              }
                              className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 text-slate-900"
                            />
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-70 rounded-xl transition-all cursor-pointer shadow-xs"
                        >
                          <span>{isSubmitting ? t.submitting : t.submitButton}</span>
                          <Check className="w-4 h-4 text-sky-400" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{t.prevStep}</span>
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
