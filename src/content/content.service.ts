import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { Content, ContentDocument } from './schemas/content.schema';
import { UpsertContentDto } from './dto/content.dto';
@Injectable()
export class ContentService {
  private readonly retiredPageSlugs = new Set(['وام-خودرو', 'loan-calculator']);
  constructor(@InjectModel(Content.name) private readonly model: Model<ContentDocument>) {}
  async list(type: string, page=1, limit=12, includeDrafts=false, category?: string) {
    const safePage=Math.max(1, Number(page)||1), safeLimit=Math.min(50,Math.max(1,Number(limit)||12));
    const normalizedCategory = category ? decodeURIComponent(String(category)).replace(/[\u200c\u200f]/g, ' ').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim() : '';
    const categoryPattern = normalizedCategory ? normalizedCategory.split(' ').filter(Boolean).map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s-]+') : undefined;
    const filter: FilterQuery<ContentDocument> = { type, ...(type === 'page' ? { slug: { $nin: [...this.retiredPageSlugs] } } : {}), ...(includeDrafts?{}:{status:'published'}), ...(categoryPattern?{category: { $regex: categoryPattern, $options: 'i' }}: {}) };
    const findQuery = this.model.find(filter).sort({publishedAt:-1,createdAt:-1}).skip((safePage-1)*safeLimit).limit(safeLimit);
    if (!includeDrafts) findQuery.select('-body');
    const [items,total]=await Promise.all([findQuery.lean(),this.model.countDocuments(filter)]);
    return {items,page:safePage,limit:safeLimit,total,totalPages:Math.ceil(total/safeLimit)};
  }
  async get(type:string,slug:string,includeDrafts=false,trackView=true) {
    if (type === 'page' && this.retiredPageSlugs.has(slug)) throw new NotFoundException('این صفحه از سامانه حذف شده است');
    const item=await this.model.findOne({type,slug,...(includeDrafts?{}:{status:'published'})}).lean();
    if(!item) throw new NotFoundException('محتوا پیدا نشد');
    if(!includeDrafts && trackView) await this.model.updateOne({_id:item._id},{$inc:{views:1}});
    return item;
  }
  async upsert(dto:UpsertContentDto) {
    const slug = dto.slug.trim().replace(/^\/+|\/+$/g, '');
    if (dto.type === 'page' && this.retiredPageSlugs.has(slug)) throw new BadRequestException('صفحه وام خودرو از سامانه حذف شده و قابل ایجاد مجدد نیست');
    const existing = await this.model.findOne({ type: dto.type, slug }).select('status publishedAt').lean();
    const update: Record<string, any> = { ...dto, slug };
    if (dto.status === 'published' && !existing?.publishedAt) update.publishedAt = new Date();
    if (dto.status === 'draft') update.publishedAt = null;
    return this.model.findOneAndUpdate(
      { type: dto.type, slug },
      { $set: update },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
  }

  async getById(id: string) {
    const item = await this.model.findById(id).lean();
    if (!item) throw new NotFoundException('محتوا پیدا نشد');
    return item;
  }

  async updateById(id: string, dto: UpsertContentDto) {
    const existing = await this.model.findById(id).select('type slug status publishedAt').lean();
    if (!existing) throw new NotFoundException('محتوا پیدا نشد');
    const slug = dto.slug.trim().replace(/^\/+|\/+$/g, '');
    if (dto.type === 'page' && this.retiredPageSlugs.has(slug)) throw new BadRequestException('صفحه وام خودرو از سامانه حذف شده و قابل ایجاد مجدد نیست');
    const duplicate = await this.model.exists({ type: dto.type, slug, _id: { $ne: id } });
    if (duplicate) throw new ConflictException('این آدرس برای محتوای دیگری ثبت شده است');
    const update: Record<string, any> = { ...dto, slug };
    if (dto.status === 'published' && !existing.publishedAt) update.publishedAt = new Date();
    if (dto.status === 'draft') update.publishedAt = null;
    return this.model.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true });
  }

  async remove(id:string) { const result=await this.model.findByIdAndDelete(id); if(!result) throw new NotFoundException('محتوا پیدا نشد'); return {deleted:true}; }
}
