import { expect, test } from '@playwright/test'

const credentials = {
  username: 'tester',
  password: 'squeak-secret',
}

const expectedAuthHeader = `Basic ${Buffer.from(
  `${credentials.username}:${credentials.password}`,
).toString('base64')}`

test('user can shorten a URL and view history', async ({ page }) => {
  await page.route('**/api/health', async (route) => {
    expect(route.request().headerValue('authorization')).toBe(expectedAuthHeader)

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ status: 'ok' }),
    })
  })

  await page.route('**/api/shorten', async (route) => {
    const request = route.request()

    if (request.method() === 'POST') {
      expect(request.headerValue('authorization')).toBe(expectedAuthHeader)

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ shortUrl: 'https://ch.ham/abc123' }),
      })
      return
    }

    await route.continue()
  })

  await page.goto('/')

  await expect(page.getByRole('heading', { name: /Shorter links/ })).toBeVisible()

  await page.getByLabel('Username').fill(credentials.username)
  await page.getByLabel('Password').fill(credentials.password)
  await page.getByRole('button', { name: 'Save credentials' }).click()

  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()

  const input = page.getByLabel('URL to shorten')
  await input.fill('https://example.com/hamsters')
  await page.getByRole('button', { name: 'Shorten URL' }).click()

  const shortLink = page.getByRole('link', { name: 'https://ch.ham/abc123' })
  await expect(shortLink).toBeVisible()

  const copyLinkButton = page.getByRole('button', { name: 'Copy link' })
  await copyLinkButton.click()
  await expect(copyLinkButton).toHaveText(/Copied link/i)

  await expect(page.getByRole('heading', { name: 'Recent activity' })).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'https://ch.ham/abc123' }).first(),
  ).toBeVisible()
})
