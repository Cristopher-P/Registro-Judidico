# Registro Penal v1.0

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey.svg)
![Electron](https://img.shields.io/badge/Electron-31.0.0-47848F.svg)

## 📖 Descripción General

El **Registro Penal** es una aplicación de escritorio diseñada para gestionar, registrar y consultar el historial de reportes o incidentes delictivos de manera eficiente. Cuenta con una interfaz moderna y funcionalidades avanzadas que incluyen geolocalización, estadísticas en tiempo real y carga de evidencia fotográfica.

Esta aplicación fue desarrollada utilizando tecnologías web (HTML, CSS, JavaScript) empaquetadas como una aplicación nativa de escritorio a través de **Electron**, con un backend ligero impulsado por **Express** y **SQLite** para el almacenamiento local y seguro de la información.

## ✨ Características Principales

*   **Registro de Incidentes:** Permite crear nuevos reportes capturando información detallada:
    *   Datos del implicado (Nombre, Apellidos, Sexo, Edad, Complexión, Vestimenta).
    *   Detalles del incidente (Tipo de delito, Arma utilizada, Descripción de los hechos).
    *   Información del vehículo involucrado (Marca, Color, Placas).
    *   Ubicación geográfica (Estado, Municipio, Colonia, y selección precisa mediante mapa interactivo con Leaflet).
    *   Fecha y hora de captura (automatizada o manual).
    *   Carga de fotografía (evidencia).
*   **Gestión de Datos (CRUD):** Visualización, edición y eliminación (borrado lógico o físico según configuración) de registros existentes.
*   **Búsqueda Avanzada:** Motor de búsqueda capaz de encontrar reportes por nombre completo, número de reporte, o fecha, buscando en todo el historial almacenado.
*   **Panel de Control (Dashboard / Centro de Comando C5):** 
    *   Estadísticas en tiempo real (Total del día, Pendientes de atención, Total histórico).
    *   Gráficos visuales.
    *   Mapa de calor para identificar zonas de alta incidencia delictiva.
*   **Almacenamiento Local:** Los datos y las imágenes se guardan de forma segura localmente (Base de datos SQLite y sistema de archivos), lo que garantiza privacidad y funcionamiento sin dependencia estricta de internet constante (salvo para la carga de mapas/geocodificación).

## 🛠️ Tecnologías Utilizadas

*   **Frontend:** HTML5, CSS3, Vanilla JavaScript, [Leaflet.js](https://leafletjs.com/) (para mapas interactivos).
*   **Backend:** [Node.js](https://nodejs.org/), [Express.js](https://expressjs.com/).
*   **Base de Datos:** [SQLite3](https://www.sqlite.org/).
*   **Procesamiento de Imágenes:** [Sharp](https://sharp.pixelplumbing.com/) (para compresión y optimización) y [Multer](https://github.com/expressjs/multer) (para subida de archivos).
*   **Empaquetado:** [Electron](https://www.electronjs.org/) y [Electron Builder](https://www.electron.build/).

## 🚀 Requisitos Previos (Para Desarrollo)

Si deseas ejecutar o modificar el código fuente de esta aplicación, necesitas tener instalado:

*   [Node.js](https://nodejs.org/es/download/) (Se recomienda la versión LTS más reciente).
*   Git (opcional, para clonar el repositorio).

## ⚙️ Instrucciones de Instalación y Uso (Desarrollo)

1.  **Clonar/Descargar el repositorio:**
    Obtén el código fuente en tu máquina local.

2.  **Instalar dependencias:**
    Abre una terminal en la raíz del proyecto (donde se encuentra el archivo `package.json`) y ejecuta el siguiente comando para instalar todas las librerías necesarias:
    ```bash
    npm install
    ```

3.  **Ejecutar la aplicación en modo desarrollo:**
    Para iniciar el backend y abrir la ventana principal de Electron, utiliza:
    ```bash
    npm start
    ```

## 📦 Construcción (Empaquetado para Producción)

Para generar el instalador ejecutable (`.exe`) para Windows, ejecuta el siguiente comando:

```bash
npm run build
```

Esto utilizará `electron-builder` para compilar la aplicación. Una vez finalizado el proceso, encontrarás el instalador dentro de la carpeta `dist/` que se generará en la raíz del proyecto.

## 📂 Estructura del Proyecto

*   `/frontend/`: Contiene todos los archivos de la interfaz gráfica (HTML, CSS, JS del cliente).
*   `/backend/`: Contiene la lógica del servidor Express.
    *   `server.js`: Punto de entrada del backend, endpoints de la API.
    *   `/uploads/`: Carpeta (ignorada en git) donde se almacenan físicamente las fotografías subidas.
*   `main.js`: Archivo principal del proceso de Electron que crea la ventana de navegación y gestiona el ciclo de vida de la app de escritorio.
*   `registry.db`: Archivo de la base de datos local SQLite (ignorado en git).

## 👤 Autor

*   **[Ckris]**

---
*Versión 1.0.0 - Registro Penal Centro de Comando*
