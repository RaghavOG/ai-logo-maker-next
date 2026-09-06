import { test, expect } from '@playwright/test'

// Tiny transparent PNG
const SAMPLE_IMAGE =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+W1V8AAAAASUVORK5CYII='

test.describe('Logo generation flow (mocked)', () => {
  test.beforeEach(async ({ page }) => {
    // Mock prompt generation
    await page.route('**/api/generate-prompt', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ prompt: 'A minimal logo for TestCo' }),
      })
    })

    // Mock image generation
    await page.route('**/api/generate-image', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ imageData: SAMPLE_IMAGE }),
      })
    })

    // Seed localStorage so /logogen loads directly without the wizard
    await page.addInitScript(() => {
      localStorage.setItem(
        'logoFormData',
        JSON.stringify({
          title: 'TestCo',
          description: 'Testing logo generation',
          colorScheme: 'custom',
          customColors: ['#000000'],
          logoStyle: 'Minimalist',
          provider: 'huggingface',
        })
      )
      localStorage.setItem('logoGenerationStep', '6')
      localStorage.setItem('autoStartGeneration', 'true')
    })
  })

  test('generates a logo and shows prompt/download actions', async ({ page }) => {
    await page.goto('/logogen')

    // Wait for generation steps to advance
    await expect(page.getByText('Generating Image')).toBeVisible()

    // Image should render
    await expect(page.getByRole('img', { name: /generated logo/i })).toBeVisible({
      timeout: 15000,
    })

    // Prompt card should appear with copy action
    await expect(page.getByText('Generated Prompt:')).toBeVisible()
    await expect(page.getByRole('button', { name: /copy/i })).toBeVisible()

    // Download buttons should appear
    await expect(page.getByRole('button', { name: /download png/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /download jpg/i })).toBeVisible()
  })
})

