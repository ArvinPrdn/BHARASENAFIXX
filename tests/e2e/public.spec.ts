import { test, expect, type Page } from '@playwright/test';

async function openInvitation(page: Page) {
  const seal = page.getByRole('button', { name: 'Buka undangan', exact: true });
  await seal.focus();
  await page.keyboard.down('Space');
  await expect(seal).toBeHidden();
  await page.keyboard.up('Space');
}

test('public ballroom and health endpoint render', async ({ page, request }) => {
  const health = await request.get('/healthz');
  expect(health.status()).toBe(200);
  await page.goto('/');
  await expect(page).toHaveTitle(/bharasena/i);
  await expect(page.locator('h1')).toContainText('BHARASENA');
});

test('participants can find, enlarge, and download the event maps', async ({ page, isMobile }) => {
  await page.clock.setFixedTime(new Date('2026-11-16T08:00:00+07:00'));
  await page.goto('/#info-peserta');
  await openInvitation(page);

  const cards = page.locator('#info-peserta .envelope');
  await expect(cards).toHaveCount(5);
  if (!isMobile) {
    const rows = await cards.evaluateAll((elements) =>
      elements.map((element) => (element as HTMLElement).offsetTop),
    );
    expect(rows.slice(0, 3)).toEqual([rows[0], rows[0], rows[0]]);
    expect(rows[3]).toBeGreaterThan(rows[0]!);
    expect(rows[4]).toBe(rows[3]);
  }

  const trigger = page.getByRole('button', { name: 'Lihat denah acara' });
  await trigger.click();
  const maps = page.getByRole('dialog', { name: 'Denah acara', exact: true });
  await expect(maps.locator('.letter-scroll')).toHaveCSS('animation-name', 'letter-unroll');
  await expect(maps.getByRole('tabpanel').getByRole('heading')).toHaveText(['Donor Darah']);
  await expect
    .poll(() =>
      maps
        .getByRole('img')
        .first()
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBeGreaterThan(0);

  const enlarge = maps.getByRole('button', { name: 'Perbesar denah Donor Darah' });
  await enlarge.click();
  const viewer = page.getByRole('dialog', { name: 'Donor Darah', exact: true });
  const mapImage = viewer.getByRole('img');
  const initialWidth = (await mapImage.boundingBox())!.width;
  await viewer.getByRole('button', { name: 'Perbesar gambar' }).click();
  expect((await mapImage.boundingBox())!.width).toBeGreaterThan(initialWidth);
  await viewer.getByRole('button', { name: 'Kembali ke denah' }).click();
  await expect(enlarge).toBeFocused();

  const download = page.waitForEvent('download');
  await maps.getByRole('link', { name: 'Unduh denah Donor Darah' }).click();
  expect((await download).suggestedFilename()).toBe('day-1-donor-darah.svg');

  const content = maps.locator('.letter-content');
  const close = maps.getByRole('button', { name: 'Tutup denah acara' });
  const dayTwo = maps.getByRole('tab', { name: 'Sabtu 12 Des' });
  await expect(close).toBeInViewport({ ratio: 0.99 });
  await expect(dayTwo).toBeInViewport({ ratio: 0.99 });
  await close.click();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBe(0);

  await content.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await dayTwo.click();
  await expect(
    maps.getByRole('tabpanel').getByRole('heading', { name: 'Colour Festival' }),
  ).toBeVisible();
  await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBe(0);
  await dayTwo.press('ArrowRight');
  await expect(
    maps.getByRole('tabpanel').getByRole('heading', { name: 'Malam Puncak' }),
  ).toBeVisible();
  await close.click();
  await expect(trigger).toBeFocused();

  await page.clock.setFixedTime(new Date('2026-12-12T01:00:00+07:00'));
  await trigger.click();
  await expect(maps.getByRole('tab', { name: 'Sabtu 12 Des' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.keyboard.press('Escape');
  await expect(maps).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('participant letters keep their close button available while reading', async ({ page }) => {
  await page.goto('/#info-peserta');
  await openInvitation(page);

  for (const [title, label] of [
    ['Tempat acara', 'Lihat lokasi'],
    ['Ketentuan masuk', 'Lihat ketentuan masuk'],
    ['Denah parkir', 'Buka denah parkir motor dan mobil'],
    ['Busana acara', 'Buka surat Busana acara'],
  ] as const) {
    const trigger = page.getByRole('button', { name: label, exact: true });
    await trigger.click();
    const letter = page.getByRole('dialog', { name: title, exact: true });
    const content = letter.locator('.letter-content');
    const close = letter.getByRole('button', { name: /^Tutup/ });
    await expect(close).toBeFocused();
    await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBe(0);

    if (title === 'Tempat acara') {
      await expect(letter.getByRole('link', { name: /Buka di Google Maps/ })).toBeVisible();
    } else if (title === 'Ketentuan masuk') {
      await expect(letter.getByRole('link', { name: /Buka di Google Maps/ })).toBeHidden();
    } else if (title === 'Denah parkir') {
      await expect
        .poll(() => letter.getByRole('img').evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
      await expect(letter.getByRole('link', { name: 'Unduh denah parkir' })).toHaveAttribute(
        'href',
        'assets/denah-parkir.svg',
      );
    } else if (title === 'Busana acara') {
      const catalogueLink = letter.getByRole('button', { name: /Lihat desain baju/ });
      await catalogueLink.click();
      const catalogue = page.getByRole('dialog', { name: /Kenakan.*identitas kita/ });
      await expect(catalogue.getByRole('img')).toBeVisible();
      await catalogue.getByRole('button', { name: /Panduan busana/ }).click();
      await expect(catalogueLink).toBeFocused();
    }

    await content.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(close).toBeInViewport({ ratio: 0.99 });
    await close.click();
    await expect(letter).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});
