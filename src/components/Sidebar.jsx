import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Cloud, LogIn, Home, Users, PlusCircle } from 'lucide-react';
import { SITE_CONFIG } from '../config/constants';

export default function Sidebar({ isOpen, setIsOpen, isAdmin, isApproved, requireAuthToPost, handleAdminTrigger }) {
    const location = useLocation();

    // Determina si se debe mostrar el botón de Redacción
    const canShowRedaccion = !requireAuthToPost || isApproved;

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex">
            {/* Backdrop */}
            <div 
                className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => setIsOpen(false)}
            ></div>

            {/* Sidebar */}
            <div className="relative w-64 md:w-80 bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-left duration-300 z-50">
                <div className="p-4 flex items-center justify-between border-b border-gray-200">
                    <span className={`font-black text-xl ${SITE_CONFIG.colors.primaryText}`}>
                        {SITE_CONFIG.appName}
                    </span>
                    <button onClick={() => setIsOpen(false)} className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 p-4 flex flex-col gap-2">
                    <Link 
                        to="/" 
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${location.pathname === '/' ? `bg-gray-100 ${SITE_CONFIG.colors.primaryText}` : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                        <Home size={20} />
                        Noticias
                    </Link>
                    
                    <Link 
                        to="/clima" 
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${location.pathname === '/clima' ? `bg-gray-100 ${SITE_CONFIG.colors.primaryText}` : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                        <Cloud size={20} />
                        Clima
                    </Link>

                    {canShowRedaccion && (
                        <Link 
                            to="/redaccion" 
                            onClick={() => setIsOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${location.pathname === '/redaccion' ? `bg-gray-100 ${SITE_CONFIG.colors.primaryText}` : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            <PlusCircle size={20} />
                            Redacción
                        </Link>
                    )}

                    {isAdmin && (
                        <Link 
                            to="/admin/usuarios" 
                            onClick={() => setIsOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${location.pathname === '/admin/usuarios' ? `bg-gray-100 ${SITE_CONFIG.colors.primaryText}` : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            <Users size={20} />
                            Gestión de Usuarios
                        </Link>
                    )}
                </nav>

                <div className="p-4 border-t border-gray-200">
                    <button 
                        onClick={(e) => {
                            setIsOpen(false);
                            handleAdminTrigger(e);
                        }}
                        className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${isAdmin ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}
                    >
                        <LogIn size={20} />
                        {isAdmin ? 'Cerrar Sesión' : 'Iniciar Sesión / Registro'}
                    </button>
                </div>
            </div>
        </div>
    );
}
