import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT','PATCH', 'DELETE', 'OPTIONS'],
    // ✅ ต้องระบุ Authorization ตรงๆ ไม่งั้น preflight block
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  await app.listen(3001);
  console.log('🚀 Server running at http://localhost:3001');
}
bootstrap();
