require('reflect-metadata');

const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { AppModule } = require('./app.module');

function parseTrustedOrigins(v) {
  return (v || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false, // Required for Better Auth
  });

  app.getHttpAdapter().getInstance().set('trust proxy', true);

  app.enableCors({
    origin: parseTrustedOrigins(process.env.BETTER_AUTH_TRUSTED_ORIGINS),
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const port = Number(process.env.PORT) || 7043;
  await app.listen(port);
}

bootstrap();
