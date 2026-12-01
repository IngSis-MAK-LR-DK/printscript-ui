/** Entra a la UI ya autenticado y espera a que cargue la tabla de snippets. */
export const visitHome = () => {
  cy.loginToAuth0()
  cy.visit('/')
  cy.contains('button', /add snippet/i, { timeout: 30000 }).should('be.visible')
}

/** Crea un snippet de PrintScript desde la UI y espera a verlo en la tabla. */
export const createSnippet = (name: string, code: string) => {
  cy.get('[data-testid="add-snippet"]').click()
  cy.get('[data-testid="create-snippet"]').click()
  cy.get('#name').type(name)
  // La version se elige a mano: arranca vacia y "Save Snippet" sigue deshabilitado hasta tenerla.
  cy.get('#version').click()
  cy.get('[role="listbox"] [role="option"]').first().click()
  cy.get('[data-testid="add-snippet-code-editor"]').type(code, { parseSpecialCharSequences: false })
  cy.get('[data-testid="save-snippet"]').should('be.enabled').click()
}

/** Busca el snippet por nombre (la busqueda espera 800 ms) y abre su detalle. */
export const openSnippet = (name: string) => {
  cy.get('input[aria-label="search"]').clear().type(name)
  cy.contains('[data-testid="snippet-row"]', name, { timeout: 30000 }).click()
  cy.get('[data-testid="snippet-editor"] textarea', { timeout: 30000 }).should('be.visible')
}
