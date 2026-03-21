export function DefectTableHeader() {
  return (
    <div className="hidden items-center gap-4 rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/70 px-4 py-3 text-xs font-medium uppercase tracking-wide text-[rgb(var(--color-text-secondary))] lg:flex">
      <span className="w-10 shrink-0 text-right">#</span>
      <span className="w-24 shrink-0">Код</span>
      <span className="min-w-0 flex-1">Описание</span>
      <span className="w-40 shrink-0">Объект</span>
      <span className="w-28 shrink-0">Статус</span>
      <span className="w-24 shrink-0 text-right">Срок</span>
      <span className="w-40 shrink-0 text-right">Действия</span>
    </div>
  );
}
