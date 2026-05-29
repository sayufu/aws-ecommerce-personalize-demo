import { useEffect, useState } from 'react';
import { getCurrentUser } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';

interface Session {
  userId: string | null;
  loading: boolean;
}

export function useSession(): Session {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const refresh = () => {
      getCurrentUser()
        .then(u => setUserId(u.signInDetails?.loginId ?? u.username))
        .catch(() => setUserId(null))
        .finally(() => setLoading(false));
    };

    refresh();
    return Hub.listen('auth', ({ payload }) => {
      if (payload.event === 'signedIn' || payload.event === 'signedOut') refresh();
    });
  }, []);

  return { userId, loading };
}
