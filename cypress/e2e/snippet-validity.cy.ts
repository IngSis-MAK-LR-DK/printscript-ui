import { cleanupSnippet, createSnippet, deleteOpenedSnippet, openSnippet, searchSnippet, visitHome } from '../support/helpers'

/**
 * Validez (lint) y busqueda. La validacion es asincrona: el snippet arranca "Pending" y el backend
 * lo marca despues, asi que los chequeos esperan hasta un minuto.
 */
describe('Validez y busqueda de snippets', () => {
  const name = `cypress-lint-${Date.now()}`
  // snake_case rompe la regla identifier-case (camelCase) que viene activa por defecto.
  const code = 'let my_var: number = 1;\nprintln(my_var);'

  beforeEach(visitHome)
  after(() => cleanupSnippet(name))

  it('prepara el snippet', () => {
    cy.intercept('POST', '**/snippets').as('create')
    createSnippet(name, code, '1.1')
    cy.wait('@create').its('response.statusCode').should('be.oneOf', [200, 201])
  })

  it('la busqueda por nombre devuelve el snippet, y un nombre inexistente no devuelve nada', () => {
    searchSnippet(name)
    cy.contains('[data-testid="snippet-row"]', name, { timeout: 30000 }).should('be.visible')
    searchSnippet(`${name}-no-existe`)
    cy.get('[data-testid="snippet-row"]').should('not.exist')
  })

  it('queda marcado como "Not valid" cuando incumple una regla', () => {
    searchSnippet(name)
    cy.contains('[data-testid="snippet-row"]', name).should('contain.text', 'Not valid', { timeout: 60000 })
  })

  it('el detalle lista las reglas incumplidas con linea y columna', () => {
    openSnippet(name)
    cy.contains('Rules not followed', { timeout: 60000 }).should('be.visible')
    cy.contains(/Line \d+, column \d+/).should('be.visible')
  })

  it('el filtro de validez pide al backend solo los snippets elegidos', () => {
    cy.intercept('GET', /\/snippets\?.*compliance=/).as('filtered')
    cy.get('[aria-label="filter by validity"]').parent().click()
    cy.contains('[role="option"]', 'Not valid').click()
    cy.wait('@filtered').its('response.statusCode').should('eq', 200)
    cy.get('[data-testid="snippet-row"]').each(($row) => {
      cy.wrap($row).should('contain.text', 'Not valid')
    })
  })

  it('lo borra', () => {
    searchSnippet(name)
    openSnippet(name)
    deleteOpenedSnippet()
  })
})
