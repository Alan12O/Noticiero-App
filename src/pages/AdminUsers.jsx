import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, CheckCircle, Clock, XCircle, Loader2 } from 'lucide-react';
import { getFirestore, collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { SITE_CONFIG } from '../config/constants';

export default function AdminUsers({ isAdmin }) {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAdmin) {
            navigate('/');
            return;
        }

        const fetchUsers = async () => {
            const db = getFirestore();
            try {
                const snapshot = await getDocs(collection(db, 'users'));
                const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                // Sort users: pending first, then others
                usersData.sort((a, b) => {
                    if (a.status === 'pending' && b.status !== 'pending') return -1;
                    if (a.status !== 'pending' && b.status === 'pending') return 1;
                    return (b.createdAt || 0) - (a.createdAt || 0);
                });
                setUsers(usersData);
            } catch (err) {
                console.error("Error fetching users:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [isAdmin, navigate]);

    const handleUpdateStatus = async (userId, newStatus) => {
        const db = getFirestore();
        try {
            await updateDoc(doc(db, 'users', userId), {
                status: newStatus
            });
            setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: newStatus } : u));
        } catch (err) {
            console.error("Error updating status:", err);
            alert("No se pudo actualizar el estado del usuario.");
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
                <Loader2 size={48} className={`animate-spin ${SITE_CONFIG.colors.primaryText}`} />
                <p className="mt-4 text-gray-500 font-medium">Cargando usuarios...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
                <div className={`${SITE_CONFIG.colors.primaryBg} p-8 text-white flex items-center gap-4`}>
                    <Users size={32} />
                    <h1 className="text-3xl font-black">Gestión de Usuarios</h1>
                </div>

                <div className="p-8">
                    {users.length === 0 ? (
                        <p className="text-gray-500 italic text-center">No hay usuarios registrados.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 text-gray-500 text-sm uppercase font-bold border-b border-gray-200">
                                        <th className="p-4 rounded-tl-lg">Usuario (Email)</th>
                                        <th className="p-4">Rol</th>
                                        <th className="p-4">Estado</th>
                                        <th className="p-4 text-right rounded-tr-lg">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(user => (
                                        <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                            <td className="p-4 font-medium text-gray-800">{user.email}</td>
                                            <td className="p-4 text-gray-500">
                                                {user.role === 'admin' ? (
                                                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold uppercase">Admin</span>
                                                ) : (
                                                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold uppercase">User</span>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                {user.status === 'pending' && (
                                                    <span className="flex items-center gap-1 text-orange-500 font-bold text-sm bg-orange-50 px-2 py-1 rounded-lg w-fit">
                                                        <Clock size={16} /> Pendiente
                                                    </span>
                                                )}
                                                {user.status === 'approved' && (
                                                    <span className="flex items-center gap-1 text-green-500 font-bold text-sm bg-green-50 px-2 py-1 rounded-lg w-fit">
                                                        <CheckCircle size={16} /> Aprobado
                                                    </span>
                                                )}
                                                {user.status === 'rejected' && (
                                                    <span className="flex items-center gap-1 text-red-500 font-bold text-sm bg-red-50 px-2 py-1 rounded-lg w-fit">
                                                        <XCircle size={16} /> Rechazado
                                                    </span>
                                                )}
                                            </td>
                                            <td className="p-4 text-right">
                                                {user.role !== 'admin' && (
                                                    <div className="flex justify-end gap-2">
                                                        {user.status !== 'approved' && (
                                                            <button 
                                                                onClick={() => handleUpdateStatus(user.id, 'approved')}
                                                                className="p-2 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg transition-colors font-bold text-sm flex items-center gap-1"
                                                            >
                                                                <CheckCircle size={14} /> Aprobar
                                                            </button>
                                                        )}
                                                        {user.status !== 'rejected' && (
                                                            <button 
                                                                onClick={() => handleUpdateStatus(user.id, 'rejected')}
                                                                className="p-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors font-bold text-sm flex items-center gap-1"
                                                            >
                                                                <XCircle size={14} /> Rechazar
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
