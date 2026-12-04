export interface FilePreviewItem {
  file: File;
  name: string;
  sizeLabel: string;
  isImage: boolean;
  previewUrl: string | null;
}

const IMAGE_EXT_REGEX = /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i;

export function isImageFile(file: File): boolean {
  return (file.type ?? '').startsWith('image/') || IMAGE_EXT_REGEX.test(file.name ?? '');
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function revokeFilePreviewUrls(items: FilePreviewItem[]): void {
  if (typeof URL === 'undefined' || typeof URL.revokeObjectURL !== 'function') return;
  for (const item of items) {
    if (item.previewUrl) {
      URL.revokeObjectURL(item.previewUrl);
    }
  }
}

export function buildFilePreviewItems(
  files: File[],
  previousItems: FilePreviewItem[] = []
): FilePreviewItem[] {
  const prevByFile = new Map(previousItems.map(item => [item.file, item]));
  const nextSet = new Set(files);

  for (const prev of previousItems) {
    if (!nextSet.has(prev.file) && prev.previewUrl) {
      revokeFilePreviewUrls([prev]);
    }
  }

  const canCreateObjectUrl =
    typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';

  return files.map(file => {
    const existing = prevByFile.get(file);
    if (existing) return existing;

    const image = isImageFile(file);
    let previewUrl: string | null = null;
    if (image && canCreateObjectUrl) {
      try {
        previewUrl = URL.createObjectURL(file);
      } catch {
        previewUrl = null;
      }
    }

    return {
      file,
      name: file.name,
      sizeLabel: formatFileSize(file.size),
      isImage: image,
      previewUrl,
    };
  });
}
