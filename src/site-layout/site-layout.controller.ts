import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { SiteLayoutMenuService } from '@/site-layout/site-layout.service';
import {
  CreateMegaMenuDto,
  CreateMenuDto,
  CreateSubMenuDto,
  UpdateMegaMenuDto,
  UpdateMenuDto,
  UpdateSubMenuDto,
} from '@/site-layout/dto/navigation.dto';
import { UpsertFooterDto } from '@/site-layout/dto/upsert-footer.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { Roles } from '@/auth/decorators/roles.decorator';
import { Permission, UserRole } from '@/users/enums/role.enum';
import { Permissions } from '@/auth/decorators/permissions.decorator';

@ApiTags('Site Layout - Menus')
@ApiConsumes('application/x-www-form-urlencoded')
@Controller('site-layout')
export class SiteLayoutMenuController {
  constructor(private readonly menuService: SiteLayoutMenuService) {}

  // ==================== FOOTER ====================

  @Get('footer')
  @ApiOperation({ summary: 'دریافت اطلاعات فوتر سایت' })
  @ApiResponse({ status: 200, description: 'اطلاعات فوتر برگشت داده شد' })
  getFooter() {
    return this.menuService.getFooter();
  }

  @Put('footer')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
  @ApiBearerAuth()
  @ApiConsumes('application/json', 'application/x-www-form-urlencoded')
  @ApiOperation({ summary: 'ساخت یا بروزرسانی اطلاعات فوتر (ادمین)' })
  @ApiBody({ type: UpsertFooterDto })
  @ApiResponse({ status: 200, description: 'فوتر بروزرسانی شد' })
  @Permissions(Permission.FOOTER_MANAGE)
  upsertFooter(@Body() dto: UpsertFooterDto) {
    return this.menuService.upsertFooter(dto);
  }

  @Delete('footer/reset')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'بازگردانی فوتر به حالت پیش‌فرض (ادمین)' })
  @ApiResponse({ status: 200, description: 'فوتر به حالت پیش‌فرض بازگشت' })
  @Permissions(Permission.FOOTER_MANAGE)
  resetFooter() {
    return this.menuService.resetFooter();
  }

  // ==================== MENUS TREE ====================

  @Get('menus')
  @ApiOperation({ summary: 'دریافت لیست منوها همراه با ساب‌منو و مگامنو' })
  @ApiResponse({ status: 200, description: 'درخت منوها برگشت داده شد' })
  getMenusTree() {
    return this.menuService.getMenusTree();
  }

  // ==================== MENU ====================

  @Post('menus')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
  @ApiBearerAuth()
  @ApiConsumes('application/x-www-form-urlencoded')
  @ApiOperation({ summary: 'ساخت منوی جدید (ادمین)' })
  @ApiBody({ type: CreateMenuDto })
  @ApiResponse({ status: 201, description: 'منو ساخته شد' })
  @Permissions(Permission.MENU_MANAGE)
  createMenu(@Body() dto: CreateMenuDto) {
    return this.menuService.createMenu(dto);
  }

  @Patch('menus/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
  @ApiBearerAuth()
  @ApiConsumes('application/x-www-form-urlencoded')
  @ApiOperation({ summary: 'ویرایش منو (ادمین)' })
  @ApiParam({ name: 'id', description: 'شناسه منو' })
  @ApiBody({ type: UpdateMenuDto })
  @ApiResponse({ status: 200, description: 'منو ویرایش شد' })
  @Permissions(Permission.MENU_MANAGE)
  updateMenu(@Param('id') id: string, @Body() dto: UpdateMenuDto) {
    return this.menuService.updateMenu(id, dto);
  }

  @Delete('menus/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'حذف منو و زیرمجموعه‌های آن (ادمین)' })
  @ApiParam({ name: 'id', description: 'شناسه منو' })
  @ApiResponse({ status: 200, description: 'منو حذف شد' })
  @Permissions(Permission.MENU_MANAGE)
  deleteMenu(@Param('id') id: string) {
    return this.menuService.deleteMenu(id);
  }

  // ==================== SUB-MENU ====================

  @Get('sub-menus')
  @ApiOperation({ summary: 'دریافت لیست ساب‌منوها' })
  @ApiQuery({ name: 'menuId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'لیست ساب‌منوها برگشت داده شد' })
  listSubMenus(@Query('menuId') menuId?: string) {
    return this.menuService.listSubMenus(menuId);
  }

  @Post('sub-menus')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
  @ApiBearerAuth()
  @ApiConsumes('application/x-www-form-urlencoded')
  @ApiOperation({ summary: 'ساخت ساب‌منوی جدید (ادمین)' })
  @ApiBody({ type: CreateSubMenuDto })
  @ApiResponse({ status: 201, description: 'ساب‌منو ساخته شد' })
  @Permissions(Permission.MENU_MANAGE)
  createSubMenu(@Body() dto: CreateSubMenuDto) {
    return this.menuService.createSubMenu(dto);
  }

  @Patch('sub-menus/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
  @ApiBearerAuth()
  @ApiConsumes('application/x-www-form-urlencoded')
  @ApiOperation({ summary: 'ویرایش ساب‌منو (ادمین)' })
  @ApiParam({ name: 'id', description: 'شناسه ساب‌منو' })
  @ApiBody({ type: UpdateSubMenuDto })
  @ApiResponse({ status: 200, description: 'ساب‌منو ویرایش شد' })
  @Permissions(Permission.MENU_MANAGE)
  updateSubMenu(@Param('id') id: string, @Body() dto: UpdateSubMenuDto) {
    return this.menuService.updateSubMenu(id, dto);
  }

  @Delete('sub-menus/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'حذف ساب‌منو و مگامنوهای آن (ادمین)' })
  @ApiParam({ name: 'id', description: 'شناسه ساب‌منو' })
  @ApiResponse({ status: 200, description: 'ساب‌منو حذف شد' })
  @Permissions(Permission.MENU_MANAGE)
  deleteSubMenu(@Param('id') id: string) {
    return this.menuService.deleteSubMenu(id);
  }

  // ==================== MEGA-MENU ====================

  @Get('mega-menus')
  @ApiOperation({ summary: 'دریافت لیست آیتم‌های مگامنو' })
  @ApiQuery({ name: 'subMenuId', required: false, type: String })
  @ApiResponse({ status: 200, description: 'لیست مگامنوها برگشت داده شد' })
  listMegaMenus(@Query('subMenuId') subMenuId?: string) {
    return this.menuService.listMegaMenus(subMenuId);
  }

  @Post('mega-menus')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
  @ApiBearerAuth()
  @ApiConsumes('application/x-www-form-urlencoded')
  @ApiOperation({ summary: 'ساخت آیتم مگامنوی جدید (ادمین)' })
  @ApiBody({ type: CreateMegaMenuDto })
  @ApiResponse({ status: 201, description: 'مگامنو ساخته شد' })
  @Permissions(Permission.MENU_MANAGE)
  createMegaMenu(@Body() dto: CreateMegaMenuDto) {
    return this.menuService.createMegaMenu(dto);
  }

  @Patch('mega-menus/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
  @ApiBearerAuth()
  @ApiConsumes('application/x-www-form-urlencoded')
  @ApiOperation({ summary: 'ویرایش آیتم مگامنو (ادمین)' })
  @ApiParam({ name: 'id', description: 'شناسه مگامنو' })
  @ApiBody({ type: UpdateMegaMenuDto })
  @ApiResponse({ status: 200, description: 'مگامنو ویرایش شد' })
  @Permissions(Permission.MENU_MANAGE)
  updateMegaMenu(@Param('id') id: string, @Body() dto: UpdateMegaMenuDto) {
    return this.menuService.updateMegaMenu(id, dto);
  }

  @Delete('mega-menus/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'حذف آیتم مگامنو (ادمین)' })
  @ApiParam({ name: 'id', description: 'شناسه مگامنو' })
  @ApiResponse({ status: 200, description: 'مگامنو حذف شد' })
  @Permissions(Permission.MENU_MANAGE)
  deleteMegaMenu(@Param('id') id: string) {
    return this.menuService.deleteMegaMenu(id);
  }
}