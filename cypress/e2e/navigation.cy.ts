import { visitHome } from '../support/helpers'

describe('Navegacion', () => {
  beforeEach(visitHome)

  it('muestra la barra y la tabla de snippets', () => {
    cy.contains('Printscript').should('be.visible')
    cy.contains('button', 'Snippets').should('be.visible')
    cy.contains('th', 'Name').should('be.visible')
    cy.contains('th', 'Conformance').should('be.visible')
  })

  it('va a Rules y vuelve', () => {
    cy.contains('button', 'Rules').click()
    cy.location('pathname').should('eq', '/rules')
    cy.contains('h3', 'Rules').should('be.visible')
    cy.contains('button', 'Snippets').click()
    cy.location('pathname').should('eq', '/')
  })

  it('el filtro de validez ofrece los estados del backend', () => {
    cy.get('[aria-label="filter by validity"]').parent().click()
    for (const label of ['All validity', 'Valid', 'Not valid', 'Pending', 'Could not check']) {
      cy.contains('[role="option"]', label).should('exist')
    }
  })
})
