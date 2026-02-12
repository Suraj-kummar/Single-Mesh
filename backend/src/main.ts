import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Global validation pipe
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        }),
    );

    // CORS configuration
    app.enableCors({
        origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
        credentials: true,
    });

    // API prefix
    app.setGlobalPrefix('api');

    // Swagger API Documentation
    const config = new DocumentBuilder()
        .setTitle('SignalMesh API')
        .setDescription('Market Intelligence and Manipulation Detection Platform API')
        .setVersion('1.0')
        .addBearerAuth()
        .addTag('auth', 'Authentication endpoints')
        .addTag('market-data', 'Market data and time-series endpoints')
        .addTag('coordination', 'Coordination graph and network analysis')
        .addTag('risk', 'Risk assessment and scoring')
        .addTag('incidents', 'Incident management and archive')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    const port = process.env.PORT || 3000;
    await app.listen(port);

    console.log(`
  ╔══════════════════════════════════════════════════════════╗
  ║                                                          ║
  ║   🛡️  SignalMesh Backend API                             ║
  ║                                                          ║
  ║   Environment: ${process.env.NODE_ENV?.toUpperCase().padEnd(10)} ║
  ║   Port:        ${String(port).padEnd(10)}                                    ║
  ║   API:         http://localhost:${port}/api                     ║
  ║   Docs:        http://localhost:${port}/api/docs                ║
  ║                                                          ║
  ╚══════════════════════════════════════════════════════════╝
  `);
}

bootstrap();
