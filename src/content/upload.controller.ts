import { BadRequestException, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { randomBytes } from 'crypto';
import { mkdirSync } from 'fs';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permission, UserRole } from '../users/enums/role.enum';
import { AnyPermissions } from '../auth/decorators/permissions.decorator';
const dir=join(process.cwd(),'uploads'); mkdirSync(dir,{recursive:true});
@ApiTags('Media Upload')
@ApiBearerAuth()
@Controller('admin/media')
@UseGuards(JwtAuthGuard,RolesGuard)
@Roles(UserRole.SUPER_ADMIN,UserRole.ADMIN,UserRole.OPERATOR)
@AnyPermissions(Permission.MEDIA_UPLOAD, Permission.HOME_BANNER_MANAGE, Permission.HOME_TESTIMONIAL_MANAGE, Permission.HOME_MEDIA_MANAGE, Permission.CONTENT_MANAGE, Permission.BRAND_MANAGE, Permission.SEO_MANAGE, Permission.BRANCH_MANAGE, Permission.SLIDER_MANAGE)
export class UploadController {
 @Post('image')
 @ApiOperation({ summary: 'آپلود تصویر برای بنرها، محتوای سایت و شعب' })
 @ApiConsumes('multipart/form-data')
 @ApiBody({ schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary', description: 'فایل تصویر (حداکثر ۸ مگابایت)' } } } })
 @UseInterceptors(FileInterceptor('file',{storage:diskStorage({destination:dir,filename:(_req,file,cb)=>cb(null,`${Date.now()}-${randomBytes(8).toString('hex')}${extname(file.originalname).toLowerCase()}`)}),limits:{fileSize:8*1024*1024},fileFilter:(_req,file,cb)=>{if(!/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) return cb(new BadRequestException('فقط تصویر مجاز است') as any,false); cb(null,true)}}))
 upload(@UploadedFile() file:any){if(!file) throw new BadRequestException('فایل تصویر ارسال نشده است'); return {url:`/uploads/${file.filename}`,filename:file.filename,size:file.size,mimetype:file.mimetype};}
}
