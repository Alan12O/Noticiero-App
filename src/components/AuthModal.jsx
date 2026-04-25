import React, { useState } from 'react';
import { Lock, X, Mail, KeyRound, UserPlus, LogIn, AlertCircle } from 'lucide-react';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, collection, getDocs, query, limit } from 'firebase/firestore';
import { SITE_CONFIG } from '../config/constants';

export default function AuthModal({
    showAuthModal,
    setShowAuthModal,
    showNotification,
    isMaintenanceMode = false
}) {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [authError, setAuthError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!showAuthModal) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setAuthError('');
        setIsLoading(true);

        const auth = getAuth();
        const db = getFirestore();

        if (isLogin) {
            // --- INICIO DE SESIÓN ---
            try {
                const userCred = await signInWithEmailAndPassword(auth, email, password);
                
                // Verificar si el documento del usuario aún existe en la base de datos (Firestore)
                // por si fue borrado manualmente
                const { getDoc } = await import('firebase/firestore');
                const userDocRef = doc(db, 'users', userCred.user.uid);
                const userDocSnap = await getDoc(userDocRef);
                
                if (!userDocSnap.exists()) {
                    // Si el usuario existe en Auth pero fue borrado de la base de datos, lo recreamos
                    await setDoc(userDocRef, {
                        email: userCred.user.email,
                        role: 'user', // Por seguridad se recrea como usuario normal
                        status: 'pending',
                        createdAt: Date.now()
                    });
                }

                setShowAuthModal(false);
                showNotification("Sesión iniciada correctamente");
            } catch (error) {
                console.error("Error al iniciar sesión:", error.code, error.message);
                if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
                    setAuthError('Correo o contraseña incorrectos.');
                } else if (error.code === 'auth/too-many-requests') {
                    setAuthError('Demasiados intentos. Espera unos minutos e intenta de nuevo.');
                } else {
                    setAuthError(`Error al iniciar sesión: ${error.message}`);
                }
            } finally {
                setIsLoading(false);
            }
        } else {
            // --- REGISTRO: PASO 1 — Crear cuenta en Firebase Auth ---
            let newUser = null;
            try {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                newUser = userCredential.user;
            } catch (error) {
                console.error("Error al crear cuenta:", error.code, error.message);
                if (error.code === 'auth/email-already-in-use') {
                    setAuthError('Este correo ya está registrado. Intenta iniciar sesión.');
                } else if (error.code === 'auth/weak-password') {
                    setAuthError('La contraseña debe tener al menos 6 caracteres.');
                } else if (error.code === 'auth/invalid-email') {
                    setAuthError('El correo electrónico no es válido.');
                } else {
                    setAuthError(`No se pudo crear la cuenta: ${error.message}`);
                }
                setIsLoading(false);
                return; // Detener aquí, no continuar
            }

            // --- REGISTRO: PASO 2 — Guardar perfil en Firestore ---
            // Si esto falla por reglas de seguridad, la cuenta de Auth ya fue creada.
            // El usuario podrá iniciar sesión pero necesitará que el admin apruebe su cuenta.
            let isFirstUser = false;
            try {
                // Verificar si es la PRIMERA cuenta en toda la plataforma
                const usersRef = collection(db, 'users');
                const usersSnapshot = await getDocs(query(usersRef, limit(1)));
                isFirstUser = usersSnapshot.empty;

                await setDoc(doc(db, 'users', newUser.uid), {
                    email: newUser.email,
                    role: isFirstUser ? 'admin' : 'user',
                    status: isFirstUser ? 'approved' : 'pending',
                    createdAt: Date.now()
                });
            } catch (firestoreError) {
                // El perfil no se guardó, pero la cuenta SÍ existe.
                // El admin deberá crear el documento manualmente desde la consola.
                console.warn("Cuenta creada, pero no se pudo guardar el perfil en Firestore:", firestoreError.code);
                console.warn("El admin debe crear manualmente el documento en Firestore > users > " + newUser.uid);
            }

            // En cualquier caso (con o sin error de Firestore), la cuenta fue creada.
            setShowAuthModal(false);
            if (isFirstUser) {
                showNotification("¡Bienvenido! Al ser el primer usuario, tienes privilegios de Administrador.");
            } else {
                showNotification("¡Cuenta creada! Un administrador revisará tu solicitud para aprobar la publicación.");
            }
            setIsLoading(false);
        }
    };

    return (
        <div className={`fixed inset-0 bg-black/${isMaintenanceMode ? '80' : '60'} backdrop-blur-sm z-50 flex items-center justify-center p-4`}>
            <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-sm animate-in zoom-in-95 duration-200 relative">
                {!isMaintenanceMode && (
                    <button 
                        onClick={() => setShowAuthModal(false)} 
                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X size={24} />
                    </button>
                )}
                
                <div className="flex flex-col items-center mb-6">
                    <div className={`p-3 rounded-full ${SITE_CONFIG.colors.primaryBg} text-white mb-3`}>
                        {isLogin ? <LogIn size={24} /> : <UserPlus size={24} />}
                    </div>
                    <h3 className={`text-xl font-bold ${SITE_CONFIG.colors.primaryText}`}>
                        {isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}
                    </h3>
                    <p className="text-sm text-gray-500 text-center mt-2">
                        {isLogin 
                            ? 'Accede para publicar y editar tus noticias' 
                            : 'Regístrate para poder publicar noticias (requiere aprobación)'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="relative">
                        <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full pl-10 p-3 border border-gray-200 rounded-lg outline-none focus:border-blue-500 transition-colors"
                            placeholder="Correo electrónico"
                            required
                        />
                    </div>
                    
                    <div className="relative">
                        <KeyRound className="absolute left-3 top-3 text-gray-400" size={20} />
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-10 p-3 border border-gray-200 rounded-lg outline-none focus:border-blue-500 transition-colors"
                            placeholder="Contraseña"
                            required
                            minLength={6}
                        />
                    </div>

                    {authError && (
                        <div className="flex items-start gap-2 text-red-500 bg-red-50 p-3 rounded-lg text-sm">
                            <AlertCircle size={16} className="mt-0.5 shrink-0" />
                            <p>{authError}</p>
                        </div>
                    )}

                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className={`w-full ${SITE_CONFIG.colors.primaryBg} text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50`}
                    >
                        {isLoading ? 'Cargando...' : isLogin ? 'Entrar' : 'Registrarse'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm">
                    <span className="text-gray-500">
                        {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
                    </span>
                    <button 
                        type="button"
                        onClick={() => { setIsLogin(!isLogin); setAuthError(''); }}
                        className={`ml-2 font-bold ${SITE_CONFIG.colors.primaryText} hover:underline`}
                    >
                        {isLogin ? 'Regístrate' : 'Inicia Sesión'}
                    </button>
                </div>
            </div>
        </div>
    );
}
