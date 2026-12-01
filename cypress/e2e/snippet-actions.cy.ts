import { cleanupSnippet, createSnippet, deleteOpenedSnippet, openSnippet, searchSnippet, visitHome } from '../support/helpers'

/**
 * Acciones de la barra del detalle: formatear, descargar y compartir. Compartir busca un usuario
 * del tenant por prefijo: se usa SHARE_QUERY (por defecto "lulo"); el propio usuario nunca aparece.
 */
describe('Acciones sobre un snippet', () => {
  const name = `cypress-acciones-${Date.now()}`
  // Mal formateado a proposito: sin espacios alrededor de ":" y "=".
  const code = 'let x:number=1;\nprintln(x);'

  beforeEach(visitHome)
  after(() => cleanupSnippet(name))

  it('prepara el snippet', () => {
    cy.intercept('POST', '**/snippets').as('create')
    createSnippet(name, code)
    cy.wait('@create').its('response.statusCode').should('be.oneOf', [200, 201])
  })

  it('formatea el codigo con las reglas del usuario', () => {
    cy.intercept('POST', '**/snippets/format').as('format')
    openSnippet(name)
    cy.get('[data-testid="ReadMoreIcon"]').click()
    cy.wait('@format').its('response.statusCode').should('eq', 200)
    cy.get('[data-testid="snippet-editor"] textarea').should(($area) => {
      expect($area.val()).not.to.eq(code)
    })
    // Al cambiar el codigo, "Save changes" se habilita.
    cy.get('[data-testid="SaveIcon"]').closest('button').should('be.enabled')
  })

  it('descarga el original tal cual se guardo', () => {
    cy.intercept('GET', '**/snippets/*/download*').as('download')
    openSnippet(name)
    cy.get('[data-testid="DownloadIcon"]').click()
    cy.contains('[role="menuitem"]', 'Original').click()
    cy.wait('@download').then(({ request, response }) => {
      expect(request.url).to.include('formatted=false')
      expect(response?.statusCode).to.eq(200)
      expect(response?.body).to.eq(code)
    })
  })

  it('descarga la version formateada', () => {
    cy.intercept('GET', '**/snippets/*/download*').as('download')
    openSnippet(name)
    cy.get('[data-testid="DownloadIcon"]').click()
    cy.contains('[role="menuitem"]', 'Formatted').click()
    cy.wait('@download').then(({ request, response }) => {
      expect(request.url).to.include('formatted=true')
      expect(response?.statusCode).to.eq(200)
      expect(response?.body).not.to.eq(code)
    })
  })

  it('comparte el snippet con otro usuario', () => {
    cy.intercept('GET', '**/users*').as('users')
    cy.intercept('POST', '**/snippets/*/share').as('share')
    openSnippet(name)
    cy.get('[data-testid="ShareIcon"]').click()
    cy.contains('Share your snippet').should('be.visible')
    // Sin elegir a nadie, "Share" esta deshabilitado.
    cy.contains('button', /^share$/i).should('be.disabled')
    cy.get('input[role="combobox"]').type(Cypress.env('SHARE_QUERY') ?? 'lulo')
    cy.wait('@users').its('response.statusCode').should('eq', 200)
    cy.get('[role="listbox"] [role="option"]', { timeout: 30000 }).first().click()
    cy.contains('button', /^share$/i).should('be.enabled').click()
    cy.wait('@share').its('response.statusCode').should('be.oneOf', [200, 201, 204])
  })

  it('el boton de guardar esta deshabilitado sin cambios', () => {
    openSnippet(name)
    cy.get('[data-testid="SaveIcon"]').closest('button').should('be.disabled')
  })

  it('cancelar el borrado deja el snippet, confirmarlo lo elimina', () => {
    cy.intercept('DELETE', '**/snippets/*').as('remove')
    openSnippet(name)
    cy.get('[data-testid="DeleteIcon"]').click()
    cy.contains('Are you sure you want to delete this snippet?').should('be.visible')
    cy.contains('button', 'Cancel').click()
    cy.get('[data-testid="snippet-editor"] textarea').should('be.visible')
    deleteOpenedSnippet()
    cy.wait('@remove').its('response.statusCode').should('be.oneOf', [200, 204])
    searchSnippet(name)
    cy.contains('[data-testid="snippet-row"]', name).should('not.exist')
  })
})
