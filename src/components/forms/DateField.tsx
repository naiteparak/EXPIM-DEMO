import { useState } from 'react';
import { Popover } from 'radix-ui';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { ru } from 'react-day-picker/locale';
import { date } from '../../lib/finance';
import './calendar.css';

function localDay(day: Date) {
  return [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0'),
  ].join('-');
}
type Props = {
  label: string;
  name: string;
  initial?: string;
  required?: boolean;
  month?: string;
};
export function DateField({
  label,
  name,
  initial,
  required = false,
  month,
}: Props) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(initial || '');
  const selected = value ? new Date(value + 'T12:00:00') : undefined;
  function choose(day?: Date) {
    if (!day && required) return;
    setValue(day ? localDay(day) : '');
    setOpen(false);
  }
  return (
    <div className="grid gap-1">
      <span>{label}</span>
      <input type="hidden" name={name} value={value} />
      <Popover.Root open={open} onOpenChange={setOpen} modal>
        <Popover.Trigger
          className="date-trigger"
          aria-label={label + ': ' + (value ? date(value) : 'Выберите дату')}
        >
          <CalendarDays size={18} />
          {value ? date(value) : 'Выберите дату'}
          <ChevronDown size={16} />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            aria-label={label}
            className="calendar-popup"
            sideOffset={6}
            collisionPadding={8}
            align="start"
          >
            <DayPicker
              mode="single"
              locale={ru}
              autoFocus
              selected={selected}
              defaultMonth={
                selected ?? (month ? new Date(month + 'T12:00:00') : new Date())
              }
              startMonth={new Date(2000, 0)}
              endMonth={new Date(2099, 11)}
              onSelect={(day) =>
                choose(day ?? (required ? selected : undefined))
              }
              showOutsideDays
            />
            <div className="calendar-footer">
              {!required && (
                <button type="button" onClick={() => choose()}>
                  Очистить
                </button>
              )}
              <button type="button" onClick={() => choose(new Date())}>
                Сегодня
              </button>
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
