import { MediaUploader } from '../MediaUploader';

interface DefectFormStep4Props {
  files: File[];
  onFilesChange: (files: File[]) => void;
}

export function DefectFormStep4({ files: _files, onFilesChange }: DefectFormStep4Props) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-4 text-lg font-semibold text-[rgb(var(--color-text))]">
          Фото и видео
        </h3>
        <p className="mb-4 text-sm text-[rgb(var(--color-text-secondary))]">
          Добавьте фотографии или видео дефекта для документирования. Рекомендуется
          прикрепить минимум одно фото.
        </p>

        <MediaUploader onFilesSelected={onFilesChange} maxFiles={10} />
      </div>
    </div>
  );
}
