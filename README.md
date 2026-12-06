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

1. Clonar el repositorio.
2. Abrir una terminal en la carpeta del proyecto.
3. Instalar las dependencias mediante `npm install`.
4. Crear el archivo `.env` con las variables de entorno correspondientes.
5. Ejecutar `npm run dev` para iniciar el servidor en modo desarrollo.

Para iniciar el servidor sin Nodemon, ejecutar `npm start`.

## Variables de entorno

Crear un archivo `.env` en la raíz del proyecto y configurar las siguientes variables:

| Variable | Descripción |
|---|---|
| PORT | Puerto del servidor |
| MONGODB_URI | Cadena de conexión a MongoDB Atlas |
| JWT_SECRET | Clave secreta para generar tokens |
| CLOUDINARY_CLOUD_NAME | Nombre de la cuenta de Cloudinary |
| CLOUDINARY_API_KEY | Clave de API de Cloudinary |
| CLOUDINARY_API_SECRET | Clave secreta de Cloudinary |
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
| POST | /orders/payment/:paymentId | Verificar pago |
| POST | /payment/create-preference | Generar preferencia de pago |
| POST | /payment/webhook | Recibir notificaciones de Mercado Pago |
| POST | /contacts | Registrar mensaje de contacto |

## Usuarios de prueba

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@admin.com | 1234 |
| Cliente | cliente@cliente.com | 1234 |

Estas cuentas están destinadas exclusivamente a la evaluación del proyecto.

## Integración con Mercado Pago

La aplicación utiliza Mercado Pago Checkout Pro en un entorno de prueba.

El backend genera una preferencia de pago a partir de los productos seleccionados, validando previamente los precios, las cantidades y el stock disponible en la base de datos.

Una vez aprobado el pago, el backend permite verificar su estado, actualizar la orden y descontar el stock correspondiente, evitando que una misma operación genere descuentos duplicados.

Actualmente, en el entorno local, la verificación del pago puede realizarse manualmente mediante su identificador. El retorno automático y la recepción externa de notificaciones mediante webhook requieren completar la configuración de una URL pública.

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