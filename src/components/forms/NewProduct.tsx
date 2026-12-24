import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Panel } from '../ui/Panel';
import { Button } from '../ui/button';
import { useNewProduct } from '../../hooks/catalog';

export function NewProduct({
  onCreated,
}: {
  onCreated?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const create = useNewProduct();
  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="new-product"
        onClick={() => {
          create.reset();
          setOpen(true);
        }}
      >
        <Plus size={16} />
        Новый товар
      </Button>
      {open && (
        <Panel title="Новый товар" onClose={() => setOpen(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const name = String(new FormData(e.currentTarget).get('name'));
              create.mutate(name, {
                onSuccess: (p) => {
                  onCreated?.(p.id);
                  setOpen(false);
                },
              });
            }}
          >
            <label>
              Название товара
              <input
                name="name"
                maxLength={60}
                required
                pattern=".*\S.*"
                placeholder="Например, рюкзак City"
                autoFocus
              />
            </label>
            <small>
              После создания добавьте поступление, чтобы товар появился в
              остатках.
            </small>
            {create.error && <span role="alert">{create.error.message}</span>}
            <Button className="primary" disabled={create.isPending}>
              Создать товар
            </Button>
          </form>
        </Panel>
      )}
    </>
  );
}
