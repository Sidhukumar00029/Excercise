import { useState, useEffect } from 'react';
import { fetchTasks } from '../api';

const SEARCH_DEBOUNCE_MS = 300;

export function useTasks(query, status, page, pageSize) {
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const timer = setTimeout(() => {
      fetchTasks({ query, status, page, pageSize })
        .then((data) => {
          if (cancelled) return;
          setTasks(data.items);
          setTotal(data.total);
          setLoading(false);
        })
        .catch((err) => {
          if (cancelled) return;
          setError(err.message);
          setLoading(false);
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, status, page, pageSize]);

  return { tasks, total, loading, error };
}
