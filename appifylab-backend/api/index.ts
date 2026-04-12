import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { Request, Response } from 'express';
import { AppModule } from '../src/app.module';
import { configureApplication } from '../src/app.setup';

type RequestHandler = (req: Request, res: Response) => void | Promise<void>;

let cachedHandler: RequestHandler | undefined;

async function getHandler(): Promise<RequestHandler> {
  if (cachedHandler) {
    return cachedHandler;
  }

  const expressApp = express();
  const nestApp = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressApp),
  );

  configureApplication(nestApp);
  await nestApp.init();

  cachedHandler = expressApp as RequestHandler;
  return cachedHandler;
}

export default async function handler(
  req: Request,
  res: Response,
): Promise<void> {
  const app = await getHandler();
  await app(req, res);
}
