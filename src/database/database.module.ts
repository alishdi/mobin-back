import { Module, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule, InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { DragonflyModule } from './dragonfly.module';
import { PostgresConfigModule } from './postgres-config.module';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const logger = new Logger('MongoDB');
        const uri = config.get<string>('MONGO_URI');

        return {
          uri,
          connectionFactory: (connection: Connection) => {
            if (connection.readyState === 1) {
              logger.log(`Connected to MongoDB (${connection.name})`);
            }
            connection.on('connected', () => {
              logger.log(`Connected to MongoDB (${connection.name})`);
            });
            connection.on('disconnected', () => {
              logger.warn('MongoDB disconnected');
            });
            connection.on('error', (err) => {
              logger.error(`MongoDB connection error: ${err.message}`);
            });
            return connection;
          },
        };
      },
    }),
    DragonflyModule,
    // PostgresConfigModule,
  ],
  exports: [MongooseModule, DragonflyModule],
})
export class DatabaseModule implements OnModuleInit {
  private readonly logger = new Logger(DatabaseModule.name);

  constructor(@InjectConnection() private readonly mongoConnection: Connection) {}

  async onModuleInit() {
    if (this.mongoConnection.readyState !== 1 || !this.mongoConnection.db) {
      throw new Error('MongoDB connection is not ready.');
    }

    // MongoDB multi-document transactions require a replica set or mongos.
    // Fail fast at startup instead of allowing an API mutation to partially run
    // and fail only when it attempts to start a transaction.
    const hello: any = await this.mongoConnection.db.admin().command({ hello: 1 });
    const supportsTransactions = Boolean(hello?.setName) || hello?.msg === 'isdbgrid';
    if (!supportsTransactions) {
      throw new Error(
        'MongoDB transaction support is required. Configure MONGO_URI with replicaSet=rs0 and run MongoDB as a replica set (or use a sharded cluster).',
      );
    }

    this.logger.log(
      `MongoDB transaction-capable topology verified (${hello?.setName || 'mongos'}) on host: ${this.mongoConnection.host}`,
    );
  }
}
