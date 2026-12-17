import 'reflect-metadata';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CONTENT_SECURITY_POLICY, listenHost, protect } from './config.js';
import { PAGE_DIR, PageController } from './page.controller.js';

describe('question page', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const dir = mkdtempSync(join(tmpdir(), 'page-'));
    writeFileSync(join(dir, 'view.js'), 'export const x = 1;');
    writeFileSync(join(dir, 'secret.txt'), 'nope');
    const moduleRef = await Test.createTestingModule({
      controllers: [PageController],
      providers: [{ provide: PAGE_DIR, useValue: dir }],
    }).compile();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-class-instance-assignment -- Nest's options type is a class
    const express = moduleRef.createNestApplication<NestExpressApplication>({ bodyParser: false });
    protect(express);
    app = express;
    await app.init();
  });
  afterAll(async () => {
    await app.close();
  });

  it('serves the page at the root with the notice', async () => {
    const res = await request(app.getHttpServer()).get('/');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.text).toContain('Not legal advice');
  });

  it('sends a content security policy that allows only its own origin', async () => {
    const res = await request(app.getHttpServer()).get('/');
    expect(res.headers['content-security-policy']).toBe(CONTENT_SECURITY_POLICY);
    expect(CONTENT_SECURITY_POLICY).toContain("default-src 'self'");
    expect(res.text).not.toMatch(/<style|style=|onclick=|<script(?![^>]*src=)/);
  });

  it('serves the stylesheet', async () => {
    const res = await request(app.getHttpServer()).get('/page/style.css');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/css/);
  });

  it('rejects a request body over the size limit', async () => {
    const res = await request(app.getHttpServer())
      .post('/anything')
      .send({ question: 'x'.repeat(20_000) });
    expect(res.status).toBe(413);
  });

  it('serves the browser modules as JavaScript', async () => {
    const res = await request(app.getHttpServer()).get('/page/view.js');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/javascript/);
    expect(res.text).toBe('export const x = 1;');
  });

  it.each(['/page/secret.txt', '/page/client.js', '/page/..%2Fsecret.txt'])(
    'does not serve %s',
    async (path) => {
      expect((await request(app.getHttpServer()).get(path)).status).toBe(404);
    },
  );
});

describe('listenHost', () => {
  it('defaults to the loopback address', () => {
    expect(listenHost({})).toBe('127.0.0.1');
    expect(listenHost({ HOST: ' ' })).toBe('127.0.0.1');
  });
  it('can be set explicitly', () => {
    expect(listenHost({ HOST: '0.0.0.0' })).toBe('0.0.0.0');
  });
});
