import { cleanupSnippet, createSnippet, deleteOpenedSnippet, openSnippet, visitHome } from '../support/helpers'

describe('Pantalla de inicio', () => {
  beforeEach(visitHome)

  it('muestra el titulo, el buscador y el boton de agregar', () => {
    cy.contains('Printscript').should('be.visible')
    cy.get('input[aria-label="search"]').should('be.visible')
    cy.get('[data-testid="add-snippet"]').should('be.visible')
  })

  it('el menu de agregar ofrece crear a mano o cargar un archivo', () => {
    cy.get('[data-testid="add-snippet"]').click()
    cy.get('[data-testid="create-snippet"]').should('be.visible')
    cy.contains('[role="menuitem"]', 'Load snippet from file').should('be.visible')
  })

  it('el modal de agregar no deja guardar hasta completar nombre, version y codigo', () => {
    cy.get('[data-testid="add-snippet"]').click()
    cy.get('[data-testid="create-snippet"]').click()
    cy.get('[data-testid="save-snippet"]').should('be.disabled')
    cy.get('#name').type('solo-nombre')
    cy.get('[data-testid="save-snippet"]').should('be.disabled')
  })

  it('el lenguaje por defecto es PrintScript y ofrece sus versiones', () => {
    cy.get('[data-testid="add-snippet"]').click()
    cy.get('[data-testid="create-snippet"]').click()
    cy.get('#language').should('contain.text', 'Printscript')
    cy.get('#version').click()
    cy.get('[role="listbox"] [role="option"]').should('have.length.greaterThan', 0)
  })

  it('cambiar el tamano de pagina vuelve a pedir la lista con ese tamano', () => {
    cy.intercept('GET', /\/snippets\?.*size=25/).as('page25')
    cy.get('.MuiTablePagination-select').click()
    cy.contains('[role="option"]', '25').click()
    cy.wait('@page25').its('response.statusCode').should('eq', 200)
  })

  it('un snippet de la lista abre su detalle y se puede cerrar', () => {
    const name = `cypress-home-${Date.now()}`
    createSnippet(name, 'println("hola");')
    openSnippet(name)
    cy.get('[data-testid="CloseIcon"]').click()
    cy.get('[data-testid="snippet-editor"]').should('not.exist')
    openSnippet(name)
    deleteOpenedSnippet()
    cleanupSnippet(name)
  })
})
