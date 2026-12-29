let db = null;

async function getDb() {
  if (db) return db;
  const { getFirestore } = await import('firebase/firestore');
  const { getApp } = await import('firebase/app');
  db = getFirestore(getApp());
  return db;
}

async function docRef(path) {
  const firestore = await getDb();
  const { doc } = await import('firebase/firestore');
  return doc(firestore, path);
}

async function collectionRef(path) {
  const firestore = await getDb();
  const { collection } = await import('firebase/firestore');
  return collection(firestore, path);
}

export function createFirestoreStorage(userId) {
  const basePath = `users/${userId}`;

  return {
    async saveProject(name, project) {
      const { setDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/projects/${name}`);
      await setDoc(ref, project);
    },

    async loadProject(name) {
      const { getDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/projects/${name}`);
      const snap = await getDoc(ref);
      return snap.exists() ? snap.data() : null;
    },

    async deleteProject(name) {
      const { deleteDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/projects/${name}`);
      await deleteDoc(ref);
    },

    async listProjects() {
      const { getDocs } = await import('firebase/firestore');
      const col = await collectionRef(`${basePath}/projects`);
      const snap = await getDocs(col);
      return snap.docs.map(d => d.id);
    },

    async saveStockList(name, stockList) {
      const { setDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/stockLists/${name}`);
      await setDoc(ref, stockList);
    },

    async loadStockList(name) {
      const { getDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/stockLists/${name}`);
      const snap = await getDoc(ref);
      return snap.exists() ? snap.data() : null;
    },

    async deleteStockList(name) {
      const { deleteDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/stockLists/${name}`);
      await deleteDoc(ref);
    },

    async listStockLists() {
      const { getDocs } = await import('firebase/firestore');
      const col = await collectionRef(`${basePath}/stockLists`);
      const snap = await getDocs(col);
      return snap.docs.map(d => d.id);
    },

    async saveLibrary(library) {
      if (!library || typeof library.name !== 'string' || library.name.trim() === '') {
        throw new Error('library.name is required');
      }
      const { setDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/libraries/${library.name}`);
      await setDoc(ref, library);
    },

    async loadLibrary(name) {
      const { getDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/libraries/${name}`);
      const snap = await getDoc(ref);
      return snap.exists() ? snap.data() : null;
    },

    async deleteLibrary(name) {
      const { deleteDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/libraries/${name}`);
      await deleteDoc(ref);
    },

    async listLibraries() {
      const { getDocs } = await import('firebase/firestore');
      const col = await collectionRef(`${basePath}/libraries`);
      const snap = await getDocs(col);
      return snap.docs.map(d => d.id);
    },

    async saveStock(stock) {
      if (!stock || stock.id == null) throw new Error('stock.id is required');
      const { setDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/stocks/${stock.id}`);
      await setDoc(ref, stock);
    },

    async loadStock(id) {
      const { getDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/stocks/${id}`);
      const snap = await getDoc(ref);
      return snap.exists() ? snap.data() : null;
    },

    async deleteStock(id) {
      const { deleteDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/stocks/${id}`);
      await deleteDoc(ref);
    },

    async listStocks() {
      const { getDocs } = await import('firebase/firestore');
      const col = await collectionRef(`${basePath}/stocks`);
      const snap = await getDocs(col);
      return snap.docs.map(d => d.id);
    },

    async saveConstraints(constraints) {
      const { setDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/constraints/settings`);
      await setDoc(ref, constraints);
    },

    async loadConstraints() {
      const { getDoc } = await import('firebase/firestore');
      const ref = await docRef(`${basePath}/constraints/settings`);
      const snap = await getDoc(ref);
      return snap.exists() ? snap.data() : null;
    },
  };
}
