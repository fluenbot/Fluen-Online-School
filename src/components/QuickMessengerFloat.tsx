import React, { useState } from 'react';
import { Send, MessageCircle, Instagram, X, MessageSquarePlus } from 'lucide-react';
import { Language, SchoolConfig } from '../types';

interface QuickMessengerFloatProps {
  config: SchoolConfig;
  lang: Language;
  onOpenForm: () => void;
}

export const QuickMessengerFloat: React.FC<QuickMessengerFloatProps> = ({ config, lang, onOpenForm }) => {
  const [isOpen, setIsOpen] = useState(false);

  const greetingText =
    lang === 'ka'
      ? 'გამარჯობა! მინდა დეტალების გაგება Fluen-ის გაკვეთილების შესახებ 😊'
      : lang === 'en'
      ? 'Hi Fluen! I would like to learn more about English classes 😊'
      : 'Здравствуйте! Хочу узнать подробнее о занятиях в Fluen 😊';

  const encodedGreeting = encodeURIComponent(greetingText);
  const telegramHref = `${config.telegramUrl}?text=${encodedGreeting}`;
  const messengerHref = config.messengerUrl ? `${config.messengerUrl}?text=${encodedGreeting}` : '';

  const titleLabel =
    lang === 'ka' ? 'მოგვწერეთ Fluen-ში' : lang === 'en' ? 'Message Fluen' : 'Написать в Fluen';
  const quizLabel =
    lang === 'ka' ? 'კურსის შერჩევა' : lang === 'en' ? 'Find my course' : 'Подобрать курс';

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      {isOpen && (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-3 mb-1 flex flex-col gap-2 min-w-52 animate-in slide-in-from-bottom-2 fade-in duration-150">
          <div className="text-[11px] font-bold text-slate-400 px-2 uppercase tracking-wider">
            {titleLabel}
          </div>

          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-xl transition-colors"
          >
            <Send className="w-4 h-4 text-sky-600" />
            <span>Telegram</span>
          </a>

          {messengerHref && (
            <a
              href={messengerHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-blue-600" />
              <span>Facebook Messenger</span>
            </a>
          )}

          {config.instagramUrl && (
            <a
              href={config.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-pink-700 bg-pink-50 hover:bg-pink-100 rounded-xl transition-colors"
            >
              <Instagram className="w-4 h-4 text-pink-600" />
              <span>Instagram Direct</span>
            </a>
          )}

          <button
            onClick={() => {
              setIsOpen(false);
              onOpenForm();
            }}
            className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer text-left"
          >
            <MessageSquarePlus className="w-4 h-4 text-slate-700" />
            <span>{quizLabel}</span>
          </button>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-13 h-13 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-lg shadow-slate-900/25 hover:bg-slate-800 active:scale-95 transition-all cursor-pointer group"
        aria-label={titleLabel}
        title={titleLabel}
      >
        {isOpen ? (
          <X className="w-6 h-6 text-slate-300" />
        ) : (
          <div className="relative">
            <Send className="w-5 h-5 text-sky-400 -translate-x-0.5 translate-y-0.5 group-hover:scale-105 transition-transform" />
          </div>
        )}
      </button>
    </div>
  );
};
