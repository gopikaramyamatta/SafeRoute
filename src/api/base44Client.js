// -----------------------------------------------------------------------------
// Real-time Firebase backend for SafeRoute AI.
//
// This replaces the old localStorage mock with a genuine Firebase Auth +
// Firestore backend, while keeping the exact same shape of API the rest of
// the app already talks to (`base44.auth.*` and `base44.entities.<Entity>.*`)
// so no page code had to change.
//
// Data model in Firestore:
//   users/{uid}                              -> profile doc (role, name, etc.)
//   users/{uid}/EmergencyContact/{id}
//   users/{uid}/EmergencyEvent/{id}
//   users/{uid}/Notification/{id}
//   users/{uid}/TripHistory/{id}
//   users/{uid}/UserSettings/{id}
//
// Every signed-in user only ever reads/writes documents nested under their
// own `users/{uid}` doc, so per-user data isolation falls out of the
// structure itself (pair this with matching Firestore security rules,
// see firestore.rules.example).
//
// Every entity also exposes `.subscribe(callback, { sort })` which wires up
// a live `onSnapshot` listener — used by pages that want real-time updates
// (e.g. the Emergency Center watching an active SOS event, or the dashboard
// notification feed) instead of a one-off fetch.
// -----------------------------------------------------------------------------
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, firebaseEnabled } from '@/lib/firebase';

function assertConfigured() {
  if (!firebaseEnabled) {
    throw new Error(
      'Firebase is not configured. Copy .env.example to .env and fill in your ' +
        'Firebase project credentials (see src/lib/firebase.js for details).'
    );
  }
}

// Resolves once Firebase has told us whether a user is already signed in,
// so `auth.me()` on page load doesn't race the SDK's async rehydration.
let authReadyResolve;
const authReady = new Promise((resolve) => {
  authReadyResolve = resolve;
});
let currentFirebaseUser = null;

if (firebaseEnabled) {
  onAuthStateChanged(auth, (fbUser) => {
    currentFirebaseUser = fbUser;
    authReadyResolve();
  });
}

async function fetchProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: uid, ...snap.data() } : null;
}

function userCollection(entityName) {
  if (!currentFirebaseUser) throw new Error('Not logged in');
  return collection(db, 'users', currentFirebaseUser.uid, entityName);
}

function snapToRecord(docSnap) {
  const data = docSnap.data();
  return {
    id: docSnap.id,
    ...data,
    created_date: data.created_date?.toDate?.().toISOString?.() || data.created_date || null,
  };
}

function buildQuery(entityName, { sort, filters } = {}) {
  const col = userCollection(entityName);
  const clauses = [];
  if (filters) {
    Object.entries(filters).forEach(([field, value]) => {
      clauses.push(where(field, '==', value));
    });
  }
  if (sort) {
    const desc = sort.startsWith('-');
    const field = desc ? sort.slice(1) : sort;
    clauses.push(orderBy(field, desc ? 'desc' : 'asc'));
  }
  return clauses.length ? query(col, ...clauses) : col;
}

function makeEntity(entityName) {
  return {
    async list(sort) {
      assertConfigured();
      const snap = await getDocs(buildQuery(entityName, { sort }));
      return snap.docs.map(snapToRecord);
    },

    async filter(filters = {}, sort) {
      assertConfigured();
      const snap = await getDocs(buildQuery(entityName, { sort, filters }));
      return snap.docs.map(snapToRecord);
    },

    async get(id) {
      assertConfigured();
      const snap = await getDoc(doc(userCollection(entityName), id));
      return snap.exists() ? snapToRecord(snap) : null;
    },

    async create(data) {
      assertConfigured();
      const ref = await addDoc(userCollection(entityName), {
        ...data,
        created_date: serverTimestamp(),
      });
      const snap = await getDoc(ref);
      return snapToRecord(snap);
    },

    async update(id, data) {
      assertConfigured();
      const ref = doc(userCollection(entityName), id);
      await updateDoc(ref, data);
      const snap = await getDoc(ref);
      return snapToRecord(snap);
    },

    async delete(id) {
      assertConfigured();
      await deleteDoc(doc(userCollection(entityName), id));
      return true;
    },

    /**
     * Live subscription — real-time updates via Firestore's onSnapshot.
     * Returns an unsubscribe function; call it in a useEffect cleanup.
     *
     *   useEffect(() => {
     *     const unsub = base44.entities.Notification.subscribe(setItems, { sort: '-created_date' });
     *     return unsub;
     *   }, []);
     */
    subscribe(callback, { sort, filters } = {}) {
      assertConfigured();
      if (!currentFirebaseUser) {
        callback([]);
        return () => {};
      }
      const q = buildQuery(entityName, { sort, filters });
      return onSnapshot(q, (snap) => {
        callback(snap.docs.map(snapToRecord));
      });
    },
  };
}

const authApi = {
  async me() {
    if (!firebaseEnabled) return null;
    await authReady;
    if (!currentFirebaseUser) return null;
    const profile = await fetchProfile(currentFirebaseUser.uid);
    return {
      id: currentFirebaseUser.uid,
      email: currentFirebaseUser.email,
      full_name: currentFirebaseUser.displayName || profile?.full_name || '',
      role: profile?.role || 'user',
      ...profile,
    };
  },

  async login({ email, password }) {
    assertConfigured();
    if (!email || !password) throw new Error('Email and password are required');
    const cred = await signInWithEmailAndPassword(auth, email, password);
    currentFirebaseUser = cred.user;
    const profile = await fetchProfile(cred.user.uid);
    return {
      id: cred.user.uid,
      email: cred.user.email,
      full_name: cred.user.displayName || profile?.full_name || '',
      role: profile?.role || 'user',
      ...profile,
    };
  },

  async register({ name, email, password }) {
    assertConfigured();
    if (!name || !email || !password) throw new Error('All fields are required');
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    const profile = { full_name: name, email, role: 'user' };
    await setDoc(doc(db, 'users', cred.user.uid), profile);
    currentFirebaseUser = cred.user;
    return { id: cred.user.uid, ...profile };
  },

  async updateMyUserData(data) {
    assertConfigured();
    if (!currentFirebaseUser) throw new Error('Not logged in');
    await setDoc(doc(db, 'users', currentFirebaseUser.uid), data, { merge: true });
    if (data.full_name) {
      await updateProfile(currentFirebaseUser, { displayName: data.full_name });
    }
    return fetchProfile(currentFirebaseUser.uid);
  },

  logout(redirectTo = '/') {
    if (firebaseEnabled) signOut(auth);
    window.location.href = redirectTo;
  },
};

export const base44 = {
  auth: authApi,
  entities: {
    EmergencyContact: makeEntity('EmergencyContact'),
    EmergencyEvent: makeEntity('EmergencyEvent'),
    Notification: makeEntity('Notification'),
    TripHistory: makeEntity('TripHistory'),
    UserSettings: makeEntity('UserSettings'),
  },
};
