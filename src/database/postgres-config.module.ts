import { Module, Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const logger = new Logger('PostgreSQL');
        const enabled =
          config.get<string>('POSTGRES_ENABLED') === 'true' ||
          Boolean(config.get<boolean>('POSTGRES_ENABLED'));

        if (!enabled) {
          logger.log('PostgreSQL module loaded in stand-by mode (POSTGRES_ENABLED=false)');
          return {
            type: 'postgres',
            host: config.get<string>('POSTGRES_HOST') || 'localhost',
            port: Number(config.get<number>('POSTGRES_PORT') || 5432),
            username: config.get<string>('POSTGRES_USER') || 'postgres',
            password: config.get<string>('POSTGRES_PASSWORD') || 'postgres',
            database: config.get<string>('POSTGRES_DB') || 'postgres',
            autoLoadEntities: true,
            synchronize: false,
            retryAttempts: 0,
            autoLoadModels: false,
          } as any;
        }

        const host = config.get<string>('POSTGRES_HOST') || 'localhost';
        const port = Number(config.get<number>('POSTGRES_PORT') || 5432);
        const db = config.get<string>('POSTGRES_DB') || 'postgres';
        logger.log(`Connecting to PostgreSQL at ${host}:${port}/${db}...`);

        return {
          type: 'postgres',
          host,
          port,
          username: config.get<string>('POSTGRES_USER'),
          password: config.get<string>('POSTGRES_PASSWORD'),
          database: db,
          autoLoadEntities: true,
          synchronize: config.get<string>('NODE_ENV') !== 'production',
          retryAttempts: 2,
        };
      },
    }),
  ],
  exports: [TypeOrmModule],
})
export class PostgresConfigModule {}
