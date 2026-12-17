import { useRef, type ChangeEvent } from 'react';
import { toast } from 'sonner';
import { useTaskStore } from '@/store/useTaskStore';

export function downloadBackupJson(): void {
  const payload = useTaskStore.getState().exportData();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `zenquest-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast.success('Backup exported as JSON');
  useTaskStore.getState().announce('Exported ZenQuest backup JSON');
}

export function useJsonImport() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const openPicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const res = useTaskStore.getState().importData(parsed);
      if (res.ok) {
        toast.success(`Imported ${res.count} tasks`);
      } else {
        toast.error(res.error);
      }
    } catch {
      toast.error('Could not parse JSON backup file.');
    }
  };

  return { fileInputRef, openPicker, handleFileChange };
}
