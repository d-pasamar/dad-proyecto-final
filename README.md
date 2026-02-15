# 📊 Portfolio Investment App - React Web

Aplicación web para gestión de portafolios de inversión con sistema de roles y sincronización de datos del mercado de valores.

---

## 🎯 Descripción del Proyecto

Aplicación desarrollada como proyecto académico que permite a los usuarios gestionar múltiples portafolios de inversión, realizar seguimiento de activos financieros y sincronizar datos del mercado bursátil español (Bolsa de Madrid).

**Migración:** React Native + Spring Boot → **React 19 + Vite + Supabase**

---

## ✨ Características Principales

### 👤 Gestión de Usuarios
- ✅ Registro e inicio de sesión
- ✅ Sistema de roles: **Admin** y **User**
- ✅ Primer usuario registrado → Admin automáticamente
- ✅ Persistencia dual: LocalStorage + Cookies (7 días)
- ✅ Edición de perfil de usuario
- ✅ Eliminación de cuenta con confirmación doble

### 📁 Gestión de Portafolios
- ✅ Crear múltiples portafolios por usuario
- ✅ Renombrar portafolios
- ✅ Eliminar portafolios (mínimo 1 requerido)
- ✅ Visualización de valor total por portafolio
- ✅ Contador de activos por portafolio

### 💼 Gestión de Activos
- ✅ Búsqueda de activos con debounce (500ms)
- ✅ Añadir activos desde catálogo de referencia
- ✅ Edición de cantidad y precio por activo
- ✅ Cálculo automático de valor total (cantidad × precio)
- ✅ Eliminación de activos
- ✅ Detección de duplicados

### ⚙️ Panel de Administración (Solo Admin)
- ✅ Sincronización de datos del mercado desde EODHD API
- ✅ Gestión de usuarios del sistema
- ✅ Promoción/degradación de roles (Admin ↔ User)
- ✅ Protección: No se puede degradar al último admin
- ✅ Registro de sincronizaciones con timestamp

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React** 19.0.0
- **Vite** 5.1.0
- **React Router Dom** 6.22.0
- **js-cookie** 3.0.5

### Backend
- **Supabase** (PostgreSQL + REST API)
- **EODHD Financial APIs** (datos del mercado)

### Estilos
- **CSS puro** (sin frameworks)
- Diseño responsive
- Mobile-first approach

---

## 📦 Estructura del Proyecto

```
portfolio-investment-app/
├── public/
├── src/
│   ├── assets/
│   │   ├── css/              # Estilos por componente
│   │   │   ├── index.css
│   │   │   ├── App.css
│   │   │   ├── Dashboard.css
│   │   │   ├── PortfolioDetail.css
│   │   │   ├── SearchAssets.css
│   │   │   ├── Profile.css
│   │   │   ├── AdminPanel.css
│   │   │   └── Auth.css
│   │   └── images/           # Imágenes y logos
│   ├── components/
│   │   ├── Layout.jsx        # Layout principal con header/footer
│   │   └── ProtectedRoute.jsx # Protección de rutas
│   ├── contexts/
│   │   └── AuthContext.jsx   # Contexto de autenticación (optimizado)
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── PortfolioDetail.jsx
│   │   ├── SearchAssets.jsx  # Con debounce
│   │   ├── Profile.jsx
│   │   └── AdminPanel.jsx    # Solo para admins
│   ├── services/
│   │   ├── supabaseClient.js      # Cliente REST API
│   │   ├── eodhdClient.js         # Cliente EODHD con proxy CORS
│   │   ├── authService.js         # CRUD usuarios + roles
│   │   ├── portfolioService.js    # CRUD portafolios
│   │   ├── assetService.js        # CRUD activos
│   │   └── assetsReferenceService.js # Búsqueda y sincronización
│   ├── App.jsx               # Configuración de rutas
│   └── main.jsx              # Punto de entrada
├── database/
│   └── schema.sql            # Schema completo con roles
├── .env.example              # Template de variables de entorno
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

---

## 🚀 Instalación y Configuración

### Requisitos Previos
- **Node.js** 18+ y npm
- Cuenta en **Supabase** (gratuita)
- API Key de **EODHD** (opcional para sincronización)

### 1. Clonar el Repositorio
```bash
git clone <url-del-repositorio>
cd portfolio-investment-app
```

### 2. Instalar Dependencias
```bash
npm install
```

### 3. Configurar Variables de Entorno
```bash
cp .env.example .env
```

Edita `.env` con tus credenciales:
```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_anon_key_aqui
VITE_EODHD_API_KEY=tu_eodhd_key_aqui
VITE_EODHD_BASE_URL=https://eodhd.com/api
```

### 4. Configurar Base de Datos

#### 4.1 Crear Proyecto en Supabase
1. Ve a [supabase.com](https://supabase.com)
2. Crea un nuevo proyecto
3. Copia tu **Project URL** y **anon public key**

#### 4.2 Ejecutar Schema SQL
1. Supabase → SQL Editor
2. Copia todo el contenido de `database/schema.sql`
3. Ejecutar
4. Verificar que se crearon las tablas:
   - `users` (con campo `role`)
   - `portfolios`
   - `assets`
   - `assets_reference`
   - `sync_logs`

#### 4.3 Verificar Constraints (IMPORTANTE)
```sql
-- Ejecutar esta query para verificar
SELECT constraint_name, constraint_type, column_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu 
    ON tc.constraint_name = kcu.constraint_name
WHERE tc.table_name = 'portfolios';
```

**Debe aparecer:**
- `portfolios_pkey` (PRIMARY KEY en id)
- `portfolios_user_id_fkey` (FOREIGN KEY en user_id)

**NO debe aparecer:**
- `portfolios_user_id_key` (UNIQUE en user_id)

Si aparece el UNIQUE, eliminarlo:
```sql
ALTER TABLE portfolios DROP CONSTRAINT portfolios_user_id_key;
```

### 5. Ejecutar en Desarrollo
```bash
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173)

---

## 📋 Uso de la Aplicación

### Primer Uso

1. **Registro:**
   - Accede a `/login`
   - Click en "Crear cuenta"
   - Introduce un nombre (mín. 3 caracteres)
   - **El primer usuario será Admin automáticamente**

2. **Login:**
   - Introduce tu nombre de usuario
   - Click en "Entrar"

3. **Dashboard:**
   - Verás tu portafolio por defecto: "Mi Portafolio"
   - Puedes crear más portafolios con el botón "➕ Nuevo Portafolio"

### Gestión de Portafolios

1. **Crear Portafolio:**
   - Dashboard → "➕ Nuevo Portafolio"
   - Introduce nombre
   - Click "Crear"

2. **Ver Detalles:**
   - Click en cualquier tarjeta de portafolio
   - Verás la lista de activos

3. **Añadir Activos:**
   - Dentro de un portafolio → "➕ Añadir Activo"
   - Buscador con debounce de 500ms
   - Busca por código, nombre o ISIN
   - Click en ➕ para añadir

4. **Editar Activos:**
   - Click en un activo para expandir
   - Click "✏️ Editar"
   - Modifica cantidad y precio
   - "💾 Guardar"

### Panel de Administración (Solo Admin)

1. **Acceso:**
   - Header → Click en "⚙️ Admin"
   - Solo visible si `user.role === 'admin'`

2. **Sincronizar Datos del Mercado:**
   - Click en "🔄 Sincronizar Ahora"
   - Espera unos segundos
   - Los datos se cargan en `assets_reference`
   - Muestra última sincronización

3. **Gestionar Usuarios:**
   - Ver lista de todos los usuarios
   - Promover usuario a admin: "⚙️ Promover a Admin"
   - Degradar admin a user: "👤 Degradar a Usuario"
   - **Restricción:** No se puede degradar al último admin

---

## 🔒 Sistema de Roles

### Roles Disponibles
- **`admin`**: Acceso completo + panel de administración
- **`user`**: Acceso a funciones básicas

### Asignación Automática
- **Primer usuario registrado** → `role: 'admin'`
- **Resto de usuarios** → `role: 'user'`

### Cambio de Roles
- **Desde la app:** Admin Panel → Gestión de Usuarios
- **Desde Supabase:** Table Editor → users → editar campo `role`

### Validación de Seguridad
```javascript
// No se puede degradar al último admin
if (adminCount <= 1) {
  throw new Error('No se puede degradar al último administrador del sistema')
}
```

---

## 🌐 API Externa - EODHD

### Configuración
La app usa **EODHD Financial APIs** para obtener datos del mercado.

**Proxy CORS:** Debido a restricciones del navegador, se usa un proxy público:
```javascript
const CORS_PROXY = "https://corsproxy.io/?";
```

### Endpoints Utilizados
- `GET /exchange-symbol-list/MC` - Listado de activos de la Bolsa de Madrid

### Frecuencia de Sincronización
- **Manual:** Solo cuando el admin hace click en "Sincronizar"
- **Recomendación:** 1 vez al día como máximo

### Manejo de Duplicados
Si los datos ya existen en la BD:
```javascript
// Error 409 detectado
return { 
  success: true, 
  count: 0,
  warning: 'Duplicados omitidos' 
}
```

---

## 🎨 Personalización de Estilos

### Paleta de Colores Principal
```css
--primary: #667eea;      /* Morado */
--primary-dark: #764ba2; /* Morado oscuro */
--secondary: #333;       /* Gris oscuro */
--success: #4CAF50;      /* Verde */
--danger: #F44336;       /* Rojo */
--warning: #FF9800;      /* Naranja */
--background: #f5f5f5;   /* Gris claro */
```

### Modificar Logo
1. Reemplaza la imagen en `src/assets/images/logo.png`
2. Ajusta tamaño en `Layout.css`:
```css
.nav-logo {
  width: 40px;
  height: 40px;
}
```

### Cambiar Gradiente del Header
En `Layout.css`:
```css
.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

---

## 🚢 Despliegue en Producción

### Vercel (Recomendado)

#### Opción 1: Deploy Automático desde GitHub
1. Push tu código a GitHub
2. Conecta tu repo en [vercel.com](https://vercel.com)
3. Configura variables de entorno en Vercel Dashboard
4. Deploy automático

#### Opción 2: Deploy desde CLI
```bash
npm install -g vercel
npm run build
vercel --prod
```

### Variables de Entorno en Vercel
```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_anon_key
VITE_EODHD_API_KEY=tu_eodhd_key
VITE_EODHD_BASE_URL=https://eodhd.com/api
```

### Build para Producción
```bash
npm run build
```

Archivos generados en `/dist`

---

## 🧪 Testing y Validación

### Checklist de Funcionalidades

#### Autenticación
- [ ] Registro de nuevo usuario
- [ ] Login con usuario existente
- [ ] Persistencia después de recargar página
- [ ] Logout correcto
- [ ] Primer usuario es admin

#### Portafolios
- [ ] Crear portafolio
- [ ] Renombrar portafolio
- [ ] Eliminar portafolio (excepto el último)
- [ ] Ver lista de portafolios en Dashboard

#### Activos
- [ ] Buscar activos (con debounce)
- [ ] Añadir activo a portafolio
- [ ] Detectar duplicados
- [ ] Editar cantidad y precio
- [ ] Calcular valor total
- [ ] Eliminar activo

#### Administración
- [ ] Acceso al panel (solo admin)
- [ ] Sincronizar datos del mercado
- [ ] Ver lista de usuarios
- [ ] Promover usuario a admin
- [ ] Degradar admin (con múltiples admins)
- [ ] Bloquear degradación del último admin

#### Perfil
- [ ] Editar nombre de usuario
- [ ] Validar nombre único
- [ ] Mostrar badge de admin
- [ ] Eliminar cuenta

---

## 🐛 Solución de Problemas Comunes

### Error: "Missing Supabase environment variables"
**Solución:** Verifica que `.env` existe y tiene las variables correctas.

### Error: CORS al sincronizar
**Solución:** El proxy CORS puede fallar ocasionalmente. Intenta de nuevo o cambia el proxy en `eodhdClient.js`.

### Error: "duplicate key value violates unique constraint"
**Contexto:** Al crear portafolio
**Solución:** Elimina constraint UNIQUE en `user_id`:
```sql
ALTER TABLE portfolios DROP CONSTRAINT portfolios_user_id_key;
```

### Error 409 en sincronización
**No es un error:** Los datos ya existen. Es comportamiento esperado.

### Búsqueda no funciona
**Solución:**
1. Verifica que `assets_reference` tiene datos
2. Sincroniza desde Admin Panel
3. Revisa consola del navegador (F12)

### No se ve el Admin Panel
**Solución:** Verifica que `user.role === 'admin'` en Supabase Table Editor.

---

## 📚 Requisitos Académicos Cumplidos

### ✅ Requisitos Técnicos
- [x] React 19 con componentes funcionales
- [x] React Router Dom v6 con rutas protegidas
- [x] Mínimo 6 páginas implementadas
- [x] Persistencia de datos (LocalStorage + Cookies)
- [x] Múltiples CRUDs (Users, Portfolios, Assets)
- [x] CSS puro sin frameworks
- [x] Validaciones de formularios
- [x] Sistema de navegación completo

### ✅ Características Adicionales
- [x] Sistema de roles (Admin/User)
- [x] Integración con API externa (EODHD)
- [x] Optimizaciones de performance (useMemo, useCallback)
- [x] Búsqueda con debounce
- [x] Manejo de errores robusto
- [x] Documentación completa

---

## 👨‍💻 Autor

**David Pasamar**
- Proyecto académico - Desarrollo Web
- Universidad de Las Palmas de Gran Canaria
- Fecha: Febrero 2026

---

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

---

## 🙏 Agradecimientos

- **Supabase** por el backend como servicio
- **EODHD** por los datos financieros
- **Vite** por el entorno de desarrollo rápido
- **React Team** por la biblioteca

---

## 📞 Soporte

Para problemas o preguntas:
1. Revisa la sección de "Solución de Problemas"
2. Consulta la documentación de [Supabase](https://supabase.com/docs)
3. Revisa los logs en la consola del navegador (F12)

---

**Versión:** 2.2  
**Última actualización:** Febrero 2026  
**Estado:** ✅ Producción