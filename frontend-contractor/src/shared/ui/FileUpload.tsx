import { useCallback, useState, type DragEvent, type ChangeEvent } from 'react';
import { Upload, X, FileImage } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { formatFileSize } from '@/shared/lib/formatters';
import { Button } from './Button';

interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  maxFiles?: number;
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
  className?: string;
}

export function FileUpload({
  accept = 'image/*',
  multiple = true,
  maxSize = 50 * 1024 * 1024,
  maxFiles = 10,
  onFilesSelected,
  disabled = false,
  className,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);

  const validateFiles = useCallback(
    (files: File[]): File[] => {
      setError(null);
      const validFiles: File[] = [];

      for (const file of files) {
        if (file.size > maxSize) {
          setError(`Файл ${file.name} превышает максимальный размер ${formatFileSize(maxSize)}`);
          continue;
        }
        validFiles.push(file);
      }

      if (!multiple && validFiles.length > 1) {
        return [validFiles[0]];
      }

      if (validFiles.length > maxFiles) {
        setError(`Максимально допустимо файлов: ${maxFiles}`);
        return validFiles.slice(0, maxFiles);
      }

      return validFiles;
    },
    [maxSize, maxFiles, multiple]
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

      const files = Array.from(e.dataTransfer.files);
      const validFiles = validateFiles(files);

      if (validFiles.length > 0) {
        setSelectedFiles(validFiles);
        onFilesSelected(validFiles);
      }
    },
    [disabled, validateFiles, onFilesSelected]
  );

  const handleFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files) return;

      const files = Array.from(e.target.files);
      const validFiles = validateFiles(files);

      if (validFiles.length > 0) {
        setSelectedFiles(validFiles);
        onFilesSelected(validFiles);
      }

      e.target.value = '';
    },
    [validateFiles, onFilesSelected]
  );

  const removeFile = useCallback(
    (index: number) => {
      const newFiles = selectedFiles.filter((_, i) => i !== index);
      setSelectedFiles(newFiles);
      onFilesSelected(newFiles);
    },
    [selectedFiles, onFilesSelected]
  );

  return (
    <div className={cn('w-full', className)}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors',
          isDragging
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
            : 'border-[rgb(var(--color-border))] hover:border-primary-400',
          disabled && 'cursor-not-allowed opacity-50'
        )}
      >
        <Upload className="mb-3 h-8 w-8 text-[rgb(var(--color-text-secondary))]" />
        <p className="mb-1 text-sm text-[rgb(var(--color-text))]">
          Перетащите файлы сюда
        </p>
        <p className="text-xs text-[rgb(var(--color-text-secondary))]">
          Макс. размер: {formatFileSize(maxSize)}
          {multiple && `, макс. файлов: ${maxFiles}`}
        </p>
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileChange}
          disabled={disabled}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </div>

      {error && <p className="mt-2 text-sm text-danger-600">{error}</p>}

      {selectedFiles.length > 0 && (
        <div className="mt-3 space-y-2">
          {selectedFiles.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center justify-between rounded-lg border border-[rgb(var(--color-border))] p-2"
            >
              <div className="flex items-center gap-2">
                <FileImage className="h-6 w-6 text-[rgb(var(--color-text-secondary))]" />
                <div>
                  <p className="text-sm font-medium text-[rgb(var(--color-text))] truncate max-w-[200px]">
                    {file.name}
                  </p>
                  <p className="text-xs text-[rgb(var(--color-text-secondary))]">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeFile(index)}
                className="h-7 w-7 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
