import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { PAGE_DIR, PageController } from './page.controller.js';

@Module({
  controllers: [PageController],
  // The compiled modules sit in dist/page next to this file once built (pnpm build).
  providers: [{ provide: PAGE_DIR, useValue: join(import.meta.dirname, 'page') }],
})
export class PageModule {}
