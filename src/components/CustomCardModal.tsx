import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  ChallengeCategory,
  ChallengeIntensity,
  ChallengeScope,
  INTENSITY_LABELS,
} from '../types/challenge';

interface CustomCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (params: {
    scope: ChallengeScope;
    category: ChallengeCategory;
    intensity: ChallengeIntensity;
    title: string;
    twist: string;
    cadenceLabel?: string;
  }) => void;
}

export function CustomCardModal({
  isOpen,
  onClose,
  onSubmit,
}: CustomCardModalProps) {
  const [scope, setScope] = useState<ChallengeScope>('daily');
  const [category, setCategory] = useState<ChallengeCategory>('everyday');
  const [intensity, setIntensity] = useState<ChallengeIntensity>(2);
  const [title, setTitle] = useState('');
  const [twist, setTwist] = useState('');
  const [cadenceLabel, setCadenceLabel] = useState('20 мин/день');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Напишите само необычное действие — это обязательное поле.');
      return;
    }
    onSubmit({
      scope,
      category,
      intensity,
      title: title.trim(),
      twist: twist.trim(),
      cadenceLabel: scope === 'weekly' ? cadenceLabel.trim() : undefined,
    });
    setTitle('');
    setTwist('');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-card-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#DFDFDA] bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between border-b border-[#EFEFEB] pb-4">
          <h2
            id="custom-card-title"
            className="font-display text-xl font-bold text-[#141413]"
          >
            Добавить своё безумное действие
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5C5C57] hover:bg-[#F4F4F2] hover:text-[#141413]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="custom-scope"
                className="mb-1.5 block text-xs font-semibold text-[#52524E]"
              >
                Формат
              </label>
              <select
                id="custom-scope"
                value={scope}
                onChange={(e) => setScope(e.target.value as ChallengeScope)}
                className="min-h-[42px] w-full rounded-lg border border-[#D8D8D2] bg-white px-3 text-sm text-[#141413] focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="daily">Задача на день</option>
                <option value="weekly">Вызов на неделю</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="custom-category"
                className="mb-1.5 block text-xs font-semibold text-[#52524E]"
              >
                Категория
              </label>
              <select
                id="custom-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ChallengeCategory)}
                className="min-h-[42px] w-full rounded-lg border border-[#D8D8D2] bg-white px-3 text-sm text-[#141413] focus:border-[#1D4ED8] focus:outline-none"
              >
                {(Object.keys(CATEGORY_LABELS) as ChallengeCategory[]).map((key) => (
                  <option key={key} value={key}>
                    {CATEGORY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="custom-intensity"
                className="mb-1.5 block text-xs font-semibold text-[#52524E]"
              >
                Градус странности
              </label>
              <select
                id="custom-intensity"
                value={String(intensity)}
                onChange={(e) =>
                  setIntensity(Number(e.target.value) as ChallengeIntensity)
                }
                className="min-h-[42px] w-full rounded-lg border border-[#D8D8D2] bg-white px-3 text-sm text-[#141413] focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="1">{INTENSITY_LABELS[1]}</option>
                <option value="2">{INTENSITY_LABELS[2]}</option>
                <option value="3">{INTENSITY_LABELS[3]}</option>
              </select>
            </div>

            {scope === 'weekly' && (
              <div>
                <label
                  htmlFor="custom-cadence"
                  className="mb-1.5 block text-xs font-semibold text-[#52524E]"
                >
                  Ритм в день
                </label>
                <input
                  id="custom-cadence"
                  type="text"
                  value={cadenceLabel}
                  onChange={(e) => setCadenceLabel(e.target.value)}
                  placeholder="20 мин/день"
                  className="min-h-[42px] w-full rounded-lg border border-[#D8D8D2] bg-white px-3 text-sm text-[#141413] focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="custom-title-input"
              className="mb-1.5 block text-xs font-semibold text-[#52524E]"
            >
              Что нужно сделать
            </label>
            <textarea
              id="custom-title-input"
              rows={2}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="Например: Позавтракать в шапке-ушанке и говорить как радиодиктор"
              className="w-full rounded-lg border border-[#D8D8D2] bg-white p-3 text-sm text-[#141413] placeholder:text-[#8A8A82] focus:border-[#1D4ED8] focus:outline-none"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
                {error}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="custom-twist-input"
              className="mb-1.5 block text-xs font-semibold text-[#52524E]"
            >
              Твист или правило (необязательно)
            </label>
            <input
              id="custom-twist-input"
              type="text"
              value={twist}
              onChange={(e) => setTwist(e.target.value)}
              placeholder="Например: Не улыбаться до последнего глотка"
              className="min-h-[42px] w-full rounded-lg border border-[#D8D8D2] bg-white px-3 text-sm text-[#141413] placeholder:text-[#8A8A82] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#EFEFEB] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg border border-[#D8D8D2] bg-white px-4 text-sm font-medium text-[#141413] hover:bg-[#F4F4F2]"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-[#1D4ED8] px-5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
            >
              Сохранить и выбрать
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
