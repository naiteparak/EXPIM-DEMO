import {
  ChartNoAxesCombined,
  LayoutDashboard,
  ArrowLeftRight,
  Boxes,
  Plus,
} from 'lucide-react';
import { Button } from './ui/button';
export const tabs = [
  ['Обзор', LayoutDashboard],
  ['Операции', ArrowLeftRight],
  ['Склад', Boxes],
] as const;
export function Header({
  page,
  setPage,
  add,
}: {
  page: number;
  setPage: (page: number) => void;
  add: () => void;
}) {
  return (
    <header>
      <div className="wrap">
        <div className="logo">
          <ChartNoAxesCombined />
          EXPIM
        </div>
        <nav>
          {tabs.map(([name, Icon], i) => (
            <button
              key={name}
              aria-pressed={page === i}
              onClick={() => setPage(i)}
            >
              <Icon size={17} />
              {name}
            </button>
          ))}
        </nav>
        <Button className="primary rounded-xl px-4 shadow-sm" onClick={add}>
          <Plus size={18} />
          Добавить
        </Button>
      </div>
    </header>
  );
}
