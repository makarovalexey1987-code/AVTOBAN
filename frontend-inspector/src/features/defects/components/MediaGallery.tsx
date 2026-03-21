import { useState, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Download, Trash2, FileText, Film } from 'lucide-react';
import { Button } from '@/shared/ui';
import { getMediaUrl } from '@/shared/lib/mediaUrl';
import type { DefectMedia } from '../types';

interface MediaGalleryProps {
  media?: DefectMedia[] | null;
  onDelete?: (mediaId: string) => void;
  canDelete?: boolean;
}

/** Основной файл над миниатюрой: миниатюра может быть битой, а оригинал — нет. */
function GridImagePreview({ item }: { item: DefectMedia }) {
  const fileUrl = getMediaUrl(item.file?.trim() || '');
  const thumbUrl = item.thumbnail?.trim() ? getMediaUrl(item.thumbnail.trim()) : '';
  const [src, setSrc] = useState(() => fileUrl || thumbUrl);
  const [failed, setFailed] = useState(false);

  const onError = () => {
    if (fileUrl && thumbUrl && fileUrl !== thumbUrl) {
      if (src === fileUrl) {
        setSrc(thumbUrl);
        return;
      }
      if (src === thumbUrl) {
        setSrc(fileUrl);
        return;
      }
    }
    setFailed(true);
  };

  if (failed || !src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-secondary-100 p-2 text-center dark:bg-secondary-800">
        <span className="text-xs text-[rgb(var(--color-text-secondary))]">Не удалось загрузить превью</span>
        {fileUrl ? (
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary-500 hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            Открыть файл
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt=""
      className="h-full w-full object-cover transition-transform group-hover:scale-105"
      onError={onError}
    />
  );
}

export function MediaGallery({ media = [], onDelete, canDelete = false }: MediaGalleryProps) {
  const mediaList = media ?? [];
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleOpen = useCallback((index: number) => {
    setSelectedIndex(index);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const handlePrev = useCallback(() => {
    if (selectedIndex === null) return;
    setSelectedIndex(selectedIndex === 0 ? mediaList.length - 1 : selectedIndex - 1);
  }, [selectedIndex, mediaList.length]);

  const handleNext = useCallback(() => {
    if (selectedIndex === null) return;
    setSelectedIndex(selectedIndex === mediaList.length - 1 ? 0 : selectedIndex + 1);
  }, [selectedIndex, mediaList.length]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    },
    [handlePrev, handleNext]
  );

  const selectedMedia = selectedIndex !== null ? mediaList[selectedIndex] : null;

  if (mediaList.length === 0) {
    return (
      <p className="text-center text-[rgb(var(--color-text-secondary))]">
        Медиафайлы отсутствуют
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {mediaList.map((item, index) => {
          return (
            <div
              key={item.id}
              className="group relative aspect-square cursor-pointer overflow-hidden rounded-lg border border-[rgb(var(--color-border))]"
              onClick={() => handleOpen(index)}
            >
              {item.file_type === 'IMAGE' ? (
                <GridImagePreview item={item} />
              ) : item.file_type === 'VIDEO' ? (
                <div className="flex h-full w-full items-center justify-center bg-secondary-100 dark:bg-secondary-800">
                  <Film className="h-12 w-12 text-[rgb(var(--color-text-secondary))]" />
                </div>
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-secondary-100 dark:bg-secondary-800">
                  <FileText className="h-12 w-12 text-[rgb(var(--color-text-secondary))]" />
                </div>
              )}

              {canDelete && onDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                  className="absolute right-2 top-2 h-8 w-8 rounded-full bg-black/50 p-0 text-white opacity-0 transition-opacity hover:bg-black/70 group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {selectedMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            className="absolute right-4 top-4 h-10 w-10 rounded-full bg-white/10 p-0 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </Button>

          {mediaList.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePrev}
                className="absolute left-4 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white/10 p-0 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-8 w-8" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNext}
                className="absolute right-4 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full bg-white/10 p-0 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-8 w-8" />
              </Button>
            </>
          )}

          <div className="max-h-[90vh] max-w-[90vw]">
            {selectedMedia.file_type === 'IMAGE' ? (
              <img
                src={getMediaUrl(selectedMedia.file?.trim() || '')}
                alt=""
                className="max-h-[90vh] max-w-[90vw] object-contain"
              />
            ) : selectedMedia.file_type === 'VIDEO' ? (
              <video
                src={getMediaUrl(selectedMedia.file?.trim() || '')}
                controls
                className="max-h-[90vh] max-w-[90vw]"
              />
            ) : (
              <div className="flex flex-col items-center gap-4 rounded-xl bg-white p-8 dark:bg-secondary-800">
                <FileText className="h-16 w-16 text-[rgb(var(--color-text-secondary))]" />
                <a
                  href={getMediaUrl(selectedMedia.file?.trim() || '')}
                  download
                  className="flex items-center gap-2 text-primary-500 hover:underline"
                >
                  <Download className="h-4 w-4" />
                  Скачать файл
                </a>
              </div>
            )}
          </div>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white/70">
            {selectedIndex !== null && `${selectedIndex + 1} / ${mediaList.length}`}
          </div>
        </div>
      )}
    </>
  );
}
