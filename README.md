# Plataforma de Noticias de Código Abierto

Bienvenido a la Plataforma de Noticias Open Source. Esta aplicación web te permite implementar y gestionar tu propio sitio web de noticias, anuncios o artículos, con un panel de administración integrado y un diseño completamente adaptable.

## Características Principales

- **Gestión de Artículos**: Crea, edita y elimina noticias con un editor basado en bloques.
- **Sistema de Comentarios**: Interacción de los lectores en cada artículo.
- **Asistencia con IA**: (Opcional) Integra sugerencias o autocompletado mediante Gemini.
- **Autenticación Integrada**: Registro de usuarios y aprobación manual por el administrador.
- **Sección del Clima**: Pronóstico en tiempo real mediante Open-Meteo.
- **Diseño Responsivo**: Experiencia de usuario optimizada para móviles y escritorio.

## Configuración y Personalización

Esta plataforma está diseñada para ser fácilmente adoptable. Para personalizar los colores, el nombre del sitio y demás identidad visual, no necesitas modificar cientos de archivos. 

Todo se controla desde un único archivo de configuración: `src/config/constants.js`.

### ¿Cómo hacerlo tuyo?

Abre el archivo `src/config/constants.js` y edita el objeto `SITE_CONFIG`:

```javascript
export const SITE_CONFIG = {
    appName: 'TU NOMBRE AQUÍ', // Ejemplo: 'Noticias Locales'
    colors: {
        primaryBg: 'bg-blue-800',     // Cambia por bg-green-700, bg-red-600, etc.
        primaryText: 'text-blue-800', // Cambia por text-green-700, text-red-600, etc.
    }
};
```

Los colores utilizan las clases de utilidad de [Tailwind CSS](https://tailwindcss.com/). Puedes usar la paleta de colores de Tailwind para definir la identidad de tu marca.

### Configuración del Primer Administrador

El sistema está diseñado con máxima seguridad. Al registrarte por primera vez, tu cuenta será creada como "Usuario Pendiente".
Para obtener privilegios de Administrador y aprobar a otros usuarios, sigue estos pasos:

1. Regístrate en la aplicación desde el modal de Login/Registro.
2. Ve a la consola de [Firebase Firestore](https://console.firebase.google.com/).
3. Navega a la colección `users` y busca el documento correspondiente a tu UID.
4. Cambia el campo `role` de `"user"` a `"admin"`.
5. Cambia el campo `status` de `"pending"` a `"approved"`.
6. Recarga la página web. Ahora tendrás acceso a la sección de **Gestión de Usuarios** en el menú lateral para aprobar fácilmente a futuros editores sin tocar la base de datos.

## Despliegue y Base de Datos (Firebase)

El proyecto utiliza **Firebase** (Auth, Firestore y Storage). Debes configurar tu propio proyecto en Firebase:

1. Crea un proyecto en la [Consola de Firebase](https://console.firebase.google.com/).
2. Habilita **Authentication** (Email/Contraseña).
3. Habilita **Firestore Database** y **Storage**.
4. Copia las credenciales de tu proyecto y agrégalas a tus variables de entorno (`.env`).

**Colecciones principales en Firestore:**
- `noticias`: Almacena los artículos y comentarios.
- `users`: Registros de los usuarios (`role` puede ser `admin` o `user`, y `status` `pending` o `approved`).
- `config`: Contiene el documento `general` para configuraciones dinámicas.
    - Ejemplo: `requireAuthToPost: true` determina si los usuarios requieren estar aprobados para publicar.

### ⚠️ Reglas de Seguridad de Firestore (Obligatorio)

Para que el registro de usuarios y el sistema de publicación funcionen correctamente, debes configurar las reglas de seguridad en tu proyecto de Firebase.

Ve a **Firestore Database → Pestaña "Reglas"** y reemplaza el contenido con lo siguiente:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Colección de usuarios: solo el propio usuario puede escribir su perfil.
    // El admin puede leer/escribir cualquier perfil.
    match /users/{userId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth != null && (
        request.auth.uid == userId ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'
      );
    }

    // Noticias: cualquiera puede leer. Solo usuarios aprobados pueden escribir.
    match /noticias/{noticiaId} {
      allow read: if true;
      allow write: if request.auth != null && (
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.status == 'approved' ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'
      );
    }

    // Configuración global: solo el admin puede modificarla.
    match /config/{document=**} {
      allow read: if true;
      allow write: if request.auth != null &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

Haz clic en **Publicar** para aplicar las reglas.

## Comandos Útiles

```bash
# Instalar dependencias
npm install

# Iniciar en modo desarrollo
npm start

# Compilar para producción
npm run build
```

## Licencia

Este proyecto se distribuye bajo la licencia **MIT**. Eres libre de utilizar, modificar y distribuir este software, ya sea de forma comercial o personal. Solo pedimos que incluyas un enlace al repositorio original o des crédito al autor original en tu sitio o en el código fuente.

Consulta el archivo [LICENSE](LICENSE) para más detalles.
