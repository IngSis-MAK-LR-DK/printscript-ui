import './commands'

/**
 * Durante la redireccion a Auth0 el SDK de la UI a veces toca una ventana (un iframe interno) que
 * el navegador ya destruyo, y lanza "Cannot read properties of null (reading 'document')". Es ruido
 * del cambio de pagina, no un fallo de la app: se ignora solo ese mensaje, el resto sigue fallando.
 */
Cypress.on('uncaught:exception', (error) => {
  return !error.message.includes("Cannot read properties of null (reading 'document')")
})
