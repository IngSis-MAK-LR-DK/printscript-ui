import { createSnippet, openSnippet, visitHome } from '../support/helpers'

/**
 * Recorre la vida de un snippet contra el backend real: crear, editar, correr (WebSocket), testear
 * y borrar. Cada paso es un test y se vuelve a ubicar el snippet por su nombre, asi que un fallo
 * no deja a los demas sin poder correr (salvo que el snippet no se haya creado).
 */
describe('Ciclo de vida de un snippet', () => {
  const name = `cypress-${Date.now()}`
  const code = 'println("hola");'

  beforeEach(visitHome)

  it('crea un snippet desde la UI', () => {
    cy.intercept('POST', '**/snippets').as('create')
    createSnippet(name, code)
    cy.wait('@create').its('response.statusCode').should('be.oneOf', [200, 201])
    cy.get('input[aria-label="search"]').type(name)
    cy.contains('[data-testid="snippet-row"]', name, { timeout: 30000 }).should('be.visible')
  })

  it('abre el detalle con el codigo guardado', () => {
    openSnippet(name)
    cy.get('[data-testid="snippet-editor"] textarea').should('have.value', code)
  })

  it('lo corre y muestra la salida en vivo', () => {
    openSnippet(name)
    cy.get('[data-testid="PlayArrowIcon"]').click()
    // Dos WebSocket encadenados (UI -> handler -> adapter): puede tardar.
    cy.get('[data-testid="run-output"] textarea', { timeout: 60000 }).should('have.value', 'hola')
  })

  it('crea un caso de prueba y lo corre', () => {
    cy.intercept('POST', '**/snippets/*/tests').as('saveTest')
    openSnippet(name)
    cy.get('[data-testid="BugReportIcon"]').click()
    cy.get('[data-testid="test-add"]').click()
    cy.get('[data-testid="test-name"]').type('imprime hola')
    cy.get('[data-testid="test-expected-output"]').type('hola{enter}')
    cy.get('[data-testid="test-run"]').click()
    cy.get('[data-testid="test-result"]', { timeout: 60000 }).should('contain', 'Pass')
    cy.get('[data-testid="test-save"]').click()
    cy.wait('@saveTest').its('response.statusCode').should('be.oneOf', [200, 201])
    cy.contains('[role="tab"]', 'imprime hola').should('be.visible')
  })

  it('un caso con salida distinta falla', () => {
    openSnippet(name)
    cy.get('[data-testid="BugReportIcon"]').click()
    cy.get('[data-testid="test-add"]').click()
    cy.get('[data-testid="test-name"]').type('espera otra cosa')
    cy.get('[data-testid="test-expected-output"]').type('chau{enter}')
    cy.get('[data-testid="test-run"]').click()
    cy.get('[data-testid="test-result"]', { timeout: 60000 }).should('contain', 'Fail')
  })

  it('el caso de prueba guardado persiste y se puede borrar', () => {
    cy.intercept('DELETE', '**/snippets/*/tests/*').as('removeTest')
    openSnippet(name)
    cy.get('[data-testid="BugReportIcon"]').click()
    cy.contains('[role="tab"]', 'imprime hola', { timeout: 30000 }).click()
    cy.contains('button', 'Remove').click()
    cy.wait('@removeTest').its('response.statusCode').should('be.oneOf', [200, 204])
    cy.contains('[role="tab"]', 'imprime hola').should('not.exist')
  })

  it('edita y guarda el codigo', () => {
    cy.intercept('PUT', '**/snippets/*').as('update')
    openSnippet(name)
    cy.get('[data-testid="snippet-editor"] textarea').type('{end}\nprintln("chau");', { parseSpecialCharSequences: true })
    cy.get('[data-testid="SaveIcon"]').click()
    cy.wait('@update').its('response.statusCode').should('eq', 200)
  })

  it('lo borra', () => {
    cy.intercept('DELETE', '**/snippets/*').as('remove')
    openSnippet(name)
    cy.get('[data-testid="DeleteIcon"]').click()
    cy.contains('button', 'Delete').click()
    cy.wait('@remove').its('response.statusCode').should('be.oneOf', [200, 204])
    cy.get('input[aria-label="search"]').clear().type(name)
    cy.contains('[data-testid="snippet-row"]', name).should('not.exist')
  })
})
