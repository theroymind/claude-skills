import type { Dispatch, SetStateAction } from 'react';
import { uploadFile, type Attachment } from '../api';

const MAX_SIZE = 25 * 1024 * 1024;

export function useAttachmentUpload(
  setAttachments: Dispatch<SetStateAction<Attachment[]>>,
  setError: Dispatch<SetStateAction<string | null>>,
) {
  function patch(id: string, change: Partial<Attachment>) {
    setAttachments((current) => current.map((item) => (item.id === id ? { ...item, ...change } : item)));
  }

  function addFiles(files: FileList) {
    for (const file of Array.from(files)) {
      if (file.size > MAX_SIZE) {
        setError(`${file.name} is larger than 25 MB`);
        continue;
      }
      const id = `${file.name}-${Date.now()}`;
      setAttachments((current) => [...current, { id, name: file.name, size: file.size, progress: 0 }]);
      uploadFile(file, (progress) => patch(id, { progress }))
        .then(({ url }) => patch(id, { url, progress: 1 }))
        .catch(() => patch(id, { error: 'Upload failed' }));
    }
  }

  function removeAt(index: number) {
    setAttachments((current) => current.filter((_, i) => i !== index));
  }

  return { addFiles, removeAt };
}
