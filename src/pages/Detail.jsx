import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { fetchPostById } from '../lib/supabase';
import { PostDetail } from '../components/features/PostDetail';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Button } from '../components/ui/Button';
import { CatMascot } from '../components/ui/Mascot';

export default function Detail({ isDark, onToggleTheme }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchPostById(id)
      .then((data) => {
        if (!active) return;
        setPost(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Gagal memuat info hewan.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="min-h-dvh flex flex-col">
      <Header isDark={isDark} onToggleTheme={onToggleTheme} />

      <main className="flex-1 mx-auto w-full max-w-2xl px-4 sm:px-6 pt-5 pb-16 space-y-4">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke beranda</span>
        </Link>

        {loading && (
          <div className="rounded-[26px] bg-[var(--bg-surface)] shadow-card p-6 space-y-4">
            <div className="aspect-[4/3] w-full rounded-[20px] skeleton-box" />
            <div className="h-6 w-32 rounded-full skeleton-box" />
            <div className="h-8 w-2/3 rounded-lg skeleton-box" />
            <div className="h-12 w-full rounded-[16px] skeleton-box" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-[26px] bg-[var(--bg-surface)] shadow-card p-8 text-center space-y-4">
            <div className="flex justify-center">
              <CatMascot className="w-24 h-24" mood="curious" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Gagal memuat postingan
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">{error}</p>
            <Button onClick={() => navigate('/')}>Kembali ke beranda</Button>
          </div>
        )}

        {!loading && !error && !post && (
          <div className="rounded-[26px] bg-[var(--bg-surface)] shadow-card p-8 text-center space-y-4">
            <div className="flex justify-center">
              <CatMascot className="w-24 h-24" mood="sleepy" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Postingan tidak ditemukan
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Mungkin postingan ini sudah dihapus pengirimnya atau disembunyikan setelah laporan warga.
            </p>
            <Button onClick={() => navigate('/')}>Lihat hewan lain</Button>
          </div>
        )}

        {!loading && !error && post && (
          <article className="rounded-[26px] bg-[var(--bg-surface)] shadow-card overflow-hidden">
            <PostDetail
              post={post}
              onMarkedAdopted={() => setPost((prev) => (prev ? { ...prev, status: 'adopted' } : prev))}
              onDeleted={() => navigate('/', { replace: true })}
            />
          </article>
        )}
      </main>

      <Footer />
    </div>
  );
}
