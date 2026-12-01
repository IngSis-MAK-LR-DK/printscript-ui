import { requiredEnv } from '../support/commands'

describe('Autenticacion', () => {
  it('sin sesion, la UI manda a Auth0', () => {
    const domain = requiredEnv('AUTH0_DOMAIN')
    cy.visit('/')
    cy.origin(`https://${domain}`, () => {
      cy.get('input#username', { timeout: 30000 }).should('be.visible')
    })
  })

  it('una ruta interna (/rules) tambien exige sesion', () => {
    const domain = requiredEnv('AUTH0_DOMAIN')
    cy.visit('/rules')
    cy.origin(`https://${domain}`, () => {
      cy.get('input#username', { timeout: 30000 }).should('be.visible')
    })
  })

  it('con sesion, entra directo a la tabla de snippets', () => {
    cy.loginToAuth0()
    cy.visit('/')
    cy.contains('button', /add snippet/i, { timeout: 30000 }).should('be.visible')
    cy.contains('Printscript').should('be.visible')
  })
})
