import './count-switch.css';

type Choice = { label: string; count: number };
type Props = {
  label: string;
  options: readonly [Choice, Choice];
  secondSelected: boolean;
  onChange: (second: boolean) => void;
};

export function CountSwitch({
  label,
  options,
  secondSelected,
  onChange,
}: Props) {
  return (
    <div
      className="count-switch"
      role="group"
      aria-label={label}
      data-second={secondSelected}
    >
      {options.map(({ label: title, count }, index) => (
        <button
          key={title}
          type="button"
          aria-pressed={secondSelected === (index === 1)}
          onClick={() => onChange(index === 1)}
        >
          {title}
          <span>{count}</span>
        </button>
      ))}
    </div>
  );
}
