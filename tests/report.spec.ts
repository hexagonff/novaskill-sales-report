import { test as base, expect, type Locator, type Page } from '@playwright/test'
import axe from 'axe-core'

declare global {
  interface Window { axe: typeof axe }
}

const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('response', response => {
      if (!response.ok() && response.status() >= 400) errors.push(response.url())
    })
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin === baseURL || url.protocol === 'data:') return route.continue()
      errors.push('Внешний запрос ' + url.origin)
      return route.abort()
    })
    await page.goto('/')
    await expect(page.locator('.point.chosen')).toHaveCount(2)
    await page.evaluate(() => document.fonts.ready)
    await use(page)
    expect(errors).toEqual([])
  },
})

const radio = (page: Page, name: string) => page.getByRole('radio', { name, exact: true })
const slider = (page: Page) => page.getByRole('slider', { name: 'Менеджеров в смене' })
const toggle = (page: Page) => page.locator('#recommendation').getByRole('button')

async function assertFits(page: Page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  const clipped = await page.locator('header, .report-width, .panel, .periods, .shift-heading, .stepper').evaluateAll(elements =>
    elements.filter(el => el.scrollWidth > el.clientWidth + 1)
      .map(el => el.id || el.className || el.tagName))
  expect(clipped).toEqual([])
}

async function visibleFocus(control: Locator) {
  await expect(control).toBeFocused()
  const indicator = await control.evaluate(el => {
    const target = el.matches('input[type=radio]') ? el.nextElementSibling! : el
    const style = getComputedStyle(target)
    const { top, bottom, left, right } = target.getBoundingClientRect()
    const atCenter = document.elementFromPoint((left + right) / 2, (top + bottom) / 2)
    return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2
      && top >= -1 && bottom <= innerHeight + 1 && el.contains(atCenter)
  })
  expect(indicator).toBe(true)
}

test('Видимый вывод, шесть разделов и исходные факты с единицами', async ({ page }) => {
  await expect(page.locator('main > section')).toHaveCount(6)
  await expect(page.locator('.verdict')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('.verdict strong')).toHaveText('Рекомендуем поэтапно перейти от подрядчика к своей команде')
  await expect(page.locator('.verdict')).toContainText('12–13 человек')
  await expect(page.locator('.report-period')).toHaveText('Июнь — август 2026')
  await expect(page.locator('.overview-metrics dd:first-of-type')).toHaveText(['+91,3%', '8 ч 40 мин', '7 менеджеров'])
  await expect(page.locator('.launches dd')).toHaveText(['420 ×2,4', '690 ×3,9', '86'])
  await expect(page.locator('.demand-note')).toContainText('+100%')
  await expect(page.locator('.demand-note')).toContainText('9,8')
  await expect(page.locator('.evening p')).toContainText('64% контактов с 18:30 до 22:30')
  await expect(page.locator('.schedule dd')).toHaveText(['7 дней в неделю', '2 дня'])
  await expect(page.locator('.response dd')).toHaveText(['6%', '34%', '65%'])
  await expect(page.locator('.contractor dd')).toHaveText(['12', '9,2', '96', '118', '128 мин', '6,2 ч'])
  await expect(page.locator('.staff-plan dd')).toHaveText(['9 чел.', '10 чел.'])
  await expect(page.locator('.staff-plan')).toContainText('6,86')
  await expect(page.locator('.staff-plan')).toContainText('49 смен')
  await expect(page.locator('.staff-plan')).toContainText('12–13 человек')
  await expect(page.locator('.staff-plan')).toContainText(/допущение.*20–30%/i)
  await assertFits(page)
})

test('Все месяцы, выделение двух серий и обе воронки в обоих направлениях', async ({ page }) => {
  const overview = await page.locator('#overview').innerText()
  const points = page.locator('.point text')
  await expect(points).toHaveText(['92', '127', '176', '9', '14', '18'])
  for (const [month, warm, hot] of [['Июнь', '92', '9'], ['Июль', '127', '14'], ['Август', '176', '18']] as const) {
    await radio(page, month).check()
    await expect(page.locator('.daily-value')).toHaveText([warm, hot])
    await expect(page.locator('.point.chosen text')).toHaveText([warm, hot])
    await expect(page.locator('#overview')).toHaveText(overview, { useInnerText: true })
  }
  for (const hot of [false, true, false]) {
    const name = hot ? 'Горячие заявки' : 'Тёплые контакты'
    await radio(page, name).check()
    await expect(page.locator('.funnel-chart dt').first()).toHaveText(name)
    await expect(page.locator('.funnel-chart dt').last()).toContainText('за 14 дней')
    const counts = hot ? [100, 82, 61, 43] : [100, 64, 18, 7]
    await expect(page.locator('.funnel-value')).toHaveText(counts.map(String))
    await expect(page.locator('.funnel-chart figcaption strong')).toHaveText(counts[3] + '%')
    await expect(page.locator('.funnel-chart small')).toHaveText(hot ? 'Для тёплых контактов — 7%' : 'Для горячих заявок — 43%')
    const widths = await page.locator('.funnel-track').evaluateAll(tracks =>
      tracks.map(track => Math.round(100 * track.firstElementChild!.getBoundingClientRect().width / track.getBoundingClientRect().width)))
    expect(widths).toEqual(counts)
  }
})

// Числа из §3.4 зафиксированы отдельно от функций приложения.
const scenarios = [
  { n: 3, status: 'Дефицит', balance: '−27 ч', values: ['16,0 ч', '21 ч', '228,6%', '21', '4 чел.', '5 чел.'] },
  { n: 6, status: 'Дефицит', balance: '−6 ч', values: ['8,0 ч', '42 ч', '114,3%', '42', '7 чел.', '9 чел.'] },
  { n: 7, status: 'Баланс', balance: '+1 ч', values: ['6,9 ч', '49 ч', '98,0%', '49', '9 чел.', '10 чел.'] },
  { n: 8, status: 'Резерв', balance: '+8 ч', values: ['6,0 ч', '56 ч', '85,7%', '56', '10 чел.', '12 чел.'] },
  { n: 15, status: 'Резерв', balance: '+57 ч', values: ['3,2 ч', '105 ч', '45,7%', '105', '18 чел.', '21 чел.'] },
]

test('Стрелки и границы диапазона, мощность и оба графика работы', async ({ page }) => {
  const shift = slider(page)
  const plan = await page.locator('.staff-plan').innerText()
  await expect(shift).toHaveValue('7')
  await shift.press('Home')
  for (let n = 3; n <= 15; n++) {
    if (n > 3) await shift.press('ArrowRight')
    await expect(shift).toHaveValue(String(n))
    await expect(page.locator('.stepper output')).toHaveText(String(n))
    await expect(page.locator('.scenario')).not.toContainText(/NaN|Infinity/)
    await expect(page.locator('.staff-plan')).toHaveText(plan, { useInnerText: true })
    const row = scenarios.find(item => item.n === n)
    if (row) {
      await expect(page.locator('.shift-status strong')).toHaveText(row.status)
      await expect(page.locator('.shift-status b')).toHaveText(row.balance)
      await expect(page.locator('.shift-metrics dd')).toHaveText(row.values)
      await assertFits(page)
    }
  }
  await expect(page.getByRole('button', { name: 'Добавить одного менеджера' })).toBeDisabled()
  await shift.press('Home')
  await expect(page.getByRole('button', { name: 'Убрать одного менеджера' })).toBeDisabled()
  await shift.press('ArrowRight')
  await page.getByRole('button', { name: 'Убрать одного менеджера' }).press('Enter')
  await visibleFocus(shift)
  await shift.press('End')
  await shift.press('ArrowLeft')
  await page.getByRole('button', { name: 'Добавить одного менеджера' }).press('Space')
  await visibleFocus(shift)
})

test('План перехода плавно раскрывается и сворачивается', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const steps = page.locator('#decision-steps')
  const button = toggle(page)
  await steps.evaluate(element => {
    element.addEventListener('transitionend', event => {
      if ((event as TransitionEvent).propertyName === 'grid-template-rows') {
        element.setAttribute('data-test-state', element.clientHeight ? 'open' : 'closed')
      }
    })
  })
  await button.click()
  await expect(steps).toHaveAttribute('data-test-state', 'open')
  await expect(steps).toBeVisible()
  await button.press('Space')
  await expect(steps).toHaveAttribute('data-test-state', 'closed')
  await expect(steps).toBeHidden()
})

test('Независимые состояния, клавиатура и возврат к начальным значениям', async ({ page }) => {
  const button = toggle(page)
  const details = page.locator('#decision-steps')
  async function defaults() {
    await expect(radio(page, 'Август')).toBeChecked()
    await expect(radio(page, 'Тёплые контакты')).toBeChecked()
    await expect(slider(page)).toHaveValue('7')
    await expect(button).toHaveAccessibleName('Показать рекомендацию')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(button).toHaveAttribute('aria-controls', 'decision-steps')
    await expect(details).toBeHidden()
  }
  await defaults()
  await button.press('Enter')
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(details).toBeVisible()
  await expect(details.locator('li')).toHaveCount(3)
  await expect(details).toContainText('12–13 человек')
  await expect(details).toContainText('фактическую нагрузку и затраты')
  await visibleFocus(button)
  await slider(page).press('ArrowRight')
  await visibleFocus(slider(page))
  await radio(page, 'Тёплые контакты').press('ArrowRight')
  await visibleFocus(radio(page, 'Горячие заявки'))
  await radio(page, 'Август').press('ArrowRight')
  await visibleFocus(radio(page, 'Июнь'))
  await expect(page.locator('.daily-value')).toHaveText(['92', '9'])
  await expect(page.locator('.funnel-value')).toHaveText(['100', '82', '61', '43'])
  await expect(page.locator('#shift-flow')).toHaveText('Текущий поток: 48 полезных часов в день')
  await expect(slider(page)).toHaveValue('8')
  await expect(page.locator('.shift-status')).toContainText('+8 ч')
  await expect(page.locator('.shift-metrics dd').last()).toHaveText('12 чел.')
  await expect(details).toBeVisible()
  await button.press('Space')
  await expect(details).toBeHidden()
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await button.press('Enter')
  await expect(details).toBeVisible()
  await page.reload()
  await defaults()
})

test('Навигация без мыши и видимый фокус после перехода к отчёту', async ({ page }) => {
  await page.keyboard.press('Tab')
  await visibleFocus(page.getByRole('link', { name: 'К содержанию отчёта' }))
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await visibleFocus(radio(page, 'Август'))
  const menu = page.locator('nav button')
  if (await menu.isVisible()) {
    await menu.press('Enter')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Escape')
    await visibleFocus(menu)
    await expect(menu).toHaveAttribute('aria-expanded', 'false')
  }
  for (const id of ['demand', 'operations', 'funnel', 'staffing', 'recommendation', 'overview']) {
    if (await menu.isVisible()) await menu.press('Enter')
    const link = page.locator('nav a[href="#' + id + '"]')
    await link.press('Enter')
    await expect(link).toHaveAttribute('aria-current', 'location')
    await expect(page.locator('#' + id)).toBeInViewport()
  }
})

test('Касания или мышь на кнопках, слайдере и переключателях', async ({ page, hasTouch }) => {
  const activate = (item: Locator) => hasTouch ? item.tap() : item.click()
  await activate(radio(page, 'Июль'))
  await activate(radio(page, 'Горячие заявки'))
  await activate(page.getByRole('button', { name: 'Убрать одного менеджера' }))
  await expect(slider(page)).toHaveValue('6')
  await activate(page.getByRole('button', { name: 'Добавить одного менеджера' }))
  await expect(slider(page)).toHaveValue('7')
  await slider(page).scrollIntoViewIfNeeded()
  const box = (await slider(page).boundingBox())!
  const y = box.y + box.height / 2
  const x = box.x + box.width / 2
  if (hasTouch) await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
  await expect(slider(page)).toHaveValue('9')
  const end = box.x + box.width - 4
  if (hasTouch) {
    // В Playwright tap не проверяет жест перетаскивания пальцем.
    const session = await page.context().newCDPSession(page)
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: end, y }] })
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await session.detach()
  } else {
    await page.mouse.down()
    await page.mouse.move(end, y, { steps: 8 })
    await page.mouse.up()
  }
  await expect(slider(page)).toHaveValue('15')
  await activate(toggle(page))
  await expect(page.locator('#decision-steps')).toBeVisible()
  await expect(radio(page, 'Июль')).toBeChecked()
  await expect(radio(page, 'Горячие заявки')).toBeChecked()
  await assertFits(page)
})

test('Доступность до и после раскрытия и увеличение текста', async ({ page }) => {
  await page.addScriptTag({ content: axe.source })
  for (const expanded of [false, true]) {
    if (expanded) {
      await toggle(page).click()
      await slider(page).press('End')
      await radio(page, 'Горячие заявки').check()
    }
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run()
      return result.violations.map(rule => [rule.id, ...rule.nodes.map(node => node.target)])
    })
    expect(violations).toEqual([])
  }
  await page.addStyleTag({ content: ':root { font-size: 200% }' })
  await assertFits(page)
})
