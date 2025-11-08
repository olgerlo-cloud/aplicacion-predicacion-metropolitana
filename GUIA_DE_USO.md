# Coordinador de Predicación Metropolitana Parque Girón

## 📋 Descripción General

Esta es una aplicación web completa para coordinar la predicación pública en el Parque Girón. La aplicación resuelve los desafíos de comunicación fragmentada, gestión de reemplazos y mantenimiento de carritos mediante una plataforma centralizada e inteligente.

## 🎯 Problemas que Soluciona

1. **Comunicación Fragmentada**: Centraliza toda la información en un solo lugar accesible para todos los usuarios autorizados
2. **Carga de Encontrar Reemplazos**: Utiliza IA para sugerir automáticamente los mejores candidatos para reemplazos
3. **Falta de Visibilidad**: Proporciona una vista completa del programa en tiempo real
4. **Gestión Reactiva del Material**: Sistema proactivo de mantenimiento con alertas de stock bajo

## 👥 Roles de Usuario

### 1. Equipo de Coordinación (Olger, David, Andrei)

**Funcionalidades:**
- Vista completa de todos los turnos de la semana en una cuadrícula
- Sistema de colores para identificar el estado:
  - 🟢 Verde: Turno asignado
  - 🟡 Amarillo: Necesita reemplazo
  - 🔴 Rojo: Turno vacío
- Panel de "Acciones Requeridas" que prioriza turnos problemáticos
- Asignación inteligente de reemplazos con sugerencias de IA
- Generador de mensajes de ánimo con IA
- Estadísticas semanales (cobertura, hermanos activos)
- Exportación del programa a CSV

**Flujo de trabajo:**
1. Revisar el panel de "Acciones Requeridas"
2. Hacer clic en un turno problemático
3. Presionar "Sugerir con IA" para obtener el mejor candidato
4. Asignar al participante sugerido con un clic
5. El sistema notifica automáticamente a todos los involucrados

### 2. Auxiliar de Mantenimiento (Andres Santiago)

**Funcionalidades:**
- Panel visual con 4 tarjetas (una por carrito)
- Indicadores de estado de cada carrito
- Alertas de "Stock Bajo" cuando las publicaciones están por debajo del umbral
- Checklist de mantenimiento (ruedas, limpieza, etc.)
- Gestión de inventario de publicaciones

**Flujo de trabajo:**
1. Ver el panel principal con los 4 carritos
2. Identificar carritos con alertas de stock bajo
3. Hacer clic en la tarjeta del carrito a revisar
4. Marcar checklist de mantenimiento
5. Actualizar inventario de publicaciones
6. Guardar el registro

### 3. Participantes (Todos los publicadores)

**Funcionalidades:**
- Vista personalizada de "Mis Turnos"
- Solicitud de reemplazo con un clic
- Gestión de disponibilidad para ayudar a otros
- Notificaciones cuando son asignados a un reemplazo

**Flujo de trabajo:**
1. Consultar "Mis Turnos" para ver días y horas asignados
2. Si no pueden asistir, presionar "Solicitar reemplazo"
3. Ir a "Disponibilidad para Reemplazos"
4. Marcar los horarios en los que pueden ayudar
5. Recibir notificaciones si son asignados a un reemplazo

## 🚀 Cómo Usar la Aplicación

### Acceso
La aplicación está disponible en: **https://3000-i95rypn6kcc9xwg3wbq40-2b8c792f.manusvm.computer**

### Cambiar de Rol (Para Demostración)
En la esquina superior derecha hay un selector de usuario que permite cambiar entre diferentes roles para probar todas las funcionalidades.

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React 19 con TypeScript
- **Estilos**: Tailwind CSS
- **Build Tool**: Vite
- **Inteligencia Artificial**: Integración con API de IA para sugerencias inteligentes
- **Estado**: React Hooks (useState, useMemo, useCallback)

## 📊 Datos del Programa

La aplicación incluye:
- **7 días de la semana** (Lunes a Domingo)
- **7 franjas horarias** por día (6:00 AM - 8:00 PM)
- **4 carritos** de exhibición en diferentes ubicaciones
- **Más de 80 participantes** activos

## 🔧 Instalación Local

Si deseas ejecutar la aplicación en tu propia computadora:

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar la API key (opcional, para funciones de IA)
# Editar el archivo .env.local y agregar tu API key

# 3. Ejecutar el servidor de desarrollo
npm run dev

# 4. Abrir en el navegador
# La aplicación estará disponible en http://localhost:3000
```

## 🎨 Características Especiales

### Inteligencia Artificial
- **Sugerencias de Reemplazos**: Analiza disponibilidad y equidad para sugerir el mejor candidato
- **Mensajes de Ánimo**: Genera mensajes personalizados basados en estadísticas semanales

### Notificaciones
- Sistema de notificaciones emergentes para asignaciones
- Simulación de correos electrónicos para comunicación

### Exportación
- Exporta todo el programa a formato CSV para impresión o respaldo

## 📝 Próximas Mejoras Sugeridas

1. **Base de Datos Real**: Implementar persistencia de datos con PostgreSQL o MongoDB
2. **Autenticación**: Sistema de login para cada usuario
3. **Notificaciones por Email/WhatsApp**: Integración con servicios de mensajería
4. **Aplicación Móvil**: Versión nativa para iOS y Android
5. **Historial**: Registro de turnos cumplidos y estadísticas históricas
6. **Reportes**: Generación automática de reportes mensuales

## 🤝 Soporte

Para cualquier pregunta o problema con la aplicación, contacta al equipo de coordinación.

---

**Desarrollado con ❤️ para la congregación de Girón**
