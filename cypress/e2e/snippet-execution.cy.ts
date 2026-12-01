import { cleanupSnippet, createSnippet, deleteOpenedSnippet, openSnippet, searchSnippet, visitHome } from '../support/helpers'

/** Ejecucion interactiva (readInput) y errores de ejecucion, por WebSocket contra el backend real. */
describe('Ejecucion de snippets', () => {
  const inputName = `cypress-input-${Date.now()}`
  const errorName = `cypress-error-${Date.now()}`

  beforeEach(visitHome)
  after(() => {
    cleanupSnippet(inputName)
    cleanupSnippet(errorName)
  })

  it('un snippet que pide un dato espera la entrada y la usa', () => {
    // readInput existe desde PrintScript 1.1.
    createSnippet(inputName, 'let nombre: string = readInput("Nombre: ");\nprintln(nombre);', '1.1')
    openSnippet(inputName)
    cy.get('[data-testid="run-input"]').should('be.disabled')
    cy.get('[data-testid="PlayArrowIcon"]').click()
    cy.get('[data-testid="run-output"] textarea', { timeout: 60000 }).should('contain.value', 'Nombre:')
    cy.get('[data-testid="run-input"]', { timeout: 60000 }).should('be.enabled').type('Cypress{enter}')
    cy.get('[data-testid="run-output"] textarea', { timeout: 60000 }).should('contain.value', 'Cypress')
    cy.get('[data-testid="run-input"]').should('be.disabled')
    deleteOpenedSnippet()
  })

  it('el backend no deja crear un snippet con codigo invalido', () => {
    // La UI no captura este rechazo (promesa sin manejar): se ignora solo ese mensaje.
    cy.on('uncaught:exception', (error) => !error.message.includes('not valid according'))
    cy.intercept('POST', '**/snippets').as('create')
    createSnippet(errorName, 'let = ;')
    cy.wait('@create').its('response.statusCode').should('be.within', 400, 499)
    // El modal sigue abierto tras el rechazo: se cierra antes de buscar.
    cy.get('body').type('{esc}')
    searchSnippet(errorName)
    cy.contains('[data-testid="snippet-row"]', errorName).should('not.exist')
  })

  it('un error en tiempo de ejecucion se informa en la salida', () => {
    // Compila bien, pero falla al correr: se le da texto a un number.
    createSnippet(errorName, 'let n: number = readInput("Numero: ");\nprintln(n);', '1.1')
    openSnippet(errorName)
    cy.get('[data-testid="PlayArrowIcon"]').click()
    cy.get('[data-testid="run-input"]', { timeout: 60000 }).should('be.enabled').type('abc{enter}')
    cy.get('[data-testid="run-output"] textarea', { timeout: 60000 }).should('contain.value', 'Error')
    deleteOpenedSnippet()
  })
})
