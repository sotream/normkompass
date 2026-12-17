import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpException,
  Inject,
  Ip,
  Post,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigurationError, type AnswerResponse } from '@normkompass/answer';
import { ASK_LIMITS, AskLimits, withTimeout } from './limits.js';
import { ASK_SERVICE, type AskPort } from './ask.service.js';
import { MAX_QUESTION_LENGTH } from './search.controller.js';

interface AskBody {
  question?: unknown;
}

@Controller('ask')
export class AskController {
  constructor(
    @Inject(ASK_SERVICE) private readonly service: AskPort,
    @Inject(ASK_LIMITS) private readonly limits: AskLimits,
  ) {}

  @Post()
  @HttpCode(200)
  async post(@Body() body: AskBody, @Ip() client: string): Promise<AnswerResponse> {
    if (!this.limits.allowRequest(client)) {
      throw new HttpException('Too many requests, wait a moment', 429);
    }
    const { question } = body;
    if (typeof question !== 'string' || question.trim() === '') {
      throw new BadRequestException('"question" must be a non-empty string');
    }
    if (question.length > MAX_QUESTION_LENGTH) {
      throw new BadRequestException(
        `"question" must have at most ${MAX_QUESTION_LENGTH} characters`,
      );
    }
    if (!this.limits.takeModelCall()) {
      throw new HttpException('Daily limit of model calls reached, try again tomorrow', 429);
    }
    try {
      return await withTimeout(this.service.ask(question.trim()), this.limits.options.timeoutMs);
    } catch (error) {
      if (error instanceof ConfigurationError) throw new ServiceUnavailableException(error.message);
      throw error;
    }
  }
}
