'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '../../lib/auth-client';
import { ConfirmModal } from '../../components/ConfirmModal';

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!session) router.replace('/login');
  }, [isPending, session, router]);

  const onLogout = async () => {
    setLogoutBusy(true);
    try {
      const { error } = await authClient.signOut({
        fetchOptions: {
          onSuccess: () => router.push('/login'),
        },
      });
      if (!error) setConfirmOpen(false);
    } catch (e) {
      // Intentionally swallow UI error messages
    } finally {
      setLogoutBusy(false);
    }
  };

  if (isPending) {
    return (
      <div className="dashboard-page">
        <p className="muted">Loading session…</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="dashboard-page">
        <p className="muted">Redirecting to sign in…</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <h1>Dashboard</h1>
      <p className="muted">Protected route — session from Better Auth.</p>


      <button
        type="button"
        className="btn btn-primary"
        style={{ marginTop: 20, maxWidth: 200 }}
        onClick={() => setConfirmOpen(true)}
      >
        Log out
      </button>
      <pre className="dashboard-pre"><p>{JSON.stringify(session, null, 2)}</p></pre>

      <ConfirmModal
        open={confirmOpen}
        title="Log out?"
        description="Are you sure you want to log out?"
        confirmText="Log out"
        cancelText="Cancel"
        confirmVariant="danger"
        busy={logoutBusy}
        error={null}
        onCancel={() => (logoutBusy ? null : setConfirmOpen(false))}
        onConfirm={onLogout}
      />
    </div>
  );
}
