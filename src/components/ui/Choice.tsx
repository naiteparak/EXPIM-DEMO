import { DropdownMenu as Menu } from 'radix-ui';
import { Check, ChevronDown, type LucideIcon } from 'lucide-react';
import './choice.css';

type Option<T extends string> = { value: T; label: string; icon?: LucideIcon };
type Props<T extends string> = {
  label: string;
  name?: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function Choice<T extends string>({
  label,
  name,
  options,
  value,
  onChange,
}: Props<T>) {
  const selected = options.find((o) => o.value === value);
  const Icon = selected?.icon;
  return (
    <div className={name ? 'choice field-choice' : 'choice'}>
      {name && (
        <>
          <span>{label}</span>
          <input type="hidden" name={name} value={value} />
        </>
      )}
      <Menu.Root>
        <Menu.Trigger className="choice-trigger" aria-label={label}>
          <span className="choice-value" key={value}>
            {Icon && <Icon size={16} />}
            {selected?.label}
          </span>
          <ChevronDown size={16} className="choice-arrow" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content
            className="choice-menu"
            align="end"
            sideOffset={7}
            collisionPadding={10}
            aria-label={label}
          >
            <Menu.RadioGroup
              value={value}
              onValueChange={(next) => {
                const option = options.find((o) => o.value === next);
                if (option) onChange(option.value);
              }}
            >
              {options.map(({ value: key, label: text, icon: Glyph }) => (
                <Menu.RadioItem className="choice-item" key={key} value={key}>
                  {Glyph && <Glyph size={16} />}
                  {text}
                  <Menu.ItemIndicator>
                    <Check size={16} />
                  </Menu.ItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    </div>
  );
}
