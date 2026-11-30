// CapiCafe — conexión con Firebase (Firestore + sesión anónima).
// Expone window.CapiCloud = { publicar(payload, idExistente), leer(id) }.
// Se carga como módulo; los demás scripts esperan el evento "capicloud".
(async () => {
    try {
        const V = '13.4.0';
        const base = 'https://www.gstatic.com/firebasejs/' + V + '/';
        const [appM, authM, fsM] = await Promise.all([
            import(base + 'firebase-app.js'),
            import(base + 'firebase-auth.js'),
            import(base + 'firebase-firestore.js')
        ]);

        const app = appM.initializeApp(window.FIREBASE_CONFIG);
        const db = fsM.getFirestore(app);
        let auth = null;

        function generarId() {
            const abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
            const bytes = new Uint8Array(10);
            crypto.getRandomValues(bytes);
            return Array.from(bytes, b => abc[b % abc.length]).join('');
        }

        async function usuario() {
            if (!auth) auth = authM.getAuth(app);
            await auth.authStateReady();
            if (!auth.currentUser) await authM.signInAnonymously(auth);
            return auth.currentUser;
        }

        window.CapiCloud = {
            // payload: texto ya comprimido (LZString). Devuelve el id del menú.
            async publicar(payload, idExistente) {
                const user = await usuario();
                const id = idExistente || generarId();
                await fsM.setDoc(fsM.doc(db, 'menus', id), {
                    owner: user.uid,
                    payload: payload,
                    updatedAt: fsM.serverTimestamp()
                });
                return id;
            },
            // Lectura pública (no requiere sesión). Devuelve el objeto del menú o null.
            async leer(id) {
                const snap = await fsM.getDoc(fsM.doc(db, 'menus', id));
                if (!snap.exists()) return null;
                const texto = window.LZString.decompressFromBase64(snap.data().payload);
                return JSON.parse(texto);
            }
        };
        window.dispatchEvent(new Event('capicloud'));
    } catch (e) {
        window.CapiCloudError = e;
        window.dispatchEvent(new Event('capicloud-error'));
    }
})();
