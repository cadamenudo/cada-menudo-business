# Cada Menudo — Entrega del código original

Este paquete contiene el código actual completo de Business, bienvenida, ingreso, registro, recuperación, elección de espacio y Personal, incluido Más → Escríbenos con las nuevas tarjetas de contacto.

## Ejecutar localmente

Instala Bun (https://bun.sh), abre una terminal en esta carpeta y ejecuta:

```sh
bun install
bun run dev
```

Abre la dirección que indique Vite. No se ejecuta haciendo doble clic en un HTML: es una aplicación React con TanStack Start y TypeScript.

## Pruebas y compilación

```sh
bun run test --maxWorkers=2
bun run build
```

## Incorporar al repositorio

Descomprime el paquete y copia su contenido a la carpeta del repositorio de destino. Conserva la carpeta `.git` propia de ese repositorio. Revisa posibles conflictos antes de reemplazar archivos existentes. No se incluyen credenciales, dependencias instaladas, cachés ni historial Git.

## Alcance y pendientes

- Business usa datos de demostración y almacenamiento del navegador. Los comprobantes se guardan en IndexedDB; estos datos y archivos de usuarios no forman parte del ZIP.
- Registro, ingreso y recuperación son prototipos, no autenticación real.
- La captura de gastos por IA es simulada; el panel de observaciones de Personal sí llama a Lovable AI Gateway desde el servidor y requiere configurar acceso y créditos en el entorno de destino. No se incluyen claves privadas.
- Los datos financieros de Personal son de ejemplo; sus accesos externos apuntan a cadamenudo.com.
- El envío al contador descarga un ZIP y registra el envío; no envía correo automáticamente.
- Términos y Privacidad esperan los enlaces oficiales. Suscripción espera planes y precios reales.
- Los logos utilizan los enlaces CDN de los archivos `.asset.json`, incluidos en el código. El favicon se incluye como PNG.
- La configuración original conserva los paquetes de Lovable. Este ZIP no se ha probado en una instalación externa limpia ni publicado desde otro repositorio.
