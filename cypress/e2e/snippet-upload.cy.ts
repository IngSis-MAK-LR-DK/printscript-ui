import { cleanupSnippet, searchSnippet, visitHome } from '../support/helpers'

/** Crear un snippet cargando un archivo desde la maquina ("Load snippet from file"). */
describe('Cargar un snippet desde un archivo', () => {
  /**
   * La UI decide si un archivo es valido con la lista de lenguajes del backend (/languages): si el
   * archivo se elige antes de que esa lista este cargada, lo rechaza. Esperar la respuesta de red
   * no alcanza (React puede no haber renderizado todavia), asi que se espera una señal visible: el
   * modal de "Add Snippet" solo ofrece versiones cuando la lista ya esta en memoria.
   */
  const waitForLanguages = () => {
    cy.get('[data-testid="add-snippet"]').click()
    cy.get('[data-testid="create-snippet"]').click()
    cy.get('#version').click()
    cy.get('[role="listbox"] [role="option"]', { timeout: 30000 }).should('have.length.greaterThan', 0)
    // Se cierran la lista de versiones y el modal para dejar la pantalla como estaba.
    cy.get('body').type('{esc}')
    cy.get('body').type('{esc}')
    cy.get('#name').should('not.exist')
  }

  const name = `cypress-archivo-${Date.now()}`

  beforeEach(visitHome)
  after(() => cleanupSnippet(name))

  it('un archivo .ps abre el modal con nombre y codigo cargados y lo guarda', () => {
    cy.intercept('POST', '**/snippets').as('create')
    waitForLanguages()
    cy.get('[data-testid="upload-file-input"]').selectFile('cypress/fixtures/example_ps.ps', { force: true })
    cy.get('#name').should('have.value', 'example_ps')
    cy.get('[data-testid="add-snippet-code-editor"] textarea').should('contain.value', 'hola desde un archivo')
    cy.get('#name').clear().type(name)
    cy.get('[data-testid="save-snippet"]').should('be.enabled').click()
    cy.wait('@create').its('response.statusCode').should('be.oneOf', [200, 201])
    searchSnippet(name)
    cy.contains('[data-testid="snippet-row"]', name, { timeout: 30000 }).should('be.visible')
  })

  it('un archivo con extension no soportada se rechaza con un aviso', () => {
    waitForLanguages()
    cy.get('[data-testid="upload-file-input"]').selectFile(
      { contents: Cypress.Buffer.from('algo'), fileName: 'cosa.xyz' },
      { force: true },
    )
    cy.contains(/not supported/i).should('be.visible')
    cy.get('#name').should('not.exist')
  })
})
