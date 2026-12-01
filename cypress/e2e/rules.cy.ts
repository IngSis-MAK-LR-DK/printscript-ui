import { visitHome } from '../support/helpers'

/**
 * Pantalla de reglas (lint y formato). Cada test cambia una regla, guarda, recarga para comprobar
 * que persistio y la deja como estaba: las reglas son del usuario de prueba y afectan al resto.
 */
describe('Reglas de lint y de formato', () => {
  beforeEach(() => {
    visitHome()
    cy.contains('button', 'Rules').click()
    cy.location('pathname').should('eq', '/rules')
  })

  const cases = [
    { title: 'Linting rules', endpoint: '**/rules/lint*' },
    { title: 'Formatting rules', endpoint: '**/rules/format*' },
  ]

  for (const { title, endpoint } of cases) {
    const card = () => cy.contains('h6', title).parent()

    it(`${title}: lista las reglas del backend`, () => {
      card().find('input[type="checkbox"]', { timeout: 30000 }).should('have.length.greaterThan', 0)
      card().find('li').first().should('not.be.empty')
    })

    it(`${title}: activar o desactivar una regla se guarda y persiste`, () => {
      cy.intercept('PUT', endpoint).as('save')
      card().find('input[type="checkbox"]', { timeout: 30000 }).first().then(($box) => {
        const before = ($box[0] as HTMLInputElement).checked
        // Cambia y guarda.
        cy.wrap($box).click()
        card().contains('button', 'Save').click()
        cy.wait('@save').its('response.statusCode').should('eq', 200)
        // Recarga: tiene que seguir cambiada.
        cy.reload()
        card().find('input[type="checkbox"]', { timeout: 30000 }).first().should(before ? 'not.be.checked' : 'be.checked')
        // Restaura el valor original.
        card().find('input[type="checkbox"]').first().click()
        card().contains('button', 'Save').click()
        cy.wait('@save').its('response.statusCode').should('eq', 200)
        card().find('input[type="checkbox"]', { timeout: 30000 }).first().should(before ? 'be.checked' : 'not.be.checked')
      })
    })
  }
})
