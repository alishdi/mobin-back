import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MenuSchema } from './schemas/menu.schema';
import { SubMenuSchema } from './schemas/sub-menu.schema';
import { MegaMenuSchema } from './schemas/mega-menu.schema';
import { SiteLayoutMenuController } from './site-layout.controller'; 
import { SiteLayoutMenuService } from './site-layout.service'; 
import {  FooterSchema } from './schemas/footer.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Menu', schema: MenuSchema },
      { name: 'SubMenu', schema: SubMenuSchema },
      { name: 'MegaMenu', schema: MegaMenuSchema },
      { name: 'Footer', schema: FooterSchema },
    ]),
  ],
  controllers: [SiteLayoutMenuController],
  providers: [SiteLayoutMenuService],
  exports: [SiteLayoutMenuService],
})
export class SiteLayoutModule {}