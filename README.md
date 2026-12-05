# SGIV · Gestión de inventario

Módulo web basado en React y Vite, alineado con las pantallas HTML, el mapa de navegación y los requisitos de inventario del SGIV.

Para desarrollo: `npm install` y `npm run dev`. Para validar: `npm run build` y `npm run lint`.

Incluye búsqueda por referencia/nombre/categoría, filtros, alertas de stock bajo, movimientos de entrada y salida, validación contra stock negativo y un historial local de hasta 100 movimientos. Reutiliza las claves `inventario`, `movimientos` y `myProducts` del prototipo.

`localStorage` solo guarda datos en el navegador actual. Para operación multiusuario, persistencia compartida y autenticación real, hay que conectar el módulo con la API y la base de datos del SGIV.

Para publicar en GitHub, crea un repositorio remoto y configura su URL con `git remote add origin https://github.com/<usuario>/<repositorio>.git`, después ejecuta `git push -u origin main`.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
