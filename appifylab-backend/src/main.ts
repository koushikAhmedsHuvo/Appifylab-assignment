import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import { configureApplication } from './app.setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApplication(app);

  const port = process.env.PORT ?? 8089;
  await app.listen(port);

  const appUrl = await app.getUrl();
  Logger.log(`Server running at: ${appUrl}`, 'Bootstrap');
  Logger.log(`Swagger running at: ${appUrl}/api-docs`, 'Bootstrap');
}
bootstrap();
