import { useState } from 'react';
import { Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Button,
  Input,
  Badge,
  Modal,
} from '@/shared/ui';
import {
  useDictionary,
  useCreateDictionaryItem,
  useUpdateDictionaryItem,
  useDeleteDictionaryItem,
} from '../hooks';
import type { DictionaryItem, DictionaryType } from '../types';

interface DictionaryEditorProps {
  type: DictionaryType;
  title: string;
}

export function DictionaryEditor({ type, title }: DictionaryEditorProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<Partial<DictionaryItem>>({});
  const [isCreating, setIsCreating] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', code: '', description: '' });
  const [deleteConfirm, setDeleteConfirm] = useState<DictionaryItem | null>(null);

  const { data: items, isLoading } = useDictionary(type);
  const createItem = useCreateDictionaryItem();
  const updateItem = useUpdateDictionaryItem();
  const deleteItem = useDeleteDictionaryItem();

  const handleEdit = (item: DictionaryItem) => {
    setEditingId(item.id);
    setEditData({
      name: item.name,
      code: item.code,
      description: item.description,
    });
  };

  const handleSave = async () => {
    if (!editingId) return;
    try {
      await updateItem.mutateAsync({ type, id: editingId, data: editData });
      setEditingId(null);
      setEditData({});
    } catch {
      /* см. updateItem.error */
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditData({});
  };

  const handleCreate = async () => {
    try {
      await createItem.mutateAsync({
        type,
        data: {
          name: newItem.name,
          code: newItem.code,
          description: newItem.description || undefined,
          is_active: true,
        },
      });
      setIsCreating(false);
      setNewItem({ name: '', code: '', description: '' });
    } catch {
      /* ошибка уже в createItem.error; сообщение показываем ниже */
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    await deleteItem.mutateAsync({ type, id: deleteConfirm.id });
    setDeleteConfirm(null);
  };

  const handleToggleActive = async (item: DictionaryItem) => {
    await updateItem.mutateAsync({
      type,
      id: item.id,
      data: { is_active: !item.is_active },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[rgb(var(--color-primary))] border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[rgb(var(--color-text))]">{title}</h3>
        <Button size="sm" onClick={() => setIsCreating(true)} data-testid="dictionary-add">
          <Plus className="mr-2 h-4 w-4" />
          Добавить
        </Button>
      </div>

      {(createItem.isError || updateItem.isError || deleteItem.isError) && (
        <p className="mb-3 text-sm text-red-500" role="alert">
          {(createItem.error as Error)?.message ||
            (updateItem.error as Error)?.message ||
            (deleteItem.error as Error)?.message ||
            'Операция не выполнена'}
        </p>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Название</TableHead>
            <TableHead>Код</TableHead>
            <TableHead>Описание</TableHead>
            <TableHead>Статус</TableHead>
            <TableHead className="w-24" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {isCreating && (
            <TableRow>
              <TableCell>
                <Input
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="Название"
                />
              </TableCell>
              <TableCell>
                <Input
                  value={newItem.code}
                  onChange={(e) => setNewItem({ ...newItem, code: e.target.value })}
                  placeholder="Код"
                />
              </TableCell>
              <TableCell>
                <Input
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="Описание"
                />
              </TableCell>
              <TableCell>
                <Badge variant="success">Активен</Badge>
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCreate}
                    disabled={!newItem.name || !newItem.code || createItem.isPending}
                    data-testid="dictionary-save-new"
                  >
                    <Check className="h-4 w-4 text-green-500" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsCreating(false);
                      setNewItem({ name: '', code: '', description: '' });
                    }}
                  >
                    <X className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )}
          {items?.map((item) => (
            <TableRow key={item.id} data-testid={`dictionary-item-${item.id}`}>
              <TableCell>
                {editingId === item.id ? (
                  <Input
                    value={editData.name || ''}
                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  />
                ) : (
                  item.name
                )}
              </TableCell>
              <TableCell>
                {editingId === item.id ? (
                  <Input
                    value={editData.code || ''}
                    onChange={(e) => setEditData({ ...editData, code: e.target.value })}
                  />
                ) : (
                  <code className="text-sm">{item.code}</code>
                )}
              </TableCell>
              <TableCell>
                {editingId === item.id ? (
                  <Input
                    value={editData.description || ''}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  />
                ) : (
                  item.description || '-'
                )}
              </TableCell>
              <TableCell>
                <button onClick={() => handleToggleActive(item)}>
                  <Badge variant={item.is_active ? 'success' : 'error'}>
                    {item.is_active ? 'Активен' : 'Неактивен'}
                  </Badge>
                </button>
              </TableCell>
              <TableCell>
                {editingId === item.id ? (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleSave}
                      disabled={updateItem.isPending}
                      data-testid="dictionary-save"
                    >
                      <Check className="h-4 w-4 text-green-500" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleCancel}>
                      <X className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(item)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirm(item)}
                      data-testid="dictionary-delete"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Подтверждение удаления"
        size="sm"
      >
        <p className="mb-6 text-[rgb(var(--color-text-secondary))]">
          Вы уверены, что хотите удалить элемент "{deleteConfirm?.name}"? Это действие
          нельзя отменить.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
            Отмена
          </Button>
          <Button
            variant="danger"
            onClick={handleDelete}
            disabled={deleteItem.isPending}
          >
            {deleteItem.isPending ? 'Удаление...' : 'Удалить'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
