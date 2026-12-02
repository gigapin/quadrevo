import { once } from 'node:events';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import express, { type ErrorRequestHandler } from 'express';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';
import app from '../../src/Kernel/ExpressApp.ts';
import { AppError } from '../../src/Kernel/Exception/AppError.ts';
import errorHandler from '../../src/Kernel/Middleware/ErrorHandler.ts';

const fixtures = express();
const lateError = new Error('Failure during response');

fixtures.get('/forbidden', () => {
  throw new AppError('forbidden');
});
fixtures.get('/conflict', () => {
  throw new AppError('conflict', 'The resource already exists.');
});
fixtures.get('/validation', () => {
  z.string().parse(42);
});
fixtures.get('/unknown', async () => {
  await Promise.reject(new Error('Internal diagnostic message'));
});
fixtures.get('/headers-sent', (req, res) => {
  res.type('text/plain').write('Response started. ');
  throw lateError;
});
fixtures.use(errorHandler);

const handleLateError: ErrorRequestHandler = (error: unknown, req, res, next) => {
  if (error === lateError) {
    res.end('Original error forwarded.');
    return;
  }
  next(error);
};
fixtures.use(handleLateError);

const servers: Server[] = [];
let baseUrl: string;
let fixtureUrl: string;

async function listen(application: typeof app): Promise<string> {
  const server = application.listen(0, '127.0.0.1');
  servers.push(server);
  await once(server, 'listening');
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${String(port)}`;
}

beforeAll(async () => {
  [baseUrl, fixtureUrl] = await Promise.all([listen(app), listen(fixtures)]);
});

afterAll(async () => {
  await Promise.all(servers.filter((server) => server.listening).map((server) => new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  })));
});

async function expectProblem(response: Response, expected: {
  status: number;
  type: string;
  title: string;
  instance: string;
  detail?: string;
}): Promise<void> {
  expect(response.status).toBe(expected.status);
  expect(response.headers.get('content-type')).toMatch(/^application\/problem\+json(?:;|$)/);
  expect(await response.json()).toEqual({
    ...expected,
    type: `https://quadrevo.it/probs/${expected.type}`,
  });
}

describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
    const res = await fetch(`${baseUrl}/health`);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ status: 'ok' });
  });
});

describe('Problem Details', () => {
  it('returns 404 for an unknown route', async () => {
    await expectProblem(await fetch(`${baseUrl}/nope`), {
      status: 404,
      type: 'not-found',
      title: 'Not Found',
      instance: '/nope',
    });
  });

  it('returns 401 for a user route that rejects the request', async () => {
    const path = '/api/v1/users/101';
    await expectProblem(await fetch(`${baseUrl}${path}`), {
      status: 401,
      type: 'not-authorized',
      title: 'Unauthorized',
      instance: path,
    });
  });

  it.each([
    { status: 403, type: 'forbidden', title: 'Forbidden', instance: '/forbidden' },
    {
      status: 409,
      type: 'conflict',
      title: 'Conflict',
      instance: '/conflict',
      detail: 'The resource already exists.',
    },
    { status: 422, type: 'validation', title: 'Validation Failed', instance: '/validation' },
    { status: 500, type: 'unknown-error', title: 'Internal Server Error', instance: '/unknown' },
  ])('returns $status for $instance', async (problem) => {
    await expectProblem(await fetch(`${fixtureUrl}${problem.instance}`), problem);
  });

  it.each([
    {
      status: 400,
      type: 'malformed-json',
      title: 'Malformed JSON',
      body: '{"value":',
    },
    {
      status: 413,
      type: 'body-too-large',
      title: 'Request Body Too Large',
      body: JSON.stringify({ value: 'x'.repeat(1024 * 1024) }),
    },
  ])('returns $status for $type', async ({ body, ...problem }) => {
    const instance = '/api/v1/users';
    const res = await fetch(`${baseUrl}${instance}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    });
    await expectProblem(res, { ...problem, instance });
  });

  it('forwards the original error after the headers have been sent', async () => {
    const res = await fetch(`${fixtureUrl}/headers-sent`);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('Response started. Original error forwarded.');
  });
});
