# Documentación Técnica - Coordinador de Predicación

## 📐 Arquitectura del Proyecto

### Estructura de Directorios

```
public-witnessing-coordinator/
├── components/           # Componentes React
│   ├── CoordinatorDashboard.tsx
│   ├── MaintenanceView.tsx
│   ├── ParticipantView.tsx
│   ├── ReplacementModal.tsx
│   ├── ShiftCell.tsx
│   ├── NotificationModal.tsx
│   └── UserRoleSwitcher.tsx
├── services/            # Servicios y lógica de negocio
│   ├── aiService.ts     # Integración con IA
│   └── geminiService.ts # Servicio original de Gemini
├── App.tsx             # Componente principal
├── types.ts            # Definiciones de TypeScript
├── constants.ts        # Datos y constantes
├── index.tsx           # Punto de entrada
├── index.html          # HTML base
├── vite.config.ts      # Configuración de Vite
├── tsconfig.json       # Configuración de TypeScript
└── package.json        # Dependencias

```

## 🔧 Tipos de Datos

### UserRole (Enum)
```typescript
enum UserRole {
  COORDINATOR = 'Coordinador General',
  COORDINATOR_ASSISTANT = 'Coordinador',
  REPLACEMENT_ASSISTANT = 'Coordinador de reemplazos',
  MAINTENANCE_ASSISTANT = 'Auxiliar de mantenimiento',
  PARTICIPANT = 'Participante',
}
```

### User (Interface)
```typescript
interface User {
  id: string;
  name: string;
  role: UserRole;
}
```

### ShiftStatus (Enum)
```typescript
enum ShiftStatus {
  ASSIGNED = 'ASSIGNED',
  EMPTY = 'EMPTY',
  NEEDS_REPLACEMENT = 'NEEDS_REPLACEMENT',
  REPLACEMENT_CONFIRMED = 'REPLACEMENT_CONFIRMED',
}
```

### Shift (Interface)
```typescript
interface Shift {
  id: string;
  day: string;
  time: string;
  cartId: string;
  userId: string | null;
  originalUserId?: string | null;
  status: ShiftStatus;
}
```

### Availability (Interface)
```typescript
interface Availability {
  userId: string;
  day: string;
  time: string;
}
```

## 🧩 Componentes Principales

### 1. App.tsx
**Responsabilidad**: Componente raíz que maneja el estado global y el enrutamiento por roles.

**Estado**:
- `currentUser`: Usuario actualmente autenticado
- `shifts`: Array de todos los turnos
- `notification`: Notificación pendiente para mostrar

**Funciones clave**:
- `handleRequestReplacement(shiftId)`: Marca un turno como "necesita reemplazo"
- `handleAssignUser(shift, userId)`: Asigna un usuario a un turno
- `renderView()`: Renderiza la vista según el rol del usuario

### 2. CoordinatorDashboard.tsx
**Responsabilidad**: Panel de control para coordinadores.

**Características**:
- Cuadrícula de turnos con código de colores
- Panel de "Acciones Requeridas"
- Modal de asignación de reemplazos
- Generador de mensajes con IA
- Estadísticas semanales
- Exportación a CSV

**Hooks utilizados**:
- `useState`: Para modal, mensaje de ánimo, estado de carga
- `useMemo`: Para cálculos de estadísticas y filtrado de participantes
- `useCallback`: Para optimizar funciones de callback

### 3. ReplacementModal.tsx
**Responsabilidad**: Modal para asignar reemplazos con sugerencias de IA.

**Características**:
- Lista de usuarios disponibles
- Botón "Sugerir con IA"
- Visualización de la razón de la sugerencia
- Asignación manual o sugerida

**Integración con IA**:
```typescript
const handleSuggestWithAI = async () => {
  setIsLoadingSuggestion(true);
  try {
    const suggestion = await suggestReplacement(shift, availableUsers, allParticipants);
    setSuggestion(suggestion);
  } catch (error) {
    setSuggestionError(error.message);
  } finally {
    setIsLoadingSuggestion(false);
  }
};
```

### 4. ParticipantView.tsx
**Responsabilidad**: Vista personalizada para participantes.

**Características**:
- Lista de "Mis Turnos"
- Cuadrícula de disponibilidad
- Notificaciones de asignación

### 5. MaintenanceView.tsx
**Responsabilidad**: Panel de mantenimiento de carritos.

**Características**:
- Tarjetas de estado de carritos
- Checklist de mantenimiento
- Gestión de inventario
- Alertas de stock bajo

## 🤖 Servicios de IA

### aiService.ts

#### generateEncouragementMessage()
**Propósito**: Genera mensajes de ánimo personalizados basados en estadísticas.

**Parámetros**:
```typescript
interface WeeklyStats {
  completed: number;
  covered: number;
  missed: number;
  activeMembers: number;
}
```

**Retorno**: `Promise<string>`

**Implementación**:
- Usa la API de OpenAI (compatible con Gemini)
- Modelo: `gemini-2.5-flash`
- Temperatura: 0.7
- Max tokens: 200

#### suggestReplacement()
**Propósito**: Sugiere el mejor candidato para un reemplazo usando IA.

**Parámetros**:
- `shift`: Turno a cubrir
- `availableUsers`: Usuarios que marcaron disponibilidad
- `allParticipants`: Todos los participantes (para contexto)

**Retorno**: `Promise<{userId: string, reason: string}>`

**Lógica**:
1. Verifica que haya usuarios disponibles
2. Construye un prompt con contexto completo
3. Solicita respuesta en formato JSON
4. Valida que el usuario sugerido esté en la lista de disponibles
5. Fallback a primer usuario disponible si hay error

## 📊 Gestión de Datos

### constants.ts

#### Datos del Programa (scheduleData)
Objeto que contiene todos los turnos asignados por día y hora:
```typescript
const scheduleData: Record<string, Record<string, string[]>> = {
  'Lunes': {
    '6:00 a. m. - 8:00 a. m.': ["DAVID JOSE CHIQUILLO G.", "OLGER LÓPEZ", ...],
    ...
  },
  ...
}
```

#### Generación de Usuarios
Los usuarios se generan automáticamente a partir de `scheduleData`:
1. Se extraen todos los nombres únicos
2. Se limpian los nombres (eliminando iniciales)
3. Se crea un objeto `User` para cada participante
4. Se mapean los nombres originales a los objetos `User`

#### Generación de Turnos (MOCK_SHIFTS)
Proceso:
1. Se crean turnos vacíos para cada combinación de día × hora × carrito
2. Se asignan participantes según `scheduleData`
3. Se actualiza el estado a `ASSIGNED` para turnos con participante

## 🔄 Flujo de Datos

### Solicitud de Reemplazo
```
Participante hace clic en "Solicitar reemplazo"
    ↓
ParticipantView.onRequestReplacement(shiftId)
    ↓
App.handleRequestReplacement(shiftId)
    ↓
Actualiza shifts: status → NEEDS_REPLACEMENT
    ↓
CoordinatorDashboard detecta el cambio
    ↓
Aparece en panel "Acciones Requeridas"
```

### Asignación de Reemplazo
```
Coordinador hace clic en turno problemático
    ↓
Se abre ReplacementModal
    ↓
Coordinador presiona "Sugerir con IA"
    ↓
aiService.suggestReplacement() analiza candidatos
    ↓
IA retorna {userId, reason}
    ↓
Coordinador hace clic en "Asignar"
    ↓
ReplacementModal.onAssign(userId)
    ↓
App.handleAssignUser(shift, userId)
    ↓
Actualiza shifts: userId, status → REPLACEMENT_CONFIRMED
    ↓
Se muestra notificación al participante
```

## 🎨 Estilos y UI

### Tailwind CSS
La aplicación usa Tailwind CSS cargado desde CDN:
```html
<script src="https://cdn.tailwindcss.com"></script>
```

### Paleta de Colores
- **Primario**: Azul (`blue-600`, `blue-700`)
- **Fondo**: Gris claro (`slate-100`)
- **Texto**: Gris oscuro (`slate-800`, `slate-900`)
- **Estados**:
  - Asignado: Verde (`green-100`, `green-600`)
  - Necesita reemplazo: Amarillo (`yellow-100`, `yellow-600`)
  - Vacío: Rojo (`red-100`, `red-600`)

### Tipografía
- **Fuente**: Inter (Google Fonts)
- **Pesos**: 400 (regular), 500 (medium), 600 (semibold), 700 (bold)

## 🔐 Variables de Entorno

### .env.local
```bash
VITE_API_KEY=tu_api_key_aqui
```

### Configuración en vite.config.ts
```typescript
define: {
  'process.env.API_KEY': JSON.stringify(env.VITE_API_KEY),
  'process.env.GEMINI_API_KEY': JSON.stringify(env.VITE_API_KEY)
}
```

## 🚀 Optimizaciones

### React Hooks
- **useMemo**: Para cálculos costosos (estadísticas, filtros)
- **useCallback**: Para funciones pasadas como props
- **useState**: Para estado local de componentes

### Renderizado Condicional
```typescript
const renderView = () => {
  switch (currentUser.role) {
    case UserRole.COORDINATOR:
      return <CoordinatorDashboard ... />;
    case UserRole.PARTICIPANT:
      return <ParticipantView ... />;
    // ...
  }
};
```

## 📦 Build y Deployment

### Desarrollo
```bash
npm run dev
```
Inicia servidor en `http://localhost:3000`

### Producción
```bash
npm run build
```
Genera archivos optimizados en `dist/`

### Preview
```bash
npm run preview
```
Previsualiza el build de producción

## 🔮 Mejoras Futuras Recomendadas

### Backend
1. **API REST con Node.js/Express**
   - Endpoints para CRUD de turnos
   - Autenticación con JWT
   - Base de datos PostgreSQL

2. **WebSockets**
   - Actualizaciones en tiempo real
   - Notificaciones push

### Frontend
1. **State Management**
   - Implementar Redux o Zustand
   - Separar lógica de UI

2. **Testing**
   - Unit tests con Jest
   - Integration tests con React Testing Library
   - E2E tests con Playwright

3. **PWA**
   - Service Workers
   - Instalable en móviles
   - Funcionalidad offline

### DevOps
1. **CI/CD**
   - GitHub Actions
   - Deploy automático a Vercel/Netlify

2. **Monitoring**
   - Sentry para error tracking
   - Analytics con Google Analytics

## 📚 Recursos Adicionales

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Vite Guide](https://vitejs.dev/guide/)

---

**Última actualización**: Noviembre 2025
