import { Shuffle } from 'lucide-react';

export type ActiveTab = 'deck' | 'library' | 'history';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  totalLibraryCount: number;
  historyCount: number;
  bothLocked: boolean;
  onRerollAll: () => void;
}

export function TopBar({
  activeTab,
  onSelectTab,
  totalLibraryCount,
  historyCount,
  bothLocked,
  onRerollAll,
}: TopBarProps) {
  return (
    <header className="border-b border-[#E2E2DD] bg-[#F4F4F2]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:gap-8 sm:px-6 lg:px-8">
        <a
          href="#deck"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('deck');
          }}
          className="font-display text-xl font-bold tracking-tight text-[#141413] whitespace-nowrap shrink-0 sm:text-2xl"
        >
          Абсурдотека
        </a>

        <nav
          aria-label="Основные разделы"
          className="order-3 flex w-full items-center justify-between gap-2 border-t border-[#E2E2DD] pt-2.5 text-xs font-medium sm:order-2 sm:w-auto sm:justify-start sm:border-t-0 sm:pt-0 sm:gap-7 sm:text-sm"
        >
          <button
            type="button"
            onClick={() => onSelectTab('deck')}
            aria-current={activeTab === 'deck' ? 'page' : undefined}
            className={`min-h-[40px] whitespace-nowrap shrink-0 border-b-2 px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
              activeTab === 'deck'
                ? 'border-[#1D4ED8] text-[#141413]'
                : 'border-transparent text-[#5C5C57] hover:text-[#141413]'
            }`}
          >
            Карты дня и недели
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('library')}
            aria-current={activeTab === 'library' ? 'page' : undefined}
            className={`min-h-[40px] whitespace-nowrap shrink-0 border-b-2 px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
              activeTab === 'library'
                ? 'border-[#1D4ED8] text-[#141413]'
                : 'border-transparent text-[#5C5C57] hover:text-[#141413]'
            }`}
          >
            Библиотека ({totalLibraryCount.toLocaleString('ru-RU')})
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('history')}
            aria-current={activeTab === 'history' ? 'page' : undefined}
            className={`min-h-[40px] whitespace-nowrap shrink-0 border-b-2 px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
              activeTab === 'history'
                ? 'border-[#1D4ED8] text-[#141413]'
                : 'border-transparent text-[#5C5C57] hover:text-[#141413]'
            }`}
          >
            История ({historyCount})
          </button>
        </nav>

        <div className="order-2 flex items-center shrink-0 sm:order-3">
          <button
            type="button"
            onClick={onRerollAll}
            disabled={bothLocked}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#141413] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2E2E2B] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            <span>Перемешать всё</span>
          </button>
        </div>
      </div>
    </header>
  );
}
