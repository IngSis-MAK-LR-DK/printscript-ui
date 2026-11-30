declare namespace Cypress {
  interface Chainable {
    /** Inicia sesion en Auth0 por la pantalla de login y guarda la sesion (cy.session). */
    loginToAuth0(): Chainable<void>
  }
}
