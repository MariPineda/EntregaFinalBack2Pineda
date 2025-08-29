Entrega Final - Curso Backend 2 - Mariana Pineda 

# 🛒 Proyecto E-commerce Backend 2

Este es un backend completo para un sistema de E-commerce desarrollado en **Node.js**, **Express** y **MongoDB**. Se aplica una arquitectura profesional, con separación por capas, patrones de diseño (Repository + DAO + DTO), manejo de roles (`user`, `admin`), seguridad con JWT y un sistema robusto de recuperación de contraseñas.

---

## 🧩 Tecnologías utilizadas

- **Node.js**, **Express.js**
- **MongoDB** + **Mongoose**
- **Passport.js** (JWT Strategy)
- **Bcrypt**
- **Nodemailer**
- **Handlebars** + **Bootstrap 5**

---

## 🧠 Principales Características

### 🗃️ Arquitectura Profesional

- Separación por capas: `Controller`, `Service`, `Repository`, `DAO`.
- Uso de `DTO` para limitar datos sensibles enviados al frontend.
- Variables sensibles configuradas con `.env`.

### 🔒 Autenticación y Autorización

- JWT generado al loguearse y guardado en cookie HTTP-only.
- Middleware de autorización por **rol**:
  - `admin`: puede crear, editar, eliminar productos.
  - `user`: puede comprar, ver productos, usar el carrito.
- Endpoint `/api/sessions/current` devuelve un DTO con info no sensible del usuario logueado.

### 🔐 Recuperación de Contraseña

- El usuario puede solicitar un **email de recuperación** con un enlace único.
- El link expira en **1 hora**.
- No se puede reutilizar la contraseña anterior.

### 🛒 Carrito y Compra

- Cada usuario puede agregar productos a su carrito.
- Validación de stock al comprar.
- Se genera un **ticket de compra** con un código UUID.
- Se puede ver el ticket en `/ticket/:id`.

---

## ⚙️ Variables de entorno (.env.example)

PORT=8080
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/ecommerce
JWT_SECRET=supersecreto
EMAIL_USER=micorreo@gmail.com
EMAIL_PASS=clavecorreo
BASE_URL=http://localhost:8080
RESET_PASSWORD_SECRET=secretoRecuperando
---

## 📋 Rutas principales

### 📌 API de sesiones (`/api/sessions`)

| Método | Ruta               | Descripción                                 |
|--------|--------------------|---------------------------------------------|
| POST   | `/register`        | Registrar nuevo usuario                     |
| POST   | `/login`           | Login (genera y guarda JWT en cookie)       |
| POST   | `/logout`          | Cierra sesión (elimina cookie JWT)          |
| GET    | `/current`         | Devuelve datos del usuario autenticado      |

--- 

### 📦 Endpoints de Productos

| Método | Ruta                          | Rol requerido | Descripción                                 |
|--------|-------------------------------|----------------|---------------------------------------------|
| GET    | `/api/products`              | Ninguno       | Lista de productos paginada                 |
| GET    | `/api/products/:pid`         | Ninguno       | Obtener un producto por ID                  |
| POST   | `/api/products`              | Admin         | Crear un nuevo producto                     |
| PUT    | `/api/products/:pid`         | Admin         | Actualizar producto                         |
| DELETE | `/api/products/:pid`         | Admin         | Eliminar producto                           |

---

### 🛒 Endpoints de Carritos

| Método | Ruta                           | Rol requerido | Descripción                                   |
|--------|--------------------------------|---------------|-----------------------------------------------|
| POST   | `/api/carts`                   | User/Admin    | Crear un nuevo carrito                        |
| GET    | `/api/carts/:cid`              | User          | Obtener carrito por ID                        |
| POST   | `/api/carts/:cid/products/:pid`| User          | Agregar producto al carrito                   |
| PUT    | `/api/carts/:cid`              | User          | Reemplazar el contenido completo del carrito  |
| PUT    | `/api/carts/:cid/products/:pid`| User          | Actualizar cantidad de producto específico    |
| DELETE | `/api/carts/:cid/products/:pid`| User          | Eliminar un producto del carrito              |
| DELETE | `/api/carts/:cid`              | User          | Vaciar el carrito                             |
| POST   | `/api/carts/:cid/purchase`     | User          | Finalizar la compra y generar ticket          |

---

### 🎟️ Endpoints de Tickets

| Método | Ruta                        | Autenticado| Descripción                                        |
|--------|-----------------------------|------------|----------------------------------------------------|
| GET    | `/ticket/:tid`              |     ❌     | Mostrar detalle del ticket                         |

---

### 🔐 Endpoints de Recupero de Contraseña

| Método | Ruta                        | Autenticado| Descripción                                        |
|--------|-----------------------------|------------|----------------------------------------------------|
| POST   | `/api/password/forgot`      |     ❌     | Enviar email con enlace para restablecer contraseña|
| POST   | `/api/password/reset/:token`|     ❌     | Enviar nueva contraseña que no sea la anterior     |

---
### 🖥️ Vistas Disponibles (Handlebars)

| Ruta                      | Acceso       | Descripción                                           |
|---------------------------|--------------|-------------------------------------------------------|
| `/login`                  | Pública      | Formulario de inicio de sesión                        |
| `/register`               | Pública      | Registro de usuario                                   |
| `/profile`                | User/Admin   | Perfil del usuario logueado                           |
| `/realtimeproducts`       | Solo Admin   | Gestión de productos en tiempo real (Socket.IO)       |
| `/products`               | User/Admin   | Listado de productos (catálogo con paginación)        |
| `/carts/:cid`             | User/Admin   | Vista del carrito actual                              |
| `/ticket/:tid`            | User/Admin   | Detalle del ticket generado tras compra               |
| `/forgot-password`        | Pública      | Formulario para recuperar contraseña                  |
| `/reset-password/:token`  | Pública      | Formulario para setear nueva contraseña               |
| `/unauthorized`           | Pública      | Vista de error por falta de permisos                  |

---

## 🚫 Acceso a vistas protegidas

### 🔒 `/realtimeproducts`

Esta vista está protegida por el middleware `isAdmin()`.

- Si el usuario **no está logueado**, será redirigido o verá la vista `/unauthorized`.
- Si el usuario está logueado pero tiene rol **user**, también se le niega el acceso.
- Solo usuarios con rol **admin** pueden acceder y modificar los productos en tiempo real.


