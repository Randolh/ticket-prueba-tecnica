# Sistema de Registro de Tickets de Soporte Interno

Este es un sistema Full-Stack para el registro de tickets de soporte, desarrollado utilizando Node.js (Express), React, MongoDB y Socket.io. La aplicación está diseñada para servirse desde un único puerto, donde Express sirve tanto la API REST como los archivos estáticos compilados de React.

## Requisitos Previos

- Node.js (versión 16+)
- MongoDB (local en puerto 27017 o mediante una URI remota)
- npm o yarn

## Variables de Entorno

En la raíz del proyecto (junto a este README), asegúrate de tener un archivo `.env` con las siguientes variables:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/tickets_db
```

- `PORT`: Puerto donde se levantará el servidor Node.js.
- `MONGODB_URI`: Cadena de conexión para la base de datos MongoDB.

## Instalación y Ejecución

### Paso 1: Instalar Dependencias

Puedes instalar las dependencias del backend y frontend simultáneamente utilizando el script en la raíz del proyecto:

```bash
npm run install-all
```
*(Esto ejecutará `npm install` tanto en la carpeta `/backend` como en `/frontend`)*.

### Paso 2: Compilar el Frontend

Es necesario compilar React para que Express pueda servir los archivos estáticos en producción. Estando en la raíz del proyecto, ejecuta:

```bash
npm run build
```
*(Esto ejecutará la compilación con Vite dentro de `/frontend` y generará la carpeta `frontend/dist`)*.

### Paso 3: Levantar el Servidor (Backend + Frontend)

Una vez compilado el frontend, levanta el servidor ejecutando:

```bash
npm start
```
El servidor ahora estará corriendo en `http://localhost:3000` (o el puerto definido en `.env`). Accede a esa URL en tu navegador para ver la aplicación funcionando.

---

## Documentación de la API (REST)

### 1. Obtener todos los tickets
- **Ruta:** `/api/tickets`
- **Método:** `GET`
- **Query Params Opcionales:**
  - `estado` (ej. `?estado=pendiente`)
  - `prioridad` (ej. `?prioridad=alta`)
- **Respuesta Exitosa (200 OK):** Arreglo de objetos Ticket ordenados del más reciente al más antiguo.

### 2. Crear un nuevo ticket
- **Ruta:** `/api/tickets`
- **Método:** `POST`
- **Body Esperado (JSON):**
  ```json
  {
    "nombreSolicitante": "Juan Pérez",
    "departamento": "TI",
    "tipoProblema": "Hardware",
    "descripcionProblema": "El monitor no enciende.",
    "prioridad": "alta"
  }
  ```
- **Respuesta Exitosa (201 Created):** Objeto del ticket recién creado.

### 3. Actualizar estado de un ticket
- **Ruta:** `/api/tickets/:id/status`
- **Método:** `PUT`
- **Parámetros de Ruta:** `:id` (El ID de MongoDB del ticket).
- **Body Esperado (JSON):**
  ```json
  {
    "estado": "en proceso"
  }
  ```
- **Respuesta Exitosa (200 OK):** Objeto del ticket con el estado modificado.

---

## Justificación Técnica y Decisiones

### Arquitectura de Despliegue en un Solo Puerto
Se optó por una estructura donde el servidor Express en el backend se encarga de servir la carpeta de producción compilada de React (`frontend/dist`). Esto se logra con un middleware para archivos estáticos (`express.static`) y un "catch-all route" (`app.get("*")`) para que las rutas desconocidas devuelvan el `index.html` de React y la SPA funcione adecuadamente sin interferir con las rutas `/api/*`.

### Estrategia Contra Envíos Duplicados (Frontend)
Para prevenir la creación duplicada de tickets accidental, se implementó en React un estado de carga (`isSubmitting`).
- Al enviar el formulario, `isSubmitting` cambia a `true`, deshabilitando instantáneamente el botón "Crear Ticket" y todos los inputs del formulario.
- Esta variable bloquea la ejecución inicial en `handleSubmit`, retornando tempranamente si el formulario ya se está enviando.
- Una vez finalizada la petición exitosa (o fallida), el estado se revierte y el formulario queda libre para una nueva entrada.

### Uso de WebSockets (Socket.io)
Se integró `socket.io` (tanto en Node como en React) para garantizar el requisito de actualización en tiempo real en el Panel de Administración (Dashboard) sin necesidad de hacer polling o recargar la página.
- **En el backend:** Se configuró un middleware para inyectar la instancia de `io` en cada request (`req.io`). Cada vez que un ticket es creado o su estado actualizado en los controladores, se emiten los eventos `"ticketCreated"` o `"ticketUpdated"`.
- **En el frontend:** El Dashboard se suscribe a estos eventos. Al recibir un nuevo ticket o una actualización, el componente manipula directamente su estado local de tickets, evaluando dinámicamente si los tickets afectados todavía cumplen con los filtros (estado/prioridad) activos antes de renderizarlos.

### Estilos UI sin Frameworks
Se estructuró una hoja global (`index.css`) pura con variables CSS nativas (`:root`) para mantener la paleta de colores minimalista. La UI utiliza un layout simple y responsivo basado en flexbox sin necesidad de librerías externas.
