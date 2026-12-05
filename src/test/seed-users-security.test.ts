import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('disabled account bootstrap endpoint', () => {
  it('rejects account creation regardless of credentials or request method', async () => {
    const source = readFileSync('supabase/functions/seed-users/index.ts', 'utf8');
    let handler: ((request: Request) => Response) | undefined;
    // Execute the real entrypoint with only the serving API available.
    // Any attempt to access privileged services fails this regression test.
    new Function('Deno', 'Response', source)({
      serve: (callback: (request: Request) => Response) => { handler = callback; },
    }, Response);
    if (!handler) throw new Error('Endpoint did not register a handler');

    for (const method of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']) {
      for (const headers of [{}, { Authorization: 'Bearer untrusted' }]) {
        const response = handler(new Request('https://example.test/seed-users', { method, headers }));
        expect(response.status).toBe(410);
        expect(await response.json()).toEqual({ error: 'This bootstrap endpoint is disabled.' });
      }
    }
  });
});