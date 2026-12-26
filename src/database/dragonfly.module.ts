import {
  Global,
  Module,
  OnModuleDestroy,
  Inject,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export const DRAGONFLY_CLIENT = 'DRAGONFLY_CLIENT';

@Global()
@Module({
  providers: [
    {
      provide: DRAGONFLY_CLIENT,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const logger = new Logger('DragonFlyDB');
        const host = configService.get<string>('DRAGONFLY_HOST');
        const port = configService.get<number>('DRAGONFLY_PORT');

        const client = new Redis({
          host,
          port,
          password: configService.get<string>('DRAGONFLY_PASSWORD') || undefined,
          maxRetriesPerRequest: 3,
          lazyConnect: true,
        });

        client.on('connect', () => {
          logger.log(`Connected to DragonFlyDB (Redis) at ${host}:${port}`);
        });

        client.on('ready', () => {
          logger.log('DragonFlyDB (Redis) is ready to accept commands');
        });

        client.on('error', (err) => {
          logger.error(`DragonFlyDB connection error: ${err.message}`);
        });

        client.connect().catch((err) => {
          logger.warn(`DragonFlyDB initial connection warning: ${err.message}`);
        });

        return client;
      },
    },
  ],
  exports: [DRAGONFLY_CLIENT],
})
export class DragonflyModule implements OnModuleDestroy {
  constructor(@Inject(DRAGONFLY_CLIENT) private readonly client: Redis) {}

  async onModuleDestroy() {
    await this.client.quit().catch(() => null);
  }
}
