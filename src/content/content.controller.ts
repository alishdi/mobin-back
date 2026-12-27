import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Model } from 'mongoose';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions, AnyPermissions } from '../auth/decorators/permissions.decorator';
import { Permission, UserRole } from '../users/enums/role.enum';
import { ContentService } from './content.service';
import { UpsertContentDto } from './dto/content.dto';
import { UpsertHomeBannerDto } from './dto/upsert-home-banner.dto';
import { UpsertHomeMediaDto } from './dto/upsert-home-media.dto';
import { Content } from './schemas/content.schema';
import { CreateContentFaqDto, UpdateContentQuestionDto } from './dto/content-question.dto';
import { HomeBanner, HomeFeature, HomeMedia, HomeTestimonial } from './schemas/homepage.schema';
import { HomeBenefit } from './schemas/home-benefit.schema';
import { ContentQuestion } from './schemas/content-question.schema';
import { SiteReview } from './schemas/site-review.schema';
import { SeoSettings } from './schemas/seo-settings.schema';

const ADMIN_ROLES = [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR];

@ApiTags('Content Management')
@Controller()
export class ContentController {
  constructor(
    private readonly service: ContentService,
    @InjectModel(Content.name) private readonly contents: Model<Content>,
    @InjectModel(HomeTestimonial.name) private readonly testimonials: Model<HomeTestimonial>,
    @InjectModel(HomeMedia.name) private readonly media: Model<HomeMedia>,
    @InjectModel(HomeFeature.name) private readonly features: Model<HomeFeature>,
    @InjectModel(HomeBanner.name) private readonly banners: Model<HomeBanner>,
    @InjectModel(HomeBenefit.name) private readonly benefits: Model<HomeBenefit>,
    @InjectModel(ContentQuestion.name) private readonly questions: Model<ContentQuestion>,
    @InjectModel(SiteReview.name) private readonly reviews: Model<SiteReview>,
    @InjectModel(SeoSettings.name) private readonly seoSettings: Model<SeoSettings>,
  ) {}

  // Site-wide SEO settings are public for metadata rendering; mutation is admin-only.
  @Get('seo/settings')
  async publicSeoSettings() {
    const settings = await this.seoSettings.findOne({ key: 'site' }).lean();
    return settings || {
      key: 'site', siteName: 'مبین خودرو', defaultTitle: 'مبین خودرو | فروش اقساط خودروهای داخلی و وارداتی',
      defaultDescription: 'شرایط فروش اقساطی خودروهای داخلی و وارداتی در مبین خودرو.',
      homeTitle: 'فروش اقساطی خودروهای داخلی و وارداتی | مبین خودرو',
      homeDescription: 'فروش اقساطی خودرو با شرایط شفاف و اقساط منعطف در مبین خودرو.',
      defaultOgImage: '/logo2.png', organizationName: 'مبین خودرو',
      organizationLogo: 'https://mobinkhodro.com/logo2.png', googleSiteVerification: '', defaultKeywords: [],
      robotsIndex: true, robotsFollow: true,
    };
  }

  @Get('admin/seo/settings')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.SEO_MANAGE) @ApiBearerAuth()
  async adminSeoSettings() {
    return (await this.seoSettings.findOne({ key: 'site' }).lean()) || this.publicSeoSettings();
  }

  @Patch('admin/seo/settings')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.SEO_MANAGE) @ApiBearerAuth()
  async saveSeoSettings(@Body() body: any) {
    const siteName = String(body?.siteName || '').trim();
    const defaultTitle = String(body?.defaultTitle || '').trim();
    const defaultDescription = String(body?.defaultDescription || '').trim();
    if (siteName.length < 2 || defaultTitle.length < 5 || defaultDescription.length < 10) throw new BadRequestException('نام سایت، عنوان پیش‌فرض و توضیحات SEO معتبر الزامی است');
    const update = {
      key: 'site', siteName, defaultTitle, defaultDescription,
      homeTitle: String(body?.homeTitle || '').trim() || defaultTitle,
      homeDescription: String(body?.homeDescription || '').trim() || defaultDescription,
      defaultOgImage: String(body?.defaultOgImage || '/logo2.png').trim(),
      organizationName: String(body?.organizationName || siteName).trim(),
      organizationLogo: String(body?.organizationLogo || '').trim(),
      googleSiteVerification: String(body?.googleSiteVerification || '').trim(),
      defaultKeywords: Array.isArray(body?.defaultKeywords) ? body.defaultKeywords.map((value: any) => String(value).trim()).filter(Boolean).slice(0, 30) : [],
      robotsIndex: body?.robotsIndex !== false,
      robotsFollow: body?.robotsFollow !== false,
    };
    return this.seoSettings.findOneAndUpdate({ key: 'site' }, { $set: update }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }).lean();
  }

  // Public homepage content. The two CMS pages are edited through the existing
  // /admin/content endpoints and are exposed here in one stable homepage contract.
  private async getHomepageContent() {
    const slugs = ['homepage-intro', 'homepage-seo-bottom', 'خرید-اقساطی-خودرو'];
    const pages = await this.contents.find({ type: 'page', slug: { $in: slugs }, status: 'published' })
      .select('title slug excerpt body image link steps metaTitle metaDescription updatedAt')
      .lean()
      .exec();
    const bySlug = new Map<string, any>(pages.map((page: any): [string, any] => [page.slug, page]));
    return {
      intro: bySlug.get('homepage-intro') || null,
      purchaseGuide: bySlug.has('homepage-seo-bottom')
        ? {
            ...(bySlug.get('homepage-seo-bottom') as any),
            image: (bySlug.get('homepage-seo-bottom') as any).image || (bySlug.get('خرید-اقساطی-خودرو') as any)?.image || '',
            link: (bySlug.get('homepage-seo-bottom') as any).link || '/content/خرید-اقساطی-خودرو',
          }
        : bySlug.get('خرید-اقساطی-خودرو') || null,
    };
  }

  @Get('home/content')
  @ApiOperation({ summary: 'دریافت محتوای بخش شرایط فروش فوری و راهنمای خرید اقساطی صفحه اصلی' })
  async homeContent() {
    return this.getHomepageContent();
  }

  @Get('home')
  @ApiOperation({ summary: 'دریافت یکجای داده‌های اصلی صفحه نخست' })
  async homepage() {
    const [content, banners, testimonials, media, features, benefits] = await Promise.all([
      this.getHomepageContent(),
      this.banners.find({ isActive: true }).sort({ order: 1, updatedAt: -1 }).lean().exec(),
      this.testimonials.find({ isActive: true }).sort({ order: 1 }).lean().exec(),
      this.media.find({ isActive: true }).sort({ order: 1 }).lean().exec(),
      this.features.find({ isActive: true }).sort({ section: 1, order: 1 }).lean().exec(),
      this.benefits.find({ isActive: true }).sort({ order: 1, number: 1 }).limit(10).lean().exec(),
    ]);
    return {
      content,
      banners: banners.map((banner: any) => this.normalizeBannerImages(banner)),
      testimonials,
      media,
      features,
      benefits,
    };
  }

  private normalizeBannerImages(banner: any) {
    const desktopImage = banner.desktopImage || banner.image || '';
    const mobileImage = banner.mobileImage || desktopImage;
    return { ...banner, image: desktopImage, desktopImage, mobileImage };
  }

  // Public homepage data
  @Get('home/testimonials')
  async homeTestimonials() { return this.testimonials.find({ isActive: true }).sort({ order: 1 }).lean(); }

  @Get('home/media')
  async homeMedia() { return this.media.find({ isActive: true }).sort({ order: 1 }).lean(); }

  @Get('home/banner')
  async homeBanner() { const items = await this.banners.find({ isActive: true }).sort({ order: 1, updatedAt: -1 }).lean(); return items.map((item: any) => this.normalizeBannerImages(item)); }

  @Get('home/features')
  async homeFeatures() { return this.features.find({ isActive: true }).sort({ section: 1, order: 1 }).lean(); }

  @Get('home/benefits')
  async homeBenefits() { return this.benefits.find({ isActive: true }).sort({ order: 1, number: 1 }).limit(10).lean(); }

  // Homepage management
  @Get('admin/home/banner')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @AnyPermissions(Permission.HOME_BANNER_MANAGE, Permission.SLIDER_MANAGE) @ApiBearerAuth()
  async adminHomeBanner() {
    const items = await this.banners.find().sort({ order: 1, updatedAt: -1 }).lean();
    return items.map((item: any) => this.normalizeBannerImages(item));
  }

  @Post('admin/home/banner')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @AnyPermissions(Permission.HOME_BANNER_MANAGE, Permission.SLIDER_MANAGE) @ApiBearerAuth()
  @ApiBody({ type: UpsertHomeBannerDto })
  @ApiOperation({ summary: 'ایجاد یا بروزرسانی اسلاید با تصویر مستقل دسکتاپ و موبایل' })
  async saveHomeBanner(@Body() body: UpsertHomeBannerDto) {
    const slug = String(body?.slug || '').trim();
    const desktopImage = String(body?.desktopImage || body?.image || '').trim();
    const mobileImage = String(body?.mobileImage || desktopImage).trim();
    if (!desktopImage || !slug) throw new BadRequestException('شناسه و تصویر دسکتاپ اسلاید الزامی است');
    const payload = {
      slug,
      image: desktopImage, // legacy field retained for older frontend builds
      desktopImage,
      mobileImage,
      alt: String(body?.alt || 'بنر مبین خودرو').trim(),
      title: String(body?.title || '').trim(),
      link: String(body?.link || '').trim(),
      order: Number(body?.order) || 0,
      isActive: body?.isActive !== false,
    };
    const saved = await this.banners.findOneAndUpdate(
      { slug },
      { $set: payload },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
    return this.normalizeBannerImages(saved);
  }

  @Delete('admin/home/banner/:id')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @AnyPermissions(Permission.HOME_BANNER_MANAGE, Permission.SLIDER_MANAGE) @ApiBearerAuth()
  async deleteHomeBanner(@Param('id') id: string) {
    const deleted = await this.banners.findByIdAndDelete(id).lean();
    if (!deleted) throw new NotFoundException('اسلاید موردنظر پیدا نشد');
    return { deleted: true };
  }

  @Get('admin/home/testimonials')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_TESTIMONIAL_MANAGE) @ApiBearerAuth()
  async adminHomeTestimonials() { return this.testimonials.find().sort({ order: 1 }).lean(); }

  @Post('admin/home/testimonials')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_TESTIMONIAL_MANAGE) @ApiBearerAuth()
  async saveHomeTestimonial(@Body() body: any) {
    const slug = String(body?.slug || '').trim(), name = String(body?.name || '').trim();
    if (!slug || !name || !String(body?.quote || '').trim()) throw new BadRequestException('شناسه، نام مشتری و متن نظر الزامی است');
    return this.testimonials.findOneAndUpdate({ slug }, { $set: { slug, name, location: String(body?.location || ''), quote: String(body?.quote || ''), rating: Math.max(1, Math.min(5, Number(body?.rating) || 5)), image: String(body?.image || ''), order: Number(body?.order) || 0, isActive: body?.isActive !== false } }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }).lean();
  }

  @Delete('admin/home/testimonials/:id')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_TESTIMONIAL_MANAGE) @ApiBearerAuth()
  async deleteHomeTestimonial(@Param('id') id: string) { await this.testimonials.findByIdAndDelete(id); return { deleted: true }; }

  @Get('admin/home/media')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_MEDIA_MANAGE) @ApiBearerAuth()
  async adminHomeMedia() { return this.media.find().sort({ order: 1 }).lean(); }

  @Post('admin/home/media')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_MEDIA_MANAGE) @ApiBearerAuth()
  @ApiBody({ type: UpsertHomeMediaDto })
  @ApiOperation({ summary: 'ایجاد یا ویرایش رسانه صفحه اصلی؛ لینک خبر اختیاری است و پسوند لوگو حفظ می‌شود' })
  async saveHomeMedia(@Body() body: UpsertHomeMediaDto) {
    const slug = String(body?.slug || '').trim();
    const name = String(body?.name || '').trim();
    // Accept both the canonical `logo` field and the legacy shared-form `image` field.
    // Store the exact path sent by the admin; never infer or rewrite its extension.
    const logo = String(body?.logo || body?.image || '').trim();

    if (!slug || !name || !logo) {
      throw new BadRequestException('شناسه، نام رسانه و تصویر لوگو الزامی است');
    }

    const rawUrl = body?.url !== undefined ? body.url : body?.link;
    const url = rawUrl === undefined ? undefined : String(rawUrl || '').trim();

    // Links may be empty (a logo-only media mention), absolute HTTP(S), or an
    // application-relative path. Reject executable/unknown protocols.
    if (url && !url.startsWith('/') && !/^https?:\/\//i.test(url)) {
      throw new BadRequestException('لینک رسانه باید آدرس HTTP(S) یا مسیر داخلی معتبر باشد');
    }
    if (url?.startsWith('//')) {
      throw new BadRequestException('لینک رسانه نامعتبر است');
    }

    const update: Record<string, any> = {
      slug,
      name,
      logo,
      order: body?.order !== undefined ? Number(body.order) : 0,
      isActive: body?.isActive !== false,
    };
    if (url !== undefined) update.url = url;

    return this.media.findOneAndUpdate(
      { slug },
      { $set: update },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
  }

  @Delete('admin/home/media/:id')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_MEDIA_MANAGE) @ApiBearerAuth()
  async deleteHomeMedia(@Param('id') id: string) { await this.media.findByIdAndDelete(id); return { deleted: true }; }

  @Get('admin/home/benefits')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_BENEFIT_MANAGE) @ApiBearerAuth()
  async adminHomeBenefits() { return this.benefits.find().sort({ order: 1, number: 1 }).limit(10).lean(); }

  @Post('admin/home/benefits')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_BENEFIT_MANAGE) @ApiBearerAuth()
  async saveHomeBenefit(@Body() body: any) {
    const slug = String(body?.slug || '').trim(), title = String(body?.title || '').trim(), number = Number(body?.number);
    if (!slug || !title || !Number.isInteger(number) || number < 1 || number > 10) throw new BadRequestException('شناسه، عنوان و شماره بین ۱ تا ۱۰ الزامی است');
    const existing = await this.benefits.findOne({ slug }).lean();
    const count = await this.benefits.countDocuments();
    if (!existing && count >= 10) throw new BadRequestException('حداکثر ۱۰ مزیت قابل ثبت است');
    const numberOwner = await this.benefits.findOne({ number, slug: { $ne: slug } }).lean();
    if (numberOwner) throw new BadRequestException('این شماره قبلاً برای مزیت دیگری ثبت شده است');
    return this.benefits.findOneAndUpdate({ slug }, { $set: { slug, number, title, subtitle: String(body?.subtitle || ''), description: String(body?.description || ''), order: Number(body?.order ?? number) || number, isActive: body?.isActive !== false } }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }).lean();
  }

  @Delete('admin/home/benefits/:id')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_BENEFIT_MANAGE) @ApiBearerAuth()
  async deleteHomeBenefit(@Param('id') id: string) { await this.benefits.findByIdAndDelete(id); return { deleted: true }; }

  @Post('admin/home/:kind/reorder')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @AnyPermissions(Permission.HOME_MANAGE, Permission.HOME_BANNER_MANAGE, Permission.HOME_TESTIMONIAL_MANAGE, Permission.HOME_MEDIA_MANAGE, Permission.HOME_BENEFIT_MANAGE) @ApiBearerAuth()
  async reorderHomepageItems(@Param('kind') kind: string, @Body() body: any, @Req() req: any) {
    const model: Model<any> | null = kind === 'banner' ? this.banners : kind === 'testimonials' ? this.testimonials : kind === 'media' ? this.media : kind === 'benefits' ? this.benefits : kind === 'features' ? this.features : null;
    if (!model) throw new BadRequestException('نوع اسلایدر معتبر نیست');
    const requiredPermission: Record<string, Permission> = { banner: Permission.HOME_BANNER_MANAGE, testimonials: Permission.HOME_TESTIMONIAL_MANAGE, media: Permission.HOME_MEDIA_MANAGE, benefits: Permission.HOME_BENEFIT_MANAGE, features: Permission.HOME_MANAGE };
    if (req?.user?.role !== UserRole.SUPER_ADMIN && !(req?.user?.permissions || []).includes(requiredPermission[kind])) throw new ForbiddenException('مجوز مرتب‌سازی این بخش برای شما فعال نیست');
    const items = Array.isArray(body?.items) ? body.items : [];
    if (!items.length) throw new BadRequestException('فهرست ترتیب جدید خالی است');
    const operations = items.map((item: any, index: number) => {
      const id = String(item?.id || item?._id || '').trim();
      if (!id) throw new BadRequestException('شناسه یکی از آیتم‌ها معتبر نیست');
      return { updateOne: { filter: { _id: id }, update: { $set: { order: index + 1, ...(kind === 'benefits' ? { number: index + 1 } : {}) } } } };
    });
    await model.bulkWrite(operations, { ordered: true });
    return { saved: true, count: operations.length };
  }

  @Get('admin/home/features')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_MANAGE) @ApiBearerAuth()
  async adminHomeFeatures() { return this.features.find().sort({ section: 1, order: 1 }).lean(); }

  @Post('admin/home/features')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_MANAGE) @ApiBearerAuth()
  async saveHomeFeature(@Body() body: any) {
    const slug = String(body?.slug || '').trim();
    if (!slug || !String(body?.title || '').trim() || !String(body?.eyebrow || '').trim()) throw new BadRequestException('شناسه، عنوان و عنوان کوچک ویژگی الزامی است');
    return this.features.findOneAndUpdate({ slug }, { $set: { ...body, slug } }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }).lean();
  }

  @Delete('admin/home/features/:id')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.HOME_MANAGE) @ApiBearerAuth()
  async deleteHomeFeature(@Param('id') id: string) { await this.features.findByIdAndDelete(id); return { deleted: true }; }

  // Article FAQs and public news questions
  @Get('content/:type/:slug/questions')
  async publicContentQuestions(@Param('type') type: string, @Param('slug') slug: string, @Query('page') page = '1', @Query('limit') limit = '10') {
    if (!['article', 'news'].includes(type)) throw new BadRequestException('نوع محتوا معتبر نیست');
    const kind = type === 'article' ? 'faq' : 'user';
    const status = type === 'article' ? 'published' : 'answered';
    return this.paginate(this.questions, { contentType: type, contentSlug: decodeURIComponent(slug), kind, status }, page, limit, { order: 1, createdAt: -1 }, 'question answer authorName status order createdAt');
  }

  @Post('content/news/:slug/questions')
  async submitNewsQuestion(@Param('slug') slug: string, @Body() body: any) {
    await this.service.get('news', decodeURIComponent(slug));
    const question = String(body?.question || '').trim(), authorName = String(body?.authorName || '').trim();
    if (question.length < 5 || question.length > 500 || authorName.length < 2) throw new BadRequestException('نام و پرسش معتبر الزامی است');
    return this.questions.create({ contentType: 'news', contentSlug: decodeURIComponent(slug), kind: 'user', question, authorName, authorPhone: String(body?.authorPhone || '').trim().slice(0, 30), status: 'pending' });
  }

  @Get('admin/content/:type/:slug/questions')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @AnyPermissions(Permission.FAQ_MANAGE, Permission.NEWS_QUESTIONS_MANAGE) @ApiBearerAuth()
  async adminContentQuestions(@Param('type') type: string, @Param('slug') slug: string, @Query('kind') kind?: string, @Query('page') page = '1', @Query('limit') limit = '10', @Req() req?: any) {
    if (!['article', 'news'].includes(type)) throw new BadRequestException('نوع محتوا معتبر نیست');
    const neededPermission = type === 'article' ? Permission.FAQ_MANAGE : Permission.NEWS_QUESTIONS_MANAGE;
    if (req?.user?.role !== UserRole.SUPER_ADMIN && !(req?.user?.permissions || []).includes(neededPermission)) throw new ForbiddenException('دسترسی این نوع پرسش و پاسخ برای شما فعال نیست');
    const selectedKind = kind || (type === 'article' ? 'faq' : 'user');
    return this.paginate(this.questions, { contentType: type, contentSlug: decodeURIComponent(slug), kind: selectedKind }, page, limit, { createdAt: -1 });
  }

  @Post('admin/content/:type/:slug/questions')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.FAQ_MANAGE) @ApiBearerAuth()
  async createContentFaq(@Param('type') type: string, @Param('slug') slug: string, @Body() body: CreateContentFaqDto) {
    if (type !== 'article') throw new BadRequestException('FAQ مدیریتی برای مقالات ثبت می‌شود');
    const decodedSlug = decodeURIComponent(slug);
    if (decodedSlug !== 'homepage') await this.service.get('article', decodedSlug, true);
    const question = String(body?.question || '').trim(), answer = String(body?.answer || '').trim();
    if (question.length < 5 || answer.length < 2) throw new BadRequestException('سؤال و پاسخ الزامی است');
    const faqCount = await this.questions.countDocuments({ contentType: 'article', contentSlug: decodedSlug, kind: 'faq' });
    const maxFaqs = decodedSlug === 'homepage' ? 30 : 5;
    if (faqCount >= maxFaqs) throw new BadRequestException(`برای این بخش حداکثر ${maxFaqs} پرسش متداول ثبت می‌شود`);
    return this.questions.create({ contentType: 'article', contentSlug: decodedSlug, kind: 'faq', question, answer, status: body?.status === 'draft' ? 'pending' : 'published', order: Number(body?.order) || 0 });
  }

  @Patch('admin/content/questions/:id')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @AnyPermissions(Permission.FAQ_MANAGE, Permission.NEWS_QUESTIONS_MANAGE) @ApiBearerAuth()
  async answerContentQuestion(@Param('id') id: string, @Body() body: UpdateContentQuestionDto, @Req() req: any) {
    const current = await this.questions.findById(id);
    if (!current) throw new NotFoundException('پرسش پیدا نشد');
    const neededPermission = current.kind === 'faq' ? Permission.FAQ_MANAGE : Permission.NEWS_QUESTIONS_MANAGE;
    if (req.user.role !== UserRole.SUPER_ADMIN && !(req.user.permissions || []).includes(neededPermission)) throw new ForbiddenException('دسترسی ویرایش این پرسش برای شما فعال نیست');
    const update: any = {};
    if (body?.question !== undefined) update.question = String(body.question).trim();
    if (body?.answer !== undefined) update.answer = String(body.answer).trim();
    if (body?.status && ['pending', 'answered', 'published', 'rejected'].includes(body.status)) update.status = body.status;
    if (body?.order !== undefined) update.order = Math.max(0, Number(body.order) || 0);
    if (current.kind === 'user' && update.answer) update.status = body?.status || 'answered';
    return this.questions.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true }).lean();
  }

  @Delete('admin/content/questions/:id')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @AnyPermissions(Permission.FAQ_MANAGE, Permission.NEWS_QUESTIONS_MANAGE) @ApiBearerAuth()
  async deleteContentQuestion(@Param('id') id: string, @Req() req: any) { const current = await this.questions.findById(id); if (!current) throw new NotFoundException('پرسش پیدا نشد'); const neededPermission = current.kind === 'faq' ? Permission.FAQ_MANAGE : Permission.NEWS_QUESTIONS_MANAGE; if (req.user.role !== UserRole.SUPER_ADMIN && !(req.user.permissions || []).includes(neededPermission)) throw new ForbiddenException('دسترسی حذف این پرسش برای شما فعال نیست'); await this.questions.findByIdAndDelete(id); return { deleted: true }; }

  // Reviews displayed on About and Contact pages
  @Get('site-reviews/:placement')
  async publicSiteReviews(@Param('placement') placement: string, @Query('page') page = '1', @Query('limit') limit = '10') {
    if (!['about', 'contact'].includes(placement)) throw new BadRequestException('محل نمایش معتبر نیست');
    return this.paginate(this.reviews, { placement, status: 'approved' }, page, limit, { createdAt: -1 });
  }

  @Post('site-reviews/:placement')
  async submitSiteReview(@Param('placement') placement: string, @Body() body: any) {
    if (!['about', 'contact'].includes(placement)) throw new BadRequestException('محل نمایش معتبر نیست');
    const name = String(body?.name || '').trim(), comment = String(body?.comment || '').trim();
    if (name.length < 2 || comment.length < 5) throw new BadRequestException('نام و متن نظر معتبر الزامی است');
    return this.reviews.create({ placement, name, comment, rating: Math.max(1, Math.min(5, Number(body?.rating) || 5)), status: 'pending' });
  }

  @Get('admin/site-reviews')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.REVIEW_MANAGE) @ApiBearerAuth()
  async adminSiteReviews(@Query('placement') placement?: string, @Query('status') status?: string, @Query('page') page = '1', @Query('limit') limit = '20') {
    const filter: any = {};
    if (placement && ['about', 'contact'].includes(placement)) filter.placement = placement;
    if (status && ['pending', 'approved', 'rejected'].includes(status)) filter.status = status;
    return this.paginate(this.reviews, filter, page, limit, { createdAt: -1 });
  }

  @Patch('admin/site-reviews/:id')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.REVIEW_MANAGE) @ApiBearerAuth()
  async updateSiteReview(@Param('id') id: string, @Body() body: any) {
    const update: any = {};
    if (body?.adminReply !== undefined) update.adminReply = String(body.adminReply).trim();
    if (body?.status && ['pending', 'approved', 'rejected'].includes(body.status)) update.status = body.status;
    if (body?.rating !== undefined) update.rating = Math.max(1, Math.min(5, Number(body.rating) || 5));
    const result = await this.reviews.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true }).lean();
    if (!result) throw new NotFoundException('نظر کاربر پیدا نشد');
    return result;
  }

  @Delete('admin/site-reviews/:id')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.REVIEW_MANAGE) @ApiBearerAuth()
  async deleteSiteReview(@Param('id') id: string) { await this.reviews.findByIdAndDelete(id); return { deleted: true }; }

  // Content archive and editor
  @Get('content/:type')
  list(@Param('type') type: string, @Query('page') page = '1', @Query('limit') limit = '12', @Query('category') category?: string) {
    if (!['article', 'news', 'page'].includes(type)) return { items: [], page: 1, total: 0, totalPages: 0 };
    return this.service.list(type, +page, +limit, false, category);
  }

  @Get('content/:type/:slug')
  get(@Param('type') type: string, @Param('slug') slug: string, @Query('meta') meta?: string) { return this.service.get(type, decodeURIComponent(slug), false, meta !== '1'); }

  @Get('admin/content')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @AnyPermissions(Permission.CONTENT_READ, Permission.CONTENT_MANAGE, Permission.FAQ_MANAGE, Permission.NEWS_QUESTIONS_MANAGE) @ApiBearerAuth()
  adminList(@Query('type') type = 'article', @Query('page') page = '1', @Query('limit') limit = '20', @Req() req?: any) {
    if (!['article', 'news', 'page'].includes(type)) throw new BadRequestException('نوع محتوا معتبر نیست');
    const permissions: string[] = req?.user?.permissions || [];
    const isSuperAdmin = req?.user?.role === UserRole.SUPER_ADMIN;
    const canReadType = type === 'article'
      ? [Permission.CONTENT_READ, Permission.CONTENT_MANAGE, Permission.FAQ_MANAGE].some((p) => permissions.includes(p))
      : type === 'news'
        ? [Permission.CONTENT_READ, Permission.CONTENT_MANAGE, Permission.NEWS_QUESTIONS_MANAGE].some((p) => permissions.includes(p))
        : [Permission.CONTENT_READ, Permission.CONTENT_MANAGE].some((p) => permissions.includes(p));
    if (!isSuperAdmin && !canReadType) throw new ForbiddenException('دسترسی مشاهده این نوع محتوا برای شما فعال نیست');
    return this.service.list(type, +page, +limit, true);
  }

  @Post('admin/content')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.CONTENT_MANAGE) @ApiBearerAuth()
  save(@Body() dto: UpsertContentDto) { return this.service.upsert(dto); }

  @Patch('admin/content/:id')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.CONTENT_MANAGE) @ApiBearerAuth()
  async update(@Param('id') id: string, @Body() dto: UpsertContentDto) {
    const previous = await this.service.getById(id);
    const updated = await this.service.updateById(id, dto);
    if (previous.slug !== updated.slug || previous.type !== updated.type) {
      await this.questions.updateMany(
        { contentType: previous.type, contentSlug: previous.slug },
        { $set: { contentType: updated.type, contentSlug: updated.slug } },
      );
    }
    return updated;
  }

  @Delete('admin/content/:id')
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(...ADMIN_ROLES) @Permissions(Permission.CONTENT_MANAGE) @ApiBearerAuth()
  async remove(@Param('id') id: string) {
    const item = await this.service.getById(id);
    const result = await this.service.remove(id);
    await this.questions.deleteMany({ contentType: item.type, contentSlug: item.slug });
    return result;
  }

  private async paginate(model: Model<any>, filter: any, page: string | number, limit: string | number, sort: any, select?: string) {
    const p = Math.max(1, Number(page) || 1), l = Math.min(100, Math.max(1, Number(limit) || 10));
    let query = model.find(filter).sort(sort).skip((p - 1) * l).limit(l);
    if (select) query = query.select(select) as any;
    const [items, total] = await Promise.all([query.lean(), model.countDocuments(filter)]);
    return { items, page: p, limit: l, total, totalPages: Math.ceil(total / l) };
  }
}
