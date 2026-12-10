# Clea Indumentaria - Backend

## Descripción del proyecto

Backend desarrollado para el proyecto integrador final del Bootcamp Full Stack Engineer, comisión 86234.

Clea Indumentaria es una aplicación e-commerce de indumentaria que permite consultar productos, gestionar usuarios, administrar el catálogo, realizar compras y procesar pagos mediante Mercado Pago.

El servidor proporciona una API REST conectada a MongoDB Atlas, con autenticación mediante JWT, control de acceso por roles y almacenamiento de imágenes en Cloudinary.

## Tecnologías utilizadas

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- Bcrypt
- Multer
- Cloudinary
- Mercado Pago Checkout Pro
- Dotenv
- Cors
- Nodemon
- Axios

## Funcionalidades

- Registro y autenticación de usuarios.
- Encriptación de contraseñas mediante bcrypt.
- Autenticación mediante tokens JWT.
- Control de acceso por roles: administrador y cliente.
- Administración de usuarios y productos.
- Creación y consulta de categorías.
- Almacenamiento de imágenes en Cloudinary.
- Creación y consulta de órdenes de compra.
- Validación de precios, cantidades y stock.
- Integración con Mercado Pago Checkout Pro.
- Verificación de pagos y actualización de órdenes.
- Descuento de stock mediante transacciones de MongoDB.
- Prevención de descuentos de stock duplicados.
- Recepción y almacenamiento de mensajes de contacto en MongoDB Atlas.
- Validación de los datos del formulario de contacto desde el servidor.
- Envío de consultas sin necesidad de autenticación.

## Instalación y ejecución

1. Clonar el repositorio:

   `git clone https://github.com/agosbfiguem15/eccomerce_eti_86234_clea_indumentaria_backend.git`

2. Ingresar a la carpeta del proyecto:

   `cd eccomerce_eti_86234_clea_indumentaria_backend`

3. Instalar las dependencias:

   `npm install`

4. Crear el archivo `.env` con las variables de entorno correspondientes.

5. Iniciar el servidor en modo desarrollo:

   `npm run dev`

6. El servidor estará disponible en `http://localhost:3000`.

Para iniciar el servidor sin Nodemon, ejecutar `npm start`

## Variables de entorno

Crear un archivo `.env` en la raíz del proyecto y configurar las siguientes variables:

| Variable | Descripción |
|---|---|
| PORT | Puerto del servidor |
| MONGODB_URI | Cadena de conexión a MongoDB Atlas |
| JWT_SECRET | Clave secreta para generar tokens |
| CLOUDINARY_CLOUD_NAME | ur7kfkyh |
| CLOUDINARY_API_KEY | 785795973163423 |
| CLOUDINARY_API_SECRET | Jz3uRKeIOzHUtXonnmtkHiraC1o |
| MP_ACCESS_TOKEN | Access Token de Mercado Pago |
| FRONTEND_URL | URL del frontend |

El archivo `.env` no debe publicarse en GitHub, ya que contiene información confidencial.

## Estructura del proyecto

- `src/config`: configuración de servicios externos y base de datos.
- `src/controllers`: lógica de negocio.
- `src/middleware`: autenticación, autorización y procesamiento de archivos.
- `src/models`: modelos y esquemas de MongoDB.
- `src/routes`: definición de endpoints.
- `src/app.js`: configuración de Express.
- `src/index.js`: punto de entrada del servidor.

## Endpoints principales

| Método | Recurso | Descripción |
|---|---|---|
| GET | /users | Obtener usuarios |
| GET | /users/:id | Obtener usuario por ID |
| POST | /users | Registrar usuario |
| POST | /users/login | Iniciar sesión |
| PUT | /users/:id | Actualizar usuario |
| DELETE | /users/:id | Eliminar usuario |
| GET | /products | Obtener productos |
| GET | /products/:id | Obtener producto por ID |
| POST | /products | Crear producto |
| PUT | /products/:id | Actualizar producto |
| DELETE | /products/:id | Eliminar producto |
| GET | /categories | Obtener categorías |
| POST | /categories | Crear categoría |
| GET | /orders | Obtener órdenes |
| POST | /orders | Crear orden |
| GET | /orders/payment/:id | Verificar estado del pago |
| POST | /payment/create-preference | Generar orden de pago en Mercado Pago |
| POST | /payment/webhook | Recibir notificaciones de Mercado Pago |
| POST | /contacts | Registrar mensaje de contacto |

## Usuarios de prueba

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@admin.com | 1234 |
| Cliente | cliente@cliente.com | 1234 |

Estas cuentas están destinadas exclusivamente a la evaluación del proyecto.

## Integración con Mercado Pago

La aplicación utiliza Mercado Pago Checkout Pro mediante la API de Orders (`/v1/orders`) en un entorno de prueba.

El backend genera una orden de pago a partir de los productos seleccionados, incluyendo sus nombres, cantidades y precios, validando previamente el importe total y el stock disponible en la base de datos.

El usuario es redirigido a Mercado Pago para realizar el pago. Una vez finalizado, regresa al frontend, donde se verifica el estado de la operación.

La aplicación contempla tres resultados de pago:
- Pago aprobado.
- Pago rechazado.
- Pago pendiente.

Cuando el pago es aprobado, el backend actualiza la orden y descuenta el stock mediante transacciones de MongoDB, evitando descuentos duplicados.

El backend también dispone de un endpoint webhook para recibir notificaciones de Mercado Pago. Su funcionamiento fue probado mediante solicitudes simuladas en el entorno local. La recepción de notificaciones externas requiere una URL pública.

## Seguridad

- Contraseñas almacenadas mediante hash con bcrypt.
- Autenticación mediante JWT.
- Protección de endpoints mediante roles.
- Validación de datos desde el servidor.
- Credenciales almacenadas en variables de entorno.
- Validación del importe de las compras desde el backend.

## Autora

**Agostina Belén Figueroa Maidana**

Ingeniera en Informática.

Bootcamp Full Stack Engineer - Comisión 86234.

Proyecto Integrador Final - Diciembre 2026.