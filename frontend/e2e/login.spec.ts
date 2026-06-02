import { expect, test } from '@playwright/test'

test.describe('Autenticação', () => {
  test('login e dashboard', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel(/usuário/i).fill('atendente')
    await page.getByLabel(/senha/i).fill('petshop123')
    await page.getByRole('button', { name: /entrar/i }).click()
    await expect(page.getByText(/painel/i)).toBeVisible({ timeout: 10000 })
    await expect(page.getByText(/dashboard/i)).toBeVisible()
  })
})

test.describe('Fluxo principal', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByLabel(/usuário/i).fill('atendente')
    await page.getByLabel(/senha/i).fill('petshop123')
    await page.getByRole('button', { name: /entrar/i }).click()
    await expect(page.getByText(/painel/i)).toBeVisible({ timeout: 10000 })
  })

  test('navega entre abas principais', async ({ page }) => {
    await page.getByRole('button', { name: 'Clientes' }).click()
    await expect(page.getByRole('heading', { name: /clientes cadastrados/i })).toBeVisible()

    await page.getByRole('button', { name: 'Pets' }).click()
    await expect(page.getByRole('heading', { name: /pets cadastrados/i })).toBeVisible()

    await page.getByRole('button', { name: 'Agenda' }).click()
    await expect(page.getByRole('heading', { name: /novo agendamento/i })).toBeVisible()
  })

  test('cadastro rápido abre wizard', async ({ page }) => {
    await page.getByRole('button', { name: /cadastro rápido/i }).click()
    await expect(page.getByRole('heading', { name: /cadastro rápido/i })).toBeVisible()
  })
})
