import { test as base, expect } from '@playwright/test';

export const test = base.extend({});

test.afterEach(async ({ page }, testInfo) => {
  testInfo.setTimeout(120000);

  if (testInfo.status !== testInfo.expectedStatus) {
    const error = testInfo.error?.message || 'Unknown test failure';
    const url = page.url();
    const webhookUrl =
      process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/bug-report';

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error, url }),
      });

      const rawText = await response.text();
      console.log('\n--- AI BUG REPORT ---');

      if (!rawText) {
        console.log('Empty response from webhook (check Respond to Webhook node).');
        return;
      }

      try {
        const data = JSON.parse(rawText);
        console.log(data.output || JSON.stringify(data, null, 2));
      } catch {
        console.log(rawText);
      }
    } catch (err) {
      console.error('Webhook call failed:', err.message);
    }
  }
});

export { expect };