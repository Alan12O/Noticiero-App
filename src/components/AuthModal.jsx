import React, { useState } from 'react';
import { Lock, X, Mail, KeyRound, UserPlus, LogIn, AlertCircle } from 'lucide-react';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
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

        try {
            if (isLogin) {
                // Iniciar Sesión
                await signInWithEmailAndPassword(auth, email, password);
                setShowAuthModal(false);
                showNotification("Sesión iniciada correctamente");
            } else {
                // Registrarse
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;
                
                // Guardar datos en Firestore
                await setDoc(doc(db, 'users', user.uid), {
                    email: user.email,
                    role: 'user',
                    status: 'pending', // Requiere aprobación del admin
                    createdAt: Date.now()
                });
                
                setShowAuthModal(false);
                showNotification("Registro exitoso. Espera la aprobación de un administrador para publicar.");
            }
        } catch (error) {
            console.error("Error de autenticación completo:", error);
            
            // Si el error es de permisos de Firestore, el registro en Auth SÍ funcionó.
            // Esto pasa cuando es el primer usuario y las reglas bloquean la escritura.
            if (error.code === 'permission-denied') {
                setShowAuthModal(false);
                showNotification("Registro exitoso. Espera la aprobación de un administrador para publicar.");
                setIsLoading(false);
                return;
            }

            if (error.code === 'auth/email-already-in-use') setAuthError('Este correo ya está registrado.');
            else if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') setAuthError('Credenciales incorrectas.');
            else if (error.code === 'auth/weak-password') setAuthError('La contraseña debe tener al menos 6 caracteres.');
            else setAuthError(`Error: ${error.message}`);
        } finally {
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
