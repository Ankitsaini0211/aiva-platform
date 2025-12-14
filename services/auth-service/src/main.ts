import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Enable CORS for web and mobile apps
    app.enableCors({
        origin: ['http://localhost:5173', 'http://localhost:19006'], // Vite and Expo
        credentials: true,
    });

    // Enable validation pipes
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
        }),
    );

    const port = process.env.PORT || 3001;
    await app.listen(port);

    console.log(`🚀 Auth Service running on http://localhost:${port}`);
    console.log(`📊 Health check: http://localhost:${port}/health`);
}

bootstrap();
