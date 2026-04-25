import React, { useEffect, useState } from 'react';
import { CloudRain, Sun, Cloud, Wind, Droplets, Thermometer, Loader2 } from 'lucide-react';
import { SITE_CONFIG } from '../config/constants';

export default function Weather() {
    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                // Coordenadas aproximadas de Zacatecas
                const lat = 22.7667;
                const lon = -102.5833;
                const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=America%2FMexico_City`;
                
                const response = await fetch(url);
                if (!response.ok) throw new Error("Error obteniendo el clima");
                const data = await response.json();
                setWeatherData(data);
            } catch (err) {
                console.error("Clima error:", err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchWeather();
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
                <Loader2 size={48} className={`animate-spin ${SITE_CONFIG.colors.primaryText}`} />
                <p className="mt-4 text-gray-500 font-medium">Cargando pronóstico...</p>
            </div>
        );
    }

    if (error || !weatherData) {
        return (
            <div className="text-center mt-20 p-8 bg-red-50 rounded-xl text-red-600 max-w-lg mx-auto">
                <CloudRain size={48} className="mx-auto mb-4" />
                <h2 className="text-xl font-bold">Error obteniendo el clima</h2>
                <p>Ocurrió un problema al conectar con el servidor meteorológico.</p>
            </div>
        );
    }

    const { current, daily, hourly } = weatherData;

    // Diccionario básico de códigos WMO a texto e íconos
    const getWeatherDescription = (code) => {
        if (code === 0) return { text: "Cielo despejado", icon: <Sun size={64} className="text-yellow-500" /> };
        if (code >= 1 && code <= 3) return { text: "Parcialmente nublado", icon: <Cloud size={64} className="text-gray-400" /> };
        if (code >= 45 && code <= 48) return { text: "Niebla", icon: <Cloud size={64} className="text-gray-300" /> };
        if (code >= 51 && code <= 67) return { text: "Lluvia", icon: <CloudRain size={64} className="text-blue-500" /> };
        if (code >= 71 && code <= 77) return { text: "Nieve", icon: <CloudRain size={64} className="text-blue-200" /> };
        if (code >= 80 && code <= 82) return { text: "Chubascos", icon: <CloudRain size={64} className="text-blue-600" /> };
        if (code >= 95) return { text: "Tormenta", icon: <CloudRain size={64} className="text-purple-600" /> };
        return { text: "Desconocido", icon: <Sun size={64} className="text-gray-500" /> };
    };

    const currentDesc = getWeatherDescription(current.weather_code);

    return (
        <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
                <div className={`${SITE_CONFIG.colors.primaryBg} p-8 text-white flex flex-col md:flex-row justify-between items-center gap-6`}>
                    <div>
                        <h1 className="text-3xl font-black mb-1">El Clima en Zacatecas</h1>
                        <p className="opacity-90">{new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                    <div className="flex items-center gap-6">
                        {currentDesc.icon}
                        <div className="text-right">
                            <span className="text-5xl font-black">{Math.round(current.temperature_2m)}°</span>
                            <p className="text-lg font-medium opacity-90">{currentDesc.text}</p>
                        </div>
                    </div>
                </div>

                <div className="p-8 grid grid-cols-2 md:grid-cols-4 gap-6 bg-gray-50 border-b border-gray-100">
                    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center gap-3">
                        <Thermometer className="text-orange-500" size={24} />
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-bold">Sensación</p>
                            <p className="text-xl font-bold">{Math.round(current.apparent_temperature)}°</p>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center gap-3">
                        <Droplets className="text-blue-500" size={24} />
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-bold">Humedad</p>
                            <p className="text-xl font-bold">{current.relative_humidity_2m}%</p>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center gap-3">
                        <CloudRain className="text-blue-400" size={24} />
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-bold">Lluvia</p>
                            <p className="text-xl font-bold">{current.precipitation} mm</p>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center gap-3">
                        <Wind className="text-gray-400" size={24} />
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-bold">Viento</p>
                            <p className="text-xl font-bold">{current.wind_speed_10m} km/h</p>
                        </div>
                    </div>
                </div>

                <div className="p-8">
                    <h3 className={`text-xl font-bold mb-6 ${SITE_CONFIG.colors.primaryText}`}>Pronóstico para los próximos 7 días</h3>
                    <div className="space-y-4">
                        {daily.time.map((time, idx) => {
                            if (idx === 0) return null; // Saltar el día actual si queremos, o dejarlo
                            const date = new Date(time + 'T00:00:00'); // Arreglo para zonas horarias
                            const dayDesc = getWeatherDescription(daily.weather_code[idx]);
                            
                            return (
                                <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                                    <div className="flex items-center gap-4 w-1/3">
                                        <div className="w-10 flex justify-center scale-75">{dayDesc.icon}</div>
                                        <div>
                                            <p className="font-bold text-gray-800 capitalize">
                                                {date.toLocaleDateString('es-MX', { weekday: 'long' })}
                                            </p>
                                            <p className="text-xs text-gray-500">{date.toLocaleDateString('es-MX', { month: 'short', day: 'numeric' })}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="w-1/3 text-center hidden md:block">
                                        <p className="text-sm font-medium text-gray-600">{dayDesc.text}</p>
                                    </div>

                                    <div className="w-1/3 flex justify-end gap-4 text-right">
                                        <div>
                                            <p className="text-xs text-gray-500 font-bold">Máx</p>
                                            <p className="font-bold text-gray-900">{Math.round(daily.temperature_2m_max[idx])}°</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 font-bold">Mín</p>
                                            <p className="font-bold text-gray-400">{Math.round(daily.temperature_2m_min[idx])}°</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
