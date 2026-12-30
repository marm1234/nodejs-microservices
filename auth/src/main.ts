import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './module/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const httpPrefix = config.get<string>('HTTP_PREFIX', '/api/auth');
  const httpPort = config.get<string>('HTTP_PORT', '9001');
  const httpHost = config.get<string>('HTTP_HOST', 'localhost');
  const serviceName = config.get<string>('SERVICE_NAME', 'auth');

  app.setGlobalPrefix(httpPrefix);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const swaggerConfig = new DocumentBuilder()
    .setTitle(`${serviceName} microservice`)
    .setDescription('API Documentation')
    .addServer(`http://${httpHost}:${httpPort}`)
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(`${httpPrefix}/docs`, app, document);

  await app.listen(Number(httpPort));
}
bootstrap();