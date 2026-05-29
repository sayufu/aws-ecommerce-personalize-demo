import { useEffect, useState } from 'react';
import { getCurrentUser } from 'aws-amplify/auth';

interface Session {
  userId: string | null;
  loading: boolean;
}

export function useSession(): Session {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then(u => setUserId(u.signInDetails?.loginId ?? u.username))
      .catch(() => setUserId(null))
      .finally(() => setLoading(false));
  }, []);

  return { userId, loading };
}
