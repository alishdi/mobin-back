import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Content, ContentSchema } from './schemas/content.schema';
import { HomeBanner, HomeBannerSchema, HomeFeature, HomeFeatureSchema, HomeMedia, HomeMediaSchema, HomeTestimonial, HomeTestimonialSchema } from './schemas/homepage.schema';
import { HomeBenefit, HomeBenefitSchema } from './schemas/home-benefit.schema';
import { ContentQuestion, ContentQuestionSchema } from './schemas/content-question.schema';
import { SiteReview, SiteReviewSchema } from './schemas/site-review.schema';
import { SeoSettings, SeoSettingsSchema } from './schemas/seo-settings.schema';
import { ContentController } from './content.controller';
import { ContentService } from './content.service';
import { UploadController } from './upload.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Content.name, schema: ContentSchema },
      { name: HomeTestimonial.name, schema: HomeTestimonialSchema },
      { name: HomeMedia.name, schema: HomeMediaSchema },
      { name: HomeFeature.name, schema: HomeFeatureSchema },
      { name: HomeBanner.name, schema: HomeBannerSchema },
      { name: HomeBenefit.name, schema: HomeBenefitSchema },
      { name: ContentQuestion.name, schema: ContentQuestionSchema },
      { name: SiteReview.name, schema: SiteReviewSchema },
      { name: SeoSettings.name, schema: SeoSettingsSchema },
    ]),
  ],
  controllers: [ContentController, UploadController],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
