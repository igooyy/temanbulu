import { STATUS_META } from '../../data/constants';

export function StatusBadge({ status, className = '' }) {
  const meta = STATUS_META[status] ?? STATUS_META.adopt;
  const isEmergency = status === 'darurat';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none whitespace-nowrap shrink-0 ${className}`}
      style={{
        backgroundColor: meta.bgVar,
        color: meta.textVar,
        borderColor: meta.borderVar,
      }}
    >
      {isEmergency && (
        <span
          className="h-1.5 w-1.5 rounded-full bg-current animate-darurat-pulse shrink-0"
          aria-hidden="true"
        />
      )}
      <span>{meta.label}</span>
    </span>
  );
}
