import { ANIMAL_TYPES, STATUS_FILTER_OPTIONS } from '../../data/constants';
import { Chip } from '../ui/Chip';
import { BoneIcon, FishIcon } from '../ui/Icons';

export function FilterBar({
  animalType,
  status,
  onAnimalTypeChange,
  onStatusChange,
  searchQuery,
  onClearAll,
}) {
  const hasActiveFilter = animalType !== 'all' || status !== 'all' || Boolean(searchQuery);

  return (
    <section
      aria-label="Filter daftar hewan"
      className="space-y-3"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Animal type chips */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
          role="group"
          aria-label="Filter jenis hewan"
        >
          {ANIMAL_TYPES.map((opt) => (
            <Chip
              key={opt.value}
              active={animalType === opt.value}
              onClick={() => onAnimalTypeChange(opt.value)}
              layoutId="chip-animal-active"
            >
              {opt.value === 'kucing' && <FishIcon className="h-3.5 w-3.5" />}
              {opt.value === 'anjing' && <BoneIcon className="h-3.5 w-3.5" />}
              <span>{opt.label}</span>
            </Chip>
          ))}
        </div>

        {/* Status chips */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
          role="group"
          aria-label="Filter status hewan"
        >
          {STATUS_FILTER_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              active={status === opt.value}
              onClick={() => onStatusChange(opt.value)}
              layoutId="chip-status-active"
            >
              <span>{opt.label}</span>
            </Chip>
          ))}
        </div>
      </div>

      {hasActiveFilter && (
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>
            Filter aktif
            {searchQuery ? ` · Kota "${searchQuery}"` : ''}
          </span>
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-[36px] px-2 font-semibold text-[var(--accent-primary-text)] hover:underline cursor-pointer"
          >
            Reset filter
          </button>
        </div>
      )}
    </section>
  );
}
