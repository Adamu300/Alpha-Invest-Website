import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import type { ContactMessage } from '@/lib/types';

/** Submits the public Contact page form. Visible to admins in the dashboard. */
export async function submitContactMessage(params: {
  uid: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  await addDoc(collection(db, 'contactMessages'), {
    ...params,
    status: 'open',
    createdAt: serverTimestamp(),
  });
}

export function useContactMessages() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rows: ContactMessage[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          uid: data.uid ?? null,
          name: data.name,
          email: data.email,
          subject: data.subject,
          message: data.message,
          status: data.status ?? 'open',
          createdAt: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
        };
      });
      setMessages(rows);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return { messages, loading };
}

export async function markContactMessageResolved(id: string) {
  await updateDoc(doc(db, 'contactMessages', id), { status: 'resolved' });
}
