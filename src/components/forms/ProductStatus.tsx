import { useState } from 'react';
import { Trash2, ArchiveRestore } from 'lucide-react';
import type { Product } from '../../lib/contracts';
import { useProductStatus } from '../../hooks/catalog';
import { Button } from '../ui/button';
import { Panel } from '../ui/Panel';

export function ProductStatus({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const mutation = useProductStatus();
  const restore = product.archived;
  const action = restore ? 'Восстановить' : 'Удалить';
  const Icon = restore ? ArchiveRestore : Trash2;
  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-label={action + ' ' + product.name}
        title={action}
        onClick={() => {
          mutation.reset();
          setOpen(true);
        }}
      >
        <Icon size={16} />
        <span className="hidden sm:inline">{action}</span>
      </Button>
      {open && (
        <Panel title={action + ' товар?'} onClose={() => setOpen(false)}>
          <div className="grid gap-4 p-5">
            <strong className="wrap-anywhere">{product.name}</strong>
            <span>
              {restore
                ? 'Товар снова станет доступен для поступлений и продаж.'
                : 'Товар переместится в архив. История операций и остатки сохранятся. Новые поступления и продажи будут недоступны до восстановления.'}
            </span>
            {mutation.error && (
              <span role="alert">{mutation.error.message}</span>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="outline"
                disabled={mutation.isPending}
                onClick={() => setOpen(false)}
              >
                Отмена
              </Button>
              <Button
                className="primary"
                disabled={mutation.isPending}
                onClick={() =>
                  mutation.mutate(
                    { id: product.id, archived: !restore },
                    { onSuccess: () => setOpen(false) },
                  )
                }
              >
                {restore ? 'Восстановить' : 'В архив'}
              </Button>
            </div>
          </div>
        </Panel>
      )}
    </>
  );
}
