import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      // converts incoming query/param/body strings into their DTO types (e.g. "10" -> 10)
      // required for @Type(() => Number) and class-validator decorators like @IsInt to work at all
      transform: true,

      // strips any incoming properties that aren't declared with decorators in the DTO
      // e.g. a random ?foo=bar in the query string just gets silently dropped
      whitelist: true,

      // like whitelist, but throws a 400 instead of silently dropping unknown properties if a route has multiple @Query()-bound DTOs (e.g. filters + pagination),
      // each DTO receives the FULL raw query object, so fields belonging to the other DTO
      // will look "unknown" and get rejected. Merge into one DTO per route to avoid this.
      // forbidNonWhitelisted: true,
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
