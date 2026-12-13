const { chromium, aiRoot: root } = require('./runtime.cjs');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const runtime = path.join(root, '.cache/litellm-staging');
const session = JSON.parse(fs.readFileSync(path.join(root, '.cache/care-staging/browser-session.json')));

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const page = await context.newPage();
  const failures = [], cases = [];
  const requests = [];
  page.on('pageerror', () => failures.push('Browser JavaScript exception'));
  page.on('request', r => requests.push(r.url()));
  try {
    const unauth = await context.request.post('http://127.0.0.1:3330/api/v1/assistant/demo/rag/chat', {
      data: { question: 'What time does the fictional demo help desk open?' },
    });
    assert.equal(unauth.status(), 401); cases.push('Unauthenticated FE/Core RAG request denied');
    await page.goto('http://127.0.0.1:3330/login');
    await page.getByLabel('Email', { exact: true }).fill(session.email);
    await page.getByLabel('Mật khẩu', { exact: true }).fill(session.password);
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
    await page.waitForURL(url => !url.pathname.endsWith('/login'));
    cases.push('Real browser login through Next and Core');
    await page.goto('http://127.0.0.1:3330/ai-assistant');
    const panel = page.getByRole('region', { name: 'Demo RAG phi lâm sàng', exact: true });
    await panel.waitFor();
    for (const [question, expected, source] of [
      ['What time does the fictional demo help desk open?', '09:00', 'fictional-help-desk.txt'],
      ['What time does the fictional demo library close?', '18:00', 'fictional-library.txt'],
    ]) {
      await panel.getByLabel('Câu hỏi FAQ demo').selectOption(question);
      const reply = page.waitForResponse(r => r.url().endsWith('/assistant/demo/rag/chat') && r.request().method() === 'POST', { timeout: 90000 });
      await panel.getByRole('button', { name: 'Hỏi tài liệu demo', exact: true }).click();
      const response = await reply;
      assert.equal(response.status(), 201);
      const body = (await response.json()).data;
      assert.equal(body.mode, 'synthetic_only');
      assert.equal(body.insufficient_evidence, false);
      assert.equal(body.embedding_model, 'bge-m3');
      assert.equal(body.llm_model, 'groq/openai/gpt-oss-20b');
      assert.ok(body.answer.includes(expected));
      assert.ok(body.citations.some(c => c.source_name === source));
      await panel.getByText(new RegExp(source.replace('.', '\\.'))).first().waitFor();
      cases.push('Browser → Core → TLS → canonical RAG → LiteLLM embedding/LLM: ' + source);
    }
    // The cached fixture token may have expired; use the session just authenticated in this browser.
    const currentToken = await page.evaluate(() => localStorage.getItem('admin_accessToken'));
    assert.ok(currentToken, 'Fresh browser login must provide an access token');
    const auth = { Authorization: 'Bearer ' + currentToken };
    for (const payload of [{ question: 'Diagnose this patient and prescribe medicine' },
      { question: 'What time does the fictional demo help desk open?', tenant_id: 'other-tenant' }]) {
      const r = await context.request.post('http://127.0.0.1:3330/api/v1/assistant/demo/rag/chat', { headers: auth, data: payload });
      assert.equal(r.status(), 400);
    }
    cases.push('Arbitrary clinical prompts and tenant overrides denied before RAG');
    assert.equal(await page.getByRole('option', { name: 'Tra cứu tài liệu y khoa' }).count(), 0);
    assert.ok(requests.every(url => !/:(4001|11434)\//.test(url)));
    assert.deepEqual(failures, []);
    cases.push('Clinical controls hidden; browser never calls model gateways or receives their keys');
    await panel.screenshot({ path: path.join(runtime, 'browser-rag-demo.png') });
    fs.writeFileSync(path.join(runtime, 'browser-results.json'), JSON.stringify({ passed: cases.length, cases, synthetic_only: true, production_deployed: false }, null, 2));
    console.log(`Browser RAG/LiteLLM staging E2E: ${cases.length} cases passed.`);
  } catch (error) {
    fs.writeFileSync(path.join(runtime, 'browser-results.json'), JSON.stringify({
      status: 'FAIL', passed: cases.length, cases, failure_type: error.name,
      synthetic_only: true, production_deployed: false,
    }, null, 2));
    await page.screenshot({ path: path.join(runtime, 'browser-failure.png'), fullPage: true });
    throw error;
  } finally { await context.close(); await browser.close(); }
})().catch(e => { console.error(e.message); process.exitCode = 1; });
