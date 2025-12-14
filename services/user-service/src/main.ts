import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'uploads');
    if (!existsSync(uploadsDir)) {
        mkdirSync(uploadsDir);
    }

    // Serve static files from uploads directory
    app.useStaticAssets(uploadsDir, {
        prefix: '/files/',
    });

    // Enable CORS for REST and Socket.IO
    app.enableCors({
        origin: [
            'http://localhost:5173',
            'http://localhost:5174',
            'http://localhost:5175',
            'http://localhost:19006',
            'http://10.231.226.244:5174', // User's specific network IP
            'http://10.231.226.244:5173'
        ],
        credentials: true,
    });

    // Enable validation pipes
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
        }),
    );

    const port = process.env.PORT || 3002;
    await app.listen(port);

    console.log(`🚀 User Service running on http://localhost:${port}`);
    console.log(`📊 Health check: http://localhost:${port}/health`);
    console.log(`💬 Socket.IO enabled for real-time messaging`);
    console.log(`📁 File uploads: ${uploadsDir}`);
}

bootstrap();
