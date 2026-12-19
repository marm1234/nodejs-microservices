import { NestFactory } from '@nestjs/core';
import { AppModule } from './module/app.module';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const httpPrefix = config.get<string>('HTTP_PREFIX', '/api/account');
  const httpPort = config.get<string>('HTTP_PORT', '9000');
  const httpHost = config.get<string>('HTTP_HOST', 'localhost');
  const serviceName = config.get<string>('SERVICE_NAME', 'account');

  app.setGlobalPrefix(httpPrefix);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const configSwagger = new DocumentBuilder()
    .setTitle(`${serviceName} microservice`)
    .setDescription('API Documentation')
    .addServer(`http://${httpHost}:${httpPort}${httpPrefix}`)
    .build();

  const document = SwaggerModule.createDocument(app, configSwagger);
  SwaggerModule.setup(`${httpPrefix}/docs`, app, document);

  await app.listen(Number(httpPort));
}
bootstrap();
