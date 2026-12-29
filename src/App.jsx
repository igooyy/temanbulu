import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { hasSupabaseConfig, fetchPostById } from './lib/supabase';
import { useTheme } from './hooks/useTheme';
import { ConfigMissing } from './components/layout/ConfigMissing';
import { Modal } from './components/ui/Modal';
import { PawPattern } from './components/ui/PawPattern';
import { ToastProvider } from './components/ui/ToastProvider';
import { ANIMAL_LABEL } from './data/constants';
import Home from './pages/Home';
import Detail from './pages/Detail';
import Post from './pages/Post';
import NotFound from './pages/NotFound';

const About = lazy(() => import('./pages/About'));
const LazyPostForm = lazy(() =>
  import('./components/features/PostForm').then((mod) => ({ default: mod.PostForm }))
);
const LazyPostDetail = lazy(() =>
  import('./components/features/PostDetail').then((mod) => ({ default: mod.PostDetail }))
);

function RouteFallback() {
  return (
    <div className="p-8 flex items-center justify-center text-sm text-[var(--text-muted)]">
      Memuat...
    </div>
  );
}

function DetailModalRoute({ onClose, onSignal }) {
  const { id } = useParams();
  const location = useLocation();
  const initialPost = location.state?.post || null;
  const [post, setPost] = useState(initialPost);
  const [loading, setLoading] = useState(!initialPost);

  useEffect(() => {
    if (initialPost && initialPost.id === id) {
      setPost(initialPost);
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    fetchPostById(id)
      .then((data) => {
        if (!active) return;
        setPost(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, initialPost]);

  const title = post
    ? `${ANIMAL_LABEL[post.animal_type] ?? 'Hewan'} di ${post.city}`
    : 'Detail Hewan';

  return (
    <Modal isOpen onClose={onClose} title={title} maxWidthClass="max-w-2xl">
      <Suspense fallback={<RouteFallback />}>
        {loading && <RouteFallback />}
        {!loading && !post && (
          <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
            Postingan tidak ditemukan atau sudah dihapus.
          </div>
        )}
        {!loading && post && (
          <LazyPostDetail
            post={post}
            onMarkedAdopted={(postId) => {
              setPost((prev) => (prev ? { ...prev, status: 'adopted' } : prev));
              onSignal({ type: 'adopted', id: postId, ts: Date.now() });
            }}
            onDeleted={(postId) => {
              onSignal({ type: 'deleted', id: postId, ts: Date.now() });
            }}
            onCloseAfterDelete={onClose}
          />
        )}
      </Suspense>
    </Modal>
  );
}

function PostModalRoute({ onClose, onSignal }) {
  const navigate = useNavigate();
  const backgroundLocation = useLocation().state?.backgroundLocation;

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Posting Hewan"
      maxWidthClass="max-w-2xl"
      fullScreenMobile
    >
      <Suspense fallback={<RouteFallback />}>
        <LazyPostForm
          onSuccessViewPost={(newId) => {
            onSignal({ type: 'created', id: newId, ts: Date.now() });
            navigate(`/hewan/${newId}`, {
              replace: true,
              state: backgroundLocation ? { backgroundLocation } : undefined,
            });
          }}
          onDone={() => {
            onSignal({ type: 'created', ts: Date.now() });
            onClose();
          }}
        />
      </Suspense>
    </Modal>
  );
}

function AppRoutes({ isDark, onToggleTheme }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [feedSignal, setFeedSignal] = useState(null);

  const backgroundLocation = location.state?.backgroundLocation;

  const handleCloseModal = () => {
    if (backgroundLocation) {
      navigate(backgroundLocation.pathname + backgroundLocation.search, { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

  return (
    <>
      <PawPattern />

      <Routes location={backgroundLocation || location}>
        <Route
          path="/"
          element={
            <Home
              isDark={isDark}
              onToggleTheme={onToggleTheme}
              feedSignal={feedSignal}
            />
          }
        />
        <Route
          path="/hewan/:id"
          element={<Detail isDark={isDark} onToggleTheme={onToggleTheme} />}
        />
        <Route
          path="/posting"
          element={<Post isDark={isDark} onToggleTheme={onToggleTheme} />}
        />
        <Route
          path="/tentang"
          element={
            <Suspense fallback={<div className="min-h-dvh flex items-center justify-center text-sm text-[var(--text-muted)]">Memuat...</div>}>
              <About isDark={isDark} onToggleTheme={onToggleTheme} />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={<NotFound isDark={isDark} onToggleTheme={onToggleTheme} />}
        />
      </Routes>

      {/* Modal routes opened from feed */}
      {backgroundLocation && (
        <Routes>
          <Route
            path="/hewan/:id"
            element={
              <DetailModalRoute
                onClose={handleCloseModal}
                onSignal={setFeedSignal}
              />
            }
          />
          <Route
            path="/posting"
            element={
              <PostModalRoute
                onClose={handleCloseModal}
                onSignal={setFeedSignal}
              />
            }
          />
        </Routes>
      )}
    </>
  );
}

export default function App() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider isDark={isDark} />
      {hasSupabaseConfig ? (
        <BrowserRouter>
          <AppRoutes isDark={isDark} onToggleTheme={toggleTheme} />
        </BrowserRouter>
      ) : (
        <ConfigMissing isDark={isDark} onToggleTheme={toggleTheme} />
      )}
    </MotionConfig>
  );
}
