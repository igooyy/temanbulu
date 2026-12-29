import { useState } from 'react';
import { ChevronDown, HeartHandshake, Lock, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { deletePostRpc, markAdoptedRpc } from '../../lib/supabase';
import { isValidPin } from '../../lib/validators';
import { Button } from '../ui/Button';
import { PinInput } from '../ui/PinInput';

export function ManagePanel({ post, onMarkedAdopted, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [submitting, setSubmitting] = useState(null); // 'adopt' | 'delete' | null

  const isAdopted = post.status === 'adopted';

  const handleRpcResult = (result, action) => {
    if (result === 'ok') {
      setPin('');
      setPinError('');
      setConfirmDelete(false);
      if (action === 'adopt') {
        toast.success('Alhamdulillah! Postingan ditandai Sudah Teradopsi.');
        onMarkedAdopted?.(post.id);
      } else {
        toast.success('Postingan berhasil dihapus.');
        onDeleted?.(post.id);
      }
      return;
    }

    if (result === 'wrong_pin') {
      setPinError('PIN salah. Periksa kembali 4 digit PIN saat posting.');
      toast.error('PIN salah');
      return;
    }

    if (result === 'locked') {
      setPinError('Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
      toast.error('Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
      return;
    }

    if (result === 'not_found') {
      setPinError('Postingan tidak ditemukan atau sudah dihapus.');
      toast.error('Postingan tidak ditemukan');
      return;
    }

    setPinError('Terjadi kendala. Coba lagi beberapa saat.');
  };

  const handleMarkAdopted = async () => {
    setPinError('');
    if (!isValidPin(pin)) {
      setPinError('Masukkan PIN 4 digit angka terlebih dahulu.');
      return;
    }

    setSubmitting('adopt');
    try {
      const result = await markAdoptedRpc(post.id, pin);
      handleRpcResult(result, 'adopt');
    } catch (err) {
      toast.error(err?.message || 'Gagal memperbarui status.');
    } finally {
      setSubmitting(null);
    }
  };

  const handleDelete = async () => {
    setPinError('');
    if (!isValidPin(pin)) {
      setPinError('Masukkan PIN 4 digit angka terlebih dahulu.');
      return;
    }

    setSubmitting('delete');
    try {
      const result = await deletePostRpc(post.id, pin);
      handleRpcResult(result, 'delete');
    } catch (err) {
      toast.error(err?.message || 'Gagal menghapus postingan.');
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]/55 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full min-h-[52px] items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
      >
        <span className="inline-flex items-center gap-2">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Kelola postingan (khusus pengirim)</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-[var(--border-subtle)] px-4 py-4 space-y-4"
          >
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Masukkan 4 digit PIN yang kamu buat saat mengirim postingan ini.
            </p>

            <div className="space-y-2">
              <PinInput
                value={pin}
                onChange={(val) => {
                  setPin(val);
                  if (pinError) setPinError('');
                }}
                idPrefix={`manage-pin-${post.id.slice(0, 6)}`}
                label="PIN pengelola"
                describedBy={pinError ? 'manage-pin-error' : undefined}
                disabled={Boolean(submitting)}
              />
              {pinError && (
                <p id="manage-pin-error" role="alert" className="text-xs font-medium text-[var(--status-darurat-text)]">
                  {pinError}
                </p>
              )}
            </div>

            {!confirmDelete ? (
              <div className="flex flex-wrap items-center gap-2.5">
                {!isAdopted && (
                  <Button
                    variant="teal"
                    size="sm"
                    disabled={Boolean(submitting)}
                    onClick={handleMarkAdopted}
                  >
                    <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                    <span>{submitting === 'adopt' ? 'Menyimpan...' : 'Tandai Sudah Teradopsi'}</span>
                  </Button>
                )}

                <Button
                  variant="danger"
                  size="sm"
                  disabled={Boolean(submitting)}
                  onClick={() => {
                    if (!isValidPin(pin)) {
                      setPinError('Masukkan PIN 4 digit angka terlebih dahulu.');
                      return;
                    }
                    setConfirmDelete(true);
                  }}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Hapus</span>
                </Button>
              </div>
            ) : (
              <div className="rounded-[16px] border border-[var(--status-darurat-border)] bg-[var(--status-darurat-bg)] p-3.5 space-y-3">
                <p className="text-xs font-semibold text-[var(--status-darurat-text)]">
                  Yakin ingin menghapus postingan ini secara permanen?
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={Boolean(submitting)}
                    onClick={handleDelete}
                  >
                    {submitting === 'delete' ? 'Menghapus...' : 'Ya, hapus sekarang'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={Boolean(submitting)}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Batal
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
