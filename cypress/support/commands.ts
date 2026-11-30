/// <reference types="cypress" />

/** Variable de entorno obligatoria: falla con un mensaje claro en vez de tipear "undefined". */
export const requiredEnv = (name: string): string => {
  const value = Cypress.env(name)
  if (!value) {
    throw new Error(`Falta ${name}. Definila como CYPRESS_${name} o en cypress.env.json (ver cypress.env.example.json).`)
  }
  return value as string
}

/**
 * Login por la pantalla de Universal Login de Auth0 (no hace falta habilitar ningun grant en el
 * tenant). La sesion queda guardada: los tests siguientes entran sin volver a tipear la clave,
 * porque Auth0 reconoce su cookie y devuelve a la UI directo.
 */
Cypress.Commands.add('loginToAuth0', () => {
  const domain = requiredEnv('AUTH0_DOMAIN')
  const username = requiredEnv('AUTH0_USERNAME')
  const password = requiredEnv('AUTH0_PASSWORD')

  cy.session(
    `auth0-${username}`,
    () => {
      cy.visit('/') // la UI exige sesion: redirige a Auth0
      cy.origin(
        `https://${domain}`,
        { args: { username, password } },
        ({ username, password }) => {
          cy.get('input#username').type(username)
          cy.get('input#password').type(password, { log: false })
          cy.contains('button', /^(continue|log in|login)$/i).click()
        },
      )
      // De vuelta en la UI, ya autenticado.
      cy.contains('button', /add snippet/i, { timeout: 30000 }).should('be.visible')
    },
    {
      validate: () => {
        cy.visit('/')
        cy.contains('button', /add snippet/i, { timeout: 30000 }).should('be.visible')
      },
    },
  )
})
