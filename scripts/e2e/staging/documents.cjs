// Full browser integration against guarded staging; never uses real patient data.
const { chromium, aiRoot: root } = require('./runtime.cjs');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const runtime = path.join(root, '.cache/final-integration');
const fixtures = JSON.parse(fs.readFileSync(path.join(root, '.cache/care-staging/fixtures.json')));
const scope = JSON.parse(fs.readFileSync(path.join(root, '.cache/care-staging/scope.json')));
assert.equal(scope.database, 'medicalcare_staging');
const env = Object.fromEntries(fs.readFileSync(path.join(root, '.cache/care-staging/runtime.env'), 'utf8').split(/\r?\n/).filter(x => x.includes('=')).map(x => [x.slice(0,x.indexOf('=')),x.slice(x.indexOf('=')+1)]));

(async () => {
  fs.mkdirSync(runtime, {recursive:true});
  const browser = await chromium.launch({channel:'chrome',headless:true});
  const page = await browser.newPage({viewport:{width:1440,height:1050}});
  const cases=[], errors=[];
  page.on('pageerror', () => errors.push('JavaScript exception'));
  page.on('dialog', d => d.accept());
  const result={status:'FAIL',tested_at:new Date().toISOString(),synthetic_only:true,cases};
  try {
    await page.goto('http://127.0.0.1:3330/admin/login');
    await page.getByLabel('Email',{exact:true}).fill(fixtures.users.admin.email);
    await page.getByLabel('Mật khẩu',{exact:true}).fill(env.STAGING_FIXTURE_PASSWORD);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(url => !url.pathname.endsWith('/login'));
    await page.goto('http://127.0.0.1:3330/admin/documents');
    await page.getByRole('heading',{name:'Quản lý tài liệu',exact:true}).waitFor();
    cases.push('Admin login and Document Management route rendered');
    const marker=crypto.randomBytes(6).toString('hex');
    const files=[0,1].map(i=>({name:`browser-${marker}-${i}.txt`,mimeType:'text/plain',buffer:Buffer.from(`Synthetic browser fixture ${marker} ${i}. The fictional help desk opens at 09:00 and the fictional library closes at 18:00. This contains no patient data.`)}));
    await page.getByLabel('Chọn tài liệu',{exact:true}).setInputFiles(files);
    for(const file of files) await page.getByRole('cell',{name:file.name,exact:true}).waitFor({timeout:90000});
    cases.push('Multi-file upload persisted both documents');
    await page.getByLabel('Tìm tài liệu',{exact:true}).fill(marker);
    await page.getByLabel('Lọc danh mục',{exact:true}).fill('general');
    for(const file of files) await page.getByRole('row').filter({hasText:file.name}).getByText('Đã lập chỉ mục',{exact:true}).waitFor({timeout:180000});
    cases.push('Search/category filter and processing polling show indexed results');
    let first=page.getByRole('row').filter({hasText:files[0].name});
    await first.getByRole('button',{name:'Chi tiết',exact:true}).click();
    await page.getByText('SHA-256',{exact:true}).waitFor();
    const renamed='renamed-'+files[0].name;
    await page.getByLabel('Tên file',{exact:true}).fill(renamed);
    const updated=page.waitForResponse(r=>r.request().method()==='PATCH' && /\/documents\//.test(r.url()));
    await page.getByRole('button',{name:'Lưu thay đổi',exact:true}).click();
    assert.equal((await updated).status(),200);
    await page.getByRole('cell',{name:renamed,exact:true}).waitFor();
    cases.push('Details and metadata update persisted');
    first=page.getByRole('row').filter({hasText:renamed});
    const received=page.waitForEvent('download');
    await first.getByRole('button',{name:'Tải xuống',exact:true}).click();
    const downloaded=await received;
    assert.equal(downloaded.suggestedFilename(),renamed);
    assert.deepEqual(fs.readFileSync(await downloaded.path()),files[0].buffer);
    cases.push('Authenticated browser download matches uploaded bytes and updated filename');
    const duplicate=page.waitForResponse(r=>r.request().method()==='POST' && r.url().endsWith('/documents'));
    await page.getByLabel('Chọn tài liệu',{exact:true}).setInputFiles(files[0]);
    assert.equal((await duplicate).status(),409);
    cases.push('Duplicate upload is rejected and surfaced to the UI');
    for(const name of [renamed,files[1].name]) {
      const row=page.getByRole('row').filter({hasText:name});
      const removal=page.waitForResponse(r=>r.request().method()==='DELETE' && /\/documents\//.test(r.url()));
      await row.getByRole('button',{name:'Xóa',exact:true}).click();
      assert.equal((await removal).status(),202);
      await row.waitFor({state:'detached',timeout:90000});
    }
    cases.push('Both documents disappear only after asynchronous deletion completes');
    assert.deepEqual(errors,[]);
    cases.push('No browser JavaScript errors');
    result.status='PASS';
    await page.screenshot({path:path.join(runtime,'documents-browser.png'),fullPage:true});
  } catch(error) {
    result.failure_type=error.name;
    await page.screenshot({path:path.join(runtime,'documents-browser-failure.png'),fullPage:true});
    process.exitCode=1;
  } finally {
    fs.writeFileSync(path.join(runtime,'documents-browser.json'),JSON.stringify(result,null,2));
    console.log(`Document browser ${result.status}: ${cases.length} checks.`);
    await browser.close();
  }
})();
