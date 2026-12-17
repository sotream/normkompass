import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Controller, Get, Header, Inject, NotFoundException, Param } from '@nestjs/common';
import { PAGE_HTML } from './page/page.js';

export const PAGE_DIR = Symbol('PAGE_DIR');

/** The only files served under /page: the compiled browser modules. */
const SCRIPTS = new Set(['client.js', 'view.js']);

/** Serves the question page and its two browser modules from the same origin as POST /ask. */
@Controller()
export class PageController {
  constructor(@Inject(PAGE_DIR) private readonly dir: string) {}

  @Get()
  @Header('content-type', 'text/html; charset=utf-8')
  index(): string {
    return PAGE_HTML;
  }

  @Get('page/:file')
  @Header('content-type', 'text/javascript; charset=utf-8')
  async script(@Param('file') file: string): Promise<string> {
    if (!SCRIPTS.has(file)) throw new NotFoundException();
    try {
      return await readFile(join(this.dir, file), 'utf8');
    } catch {
      throw new NotFoundException();
    }
  }
}
