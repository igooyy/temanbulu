import { useCallback, useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '../config';
import { fetchPosts, hasSupabaseConfig } from '../lib/supabase';

export function usePosts({ search, animalType, status }) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(hasSupabaseConfig);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const requestSeq = useRef(0);

  const loadPage = useCallback(
    async (pageIndex, append = false) => {
      if (!hasSupabaseConfig) {
        setLoading(false);
        return;
      }
      const seq = ++requestSeq.current;
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const result = await fetchPosts({
          search,
          animalType,
          status,
          page: pageIndex,
          pageSize: SITE_CONFIG.pageSize,
        });

        if (seq !== requestSeq.current) return;

        setPosts((prev) => {
          if (!append) return result.items;
          const seen = new Set(prev.map((item) => item.id));
          return [...prev, ...result.items.filter((item) => !seen.has(item.id))];
        });
        setPage(pageIndex);
        setHasMore(result.hasMore);
        setError(null);
      } catch (err) {
        if (seq !== requestSeq.current) return;
        setError(err?.message || 'Gagal memuat daftar hewan.');
      } finally {
        if (seq === requestSeq.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [search, animalType, status]
  );

  useEffect(() => {
    loadPage(0, false);
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      loadPage(page + 1, true);
    }
  }, [loadPage, loadingMore, hasMore, page]);

  const retry = useCallback(() => {
    loadPage(0, false);
  }, [loadPage]);

  const updatePostLocal = useCallback((id, updater) => {
    setPosts((prev) => prev.map((post) => (post.id === id ? updater(post) : post)));
  }, []);

  const removePostLocal = useCallback((id) => {
    setPosts((prev) => prev.filter((post) => post.id !== id));
  }, []);

  return {
    posts,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    retry,
    refreshPosts: retry,
    updatePostLocal,
    removePostLocal,
  };
}
