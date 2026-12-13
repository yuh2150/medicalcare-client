// Real Chrome workflow against isolated staging; only a synthetic image is uploaded.
const { chromium, aiRoot: root } = require('./runtime.cjs');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const fixtures = JSON.parse(fs.readFileSync(path.join(root, '.cache/care-staging/fixtures.json')));
const scope = JSON.parse(fs.readFileSync(path.join(root, '.cache/care-staging/scope.json')));
assert.equal(scope.database, 'medicalcare_staging');
const env = Object.fromEntries(fs.readFileSync(path.join(root, '.cache/care-staging/runtime.env'), 'utf8')
  .split(/\r?\n/).filter(x => x.includes('=')).map(x => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)]));

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  const cases = [], errors = [];
  page.on('pageerror', () => errors.push('JavaScript exception'));
  const result = { status: 'FAIL', synthetic_only: true, cases, clinical_release: 'BLOCKED' };
  try {
    await page.goto('http://127.0.0.1:3330/admin/login');
    await page.getByLabel('Email', { exact: true }).fill(fixtures.users.admin.email);
    await page.getByLabel('Mật khẩu', { exact: true }).fill(env.STAGING_FIXTURE_PASSWORD);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(url => !url.pathname.endsWith('/login'));
    cases.push('Existing Admin login works');
    await page.goto('http://127.0.0.1:3330/admin/skin-model');
    await page.getByRole('heading', { name: 'Kiểm chứng model ảnh da', exact: true }).waitFor();
    const input = page.getByLabel('Ảnh kiểm thử', { exact: true });
    await page.waitForFunction(() => document.querySelector('input[type=file]')?.disabled === false);
    cases.push('Research route and guarded enabled status rendered');
    await input.setInputFiles({ name: 'synthetic.png', mimeType: 'image/png',
      buffer: fs.readFileSync(path.join(root, 'artifacts/scin/smoke_benchmark_v2/synthetic_benchmark.png')) });
    await page.getByRole('button', { name: 'Kiểm tra ảnh', exact: true }).click();
    await page.getByText(/Model từ chối kết luận/).waitFor({ timeout: 60000 });
    cases.push('Actual FE Core AI inference presents abstention');
    const heatmap = page.getByAltText('Vùng ảnh ảnh hưởng đến mô hình', { exact: true });
    await heatmap.waitFor();
    await heatmap.evaluate(image => image.decode());
    assert.deepEqual(await heatmap.evaluate(image => ({
      complete: image.complete, width: image.naturalWidth, height: image.naturalHeight,
    })), { complete: true, width: 224, height: 224 });
    assert.ok((await heatmap.getAttribute('src')).startsWith('blob:'));
    cases.push('Authenticated GradCAM roundtrip displays a decoded PNG blob');
    await page.getByText(/không xác nhận bệnh hoặc mức độ nặng/).waitFor();
    cases.push('Attribution limitation visible; no diagnosis or severity derived from score');
    await page.screenshot({ path: path.join(root, '../verification/skin-integration/skin-browser.png'), fullPage: true });
    await input.setInputFiles({ name: 'bad.pdf', mimeType: 'application/pdf', buffer: Buffer.from('invalid fixture') });
    await page.getByRole('button', { name: 'Kiểm tra ảnh', exact: true }).click();
    await page.getByRole('alert').filter({ hasText: 'Chọn ảnh PNG, JPEG hoặc WebP tối đa 10 MB.' }).waitFor();
    cases.push('Unsupported file rejected locally');
    assert.deepEqual(errors, []);
    cases.push('No JavaScript exceptions');
    result.status = 'PASS';
  } finally {
    fs.writeFileSync(path.join(root, '../verification/skin-integration/browser-staging.json'), JSON.stringify(result, null, 2));
    await browser.close();
  }
  process.stdout.write(JSON.stringify(result));
})().catch(error => { process.stderr.write(error.message); process.exitCode = 1; });
