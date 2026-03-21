import { useCallback, useState, useRef, type DragEvent, type ChangeEvent } from 'react';
import { Upload, X, Camera, FileImage, Film, FileText } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { formatFileSize } from '@/shared/lib/formatters';
import { Button } from '@/shared/ui';
import type { MediaFileType } from '../types';

interface MediaFile {
  file: File;
  preview?: string;
  type: MediaFileType;
}

interface MediaUploaderProps {
  onFilesSelected: (files: File[]) => void;
  maxSize?: number;
  maxFiles?: number;
  disabled?: boolean;
  className?: string;
}

function getFileType(file: File): MediaFileType {
  if (file.type.startsWith('image/')) return 'IMAGE';
  if (file.type.startsWith('video/')) return 'VIDEO';
  return 'DOCUMENT';
}

function getFileIcon(type: MediaFileType) {
  switch (type) {
    case 'IMAGE':
      return FileImage;
    case 'VIDEO':
      return Film;
    default:
      return FileText;
  }
}

export function MediaUploader({
  onFilesSelected,
  maxSize = 50 * 1024 * 1024,
  maxFiles = 10,
  disabled = false,
  className,
}: MediaUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<MediaFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const validateAndAddFiles = useCallback(
    (files: File[]) => {
      setError(null);
      const validFiles: MediaFile[] = [];

      for (const file of files) {
        if (file.size > maxSize) {
          setError(`Файл ${file.name} превышает максимальный размер ${formatFileSize(maxSize)}`);
          continue;
        }

        const type = getFileType(file);
        const mediaFile: MediaFile = { file, type };

        if (type === 'IMAGE') {
          mediaFile.preview = URL.createObjectURL(file);
        }

        validFiles.push(mediaFile);
      }

      const newFiles = [...selectedFiles, ...validFiles];
      if (newFiles.length > maxFiles) {
        setError(`Максимум ${maxFiles} файлов`);
        const trimmed = newFiles.slice(0, maxFiles);
        setSelectedFiles(trimmed);
        onFilesSelected(trimmed.map((f) => f.file));
      } else {
        setSelectedFiles(newFiles);
        onFilesSelected(newFiles.map((f) => f.file));
      }
    },
    [selectedFiles, maxSize, maxFiles, onFilesSelected]
  );

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      validateAndAddFiles(Array.from(e.dataTransfer.files));
    },
    [disabled, validateAndAddFiles]
  );

  const handleFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files) return;
      validateAndAddFiles(Array.from(e.target.files));
      e.target.value = '';
    },
    [validateAndAddFiles]
  );

  const removeFile = useCallback(
    (index: number) => {
      const file = selectedFiles[index];
      if (file.preview) {
        URL.revokeObjectURL(file.preview);
      }
      const newFiles = selectedFiles.filter((_, i) => i !== index);
      setSelectedFiles(newFiles);
      onFilesSelected(newFiles.map((f) => f.file));
    },
    [selectedFiles, onFilesSelected]
  );

  const openCamera = useCallback(() => {
    cameraInputRef.current?.click();
  }, []);

  const openFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className={cn('w-full', className)}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors',
          isDragging
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
            : 'border-[rgb(var(--color-border))] hover:border-primary-400',
          disabled && 'cursor-not-allowed opacity-50'
        )}
      >
        <Upload className="mb-4 h-10 w-10 text-[rgb(var(--color-text-secondary))]" />
        <p className="mb-2 text-sm text-[rgb(var(--color-text))]">
          Перетащите файлы сюда или выберите
        </p>
        <p className="mb-4 text-xs text-[rgb(var(--color-text-secondary))]">
          Макс. размер: {formatFileSize(maxSize)}, макс. файлов: {maxFiles}
        </p>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openFilePicker}
            disabled={disabled}
          >
            <FileImage className="mr-2 h-4 w-4" />
            Выбрать файлы
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openCamera}
            disabled={disabled}
          >
            <Camera className="mr-2 h-4 w-4" />
            Камера
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*,.pdf,.doc,.docx"
          multiple
          onChange={handleFileChange}
          disabled={disabled}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          disabled={disabled}
          className="hidden"
        />
      </div>

      {error && <p className="mt-2 text-sm text-danger-600">{error}</p>}

      {selectedFiles.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {selectedFiles.map((mediaFile, index) => {
            const Icon = getFileIcon(mediaFile.type);
            return (
              <div
                key={`${mediaFile.file.name}-${index}`}
                className="group relative aspect-square overflow-hidden rounded-lg border border-[rgb(var(--color-border))]"
              >
                {mediaFile.preview ? (
                  <img
                    src={mediaFile.preview}
                    alt={mediaFile.file.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-secondary-50 dark:bg-secondary-900">
                    <Icon className="mb-2 h-8 w-8 text-[rgb(var(--color-text-secondary))]" />
                    <span className="px-2 text-center text-xs text-[rgb(var(--color-text-secondary))]">
                      {mediaFile.file.name}
                    </span>
                  </div>
                )}

                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(index)}
                    className="h-8 w-8 rounded-full bg-white/20 p-0 text-white hover:bg-white/30"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-2 py-1">
                  <p className="truncate text-xs text-white">
                    {formatFileSize(mediaFile.file.size)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
