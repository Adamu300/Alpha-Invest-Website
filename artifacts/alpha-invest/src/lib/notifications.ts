import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import type { Notification, NotificationKind } from '@/lib/types';

/**
 * In-app notifications are written either by the client for actions the
 * signed-in user just took themselves (e.g. requesting a withdrawal), or by
 * the api-server (via firebase-admin) for events it verifies server-side
 * (deposit credited, withdrawal approved/rejected, profit accrued,
 * referral bonus, investment matured). Never fabricated activity — every
 * notification maps to a real event that already happened.
 */
export async function createNotification(
  uid: string,
  kind: NotificationKind,
  title: string,
  body: string,
) {
  await addDoc(collection(db, 'notifications'), {
    uid,
    kind,
    title,
    body,
    read: false,
    createdAt: serverTimestamp(),
  });
}

export function useNotifications(uid: string | undefined) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'notifications'),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rows: Notification[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          uid: data.uid,
          kind: data.kind,
          title: data.title,
          body: data.body,
          read: data.read ?? false,
          createdAt: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
        };
      });
      setNotifications(rows);
      setLoading(false);
    });

    return unsubscribe;
  }, [uid]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return { notifications, unreadCount, loading };
}

export async function markNotificationRead(id: string) {
  await updateDoc(doc(db, 'notifications', id), { read: true });
}

export async function markAllNotificationsRead(notifications: Notification[]) {
  const unread = notifications.filter((n) => !n.read);
  if (unread.length === 0) return;
  const batch = writeBatch(db);
  unread.forEach((n) => batch.update(doc(db, 'notifications', n.id), { read: true }));
  await batch.commit();
}
