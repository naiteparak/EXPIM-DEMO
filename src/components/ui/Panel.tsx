import { Dialog } from 'radix-ui';
import { X } from 'lucide-react';
import { useRef, type ReactNode, type ReactElement } from 'react';
import './panel.css';

type Props = {
  title: string;
  children: ReactNode;
  trigger?: ReactElement;
  onClose?: () => void;
  drawer?: boolean;
};
export function Panel({
  title,
  trigger,
  children,
  onClose,
  drawer = false,
}: Props) {
  const opener = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root
      defaultOpen={!trigger}
      onOpenChange={(open) => {
        if (!open) onClose?.();
      }}
    >
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={() => {
            if (!trigger && document.activeElement instanceof HTMLElement)
              opener.current = document.activeElement;
          }}
          onCloseAutoFocus={(event) => {
            if (!trigger && opener.current?.isConnected) {
              event.preventDefault();
              opener.current.focus({ preventScroll: true });
            }
          }}
          className={drawer ? 'panel drawer' : 'panel modal'}
        >
          <div className="panel-heading">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close aria-label="Закрыть">
              <X size={18} />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
