import { defineConfig } from "cypress";

/**
 * E2E contra un ambiente real (por defecto, dev). Nada de esto va en el repo:
 *   CYPRESS_BASE_URL        URL de la UI (ej. https://dev.<dominio>)
 *   CYPRESS_AUTH0_DOMAIN    tenant de Auth0, sin https:// (ej. mi-tenant.us.auth0.com)
 *   CYPRESS_AUTH0_USERNAME  usuario de PRUEBA
 *   CYPRESS_AUTH0_PASSWORD  contraseña del usuario de prueba
 * Se pueden poner en cypress.env.json (esta en .gitignore; ver cypress.env.example.json).
 */
export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173",
    // El backend arma todo de verdad (ejecucion por WebSocket, validacion asincrona): hay margen.
    defaultCommandTimeout: 15000,
    requestTimeout: 30000,
    // Los modales (Add Snippet) son mas altos que la ventana por defecto (1000x660) y el boton
    // Save queda fuera de alcance: con esta altura entran completos.
    viewportWidth: 1440,
    viewportHeight: 1100,
    video: false,
    retries: { runMode: 1, openMode: 0 },
  },
});
