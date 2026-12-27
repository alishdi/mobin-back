import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { join } from 'path';
import { envValidationSchema } from './config/env.validation';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { CatalogModule } from './catalog/catalog.module';
import { ClientApiModule } from './client-api/client-api.module';
import { SiteLayoutModule } from './site-layout/site-layout.module';
import { AdminModule } from './admin/admin.module';
import { ExternalCatalogModule } from './catalog/external-catalog.module';
import { ContentModule } from './content/content.module';
import { BranchesModule } from './branches/branches.module';
import { ConsultationRequestsModule } from './consultation-requests/consultation-requests.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [join(process.cwd(), '.env'), join(__dirname, '..', '.env')],
      validationSchema: envValidationSchema,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120,
      },
    ]),
    DatabaseModule,
    UsersModule,
    AuthModule,
    CatalogModule,
    ClientApiModule,
    SiteLayoutModule,
    AdminModule,
    ExternalCatalogModule,
    ContentModule,
    BranchesModule,
    ConsultationRequestsModule
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
