import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  CreateMegaMenuDto,
  CreateMenuDto,
  CreateSubMenuDto,
  UpdateMegaMenuDto,
  UpdateMenuDto,
  UpdateSubMenuDto,
} from '@/site-layout/dto/navigation.dto';
import { UpsertFooterDto } from '@/site-layout/dto/upsert-footer.dto';
import { FooterDocument } from '@/site-layout/schemas/footer.schema';

export const DEFAULT_FOOTER_ITEM = {
  siteName: 'مبین خودرو',
  aboutText:
    'تجربه خرید اقساطی خودرو با شرایط شفاف، تحویل یک‌ساعته، بدون ضامن و اقساط تا ۷۲ ماه.',
  address: [
    'شعبه قیطریه||تهران، ابتدای بلوار قیطریه (جنوب به شمال)، نبش خیابان تواضعی، پلاک ۱۵',
    'شعبه پونک||تهران، بزرگراه ستاری شمال، بلوار میرزابابایی، بعد از ایران زمین شمالی، پلاک ۱۶۸/۱',
    'شعبه البرز||استان البرز، عظیمیه، بلوار ۴۵ متری کاج، پلاک ۱۹',
  ].join('\n'),
  phones: [
    'شعبه قیطریه|021-78118',
    'شعبه پونک|021-48280',
    'شعبه البرز|026-33113',
  ],
  workingHours: 'خیابان‌های شهر منتظرتن!',
  columns: [
    {
      columnTitle: 'خودروها',
      links: [
        { title: 'فروش اقساطی دنا', url: '/product/dena' },
        { title: 'فروش اقساطی دنا پلاس', url: '/product/dena-plus' },
        { title: 'فروش اقساطی دنا پلاس توربو', url: '/product/dena-plus-turbo' },
        { title: 'فروش اقساطی تارا', url: '/product/tara' },
        { title: 'فروش اقساطی تانک ۳۰۰', url: '/product/tank-300' },
        { title: 'فروش اقساطی ۲۰۷ اتومات', url: '/product/207-at' },
        { title: 'فروش اقساطی ۲۰۷ دنده', url: '/product/207-mt' },
        { title: 'فروش اقساطی هایما S7', url: '/product/haima-s7' },
        { title: 'فروش اقساطی شاهین', url: '/product/shahin' },
      ],
    },
    {
      columnTitle: 'جدول اقساط برندها',
      links: [
        { title: 'فروش اقساطی ایران خودرو', url: '/brands/ikco' },
        { title: 'فروش اقساطی سایپا', url: '/brands/saipa' },
        { title: 'فروش اقساطی فونیکس تیگو', url: '/brands/fownix-tiggo' },
        { title: 'فروش اقساطی کرمان موتور', url: '/brands/kerman-motor' },
        { title: 'فروش اقساطی گروه بهمن', url: '/brands/bahman-group' },
        { title: 'فروش اقساطی آریزو', url: '/brands/arrizo' },
        { title: 'فروش اقساطی ام وی ام', url: '/brands/mvm' },
        { title: 'فروش اقساطی لاماری', url: '/brands/lamari' },
        { title: 'فروش اقساطی جک', url: '/brands/jac' },
      ],
    },
  ],
  socials: {
    instagram: 'https://instagram.com',
    email: 'mailto:info@mobinkhodro.ir',
    ctaTitle: 'برای خرید اقساطی خودرو آماده اید؟',
    ctaSubtitle:
      'فرم درخواست مشاوره را تکمیل کنید تا کارشناسان در ساعات اداری با شما تماس بگیرند.',
    ctaButtonText: 'درخواست مشاوره',
    ctaButtonUrl: '/consultation',
    badges: 'تحویل یک‌ساعته|بدون ضامن|اقساط ۷۲ ماهه',
    developerText: 'طراحی و توسعه: طراحی وب مبینا',
    developerUrl: 'https://mobinweb.ir',
  },
  copyrightText:
    'مبین خودرو ماندگار | شماره ثبت ۵۳۷۶۷۱ | تمامی حقوق محفوظ است ©',
};

@Injectable()
export class SiteLayoutMenuService {
  constructor(
    @InjectModel('Menu')
    private readonly menuModel: Model<any>,
    @InjectModel('SubMenu')
    private readonly subMenuModel: Model<any>,
    @InjectModel('MegaMenu')
    private readonly megaMenuModel: Model<any>,
    @InjectModel('Footer')
    private readonly footerModel: Model<FooterDocument>,
  ) {}

  private ensureObjectId(id: string, label = 'شناسه') {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`${label} نامعتبر است`);
    }
  }

  // ==================== FOOTER ====================

  async getFooter() {
    const doc = await this.footerModel
      .findOne()
      .sort({ updatedAt: -1 })
      .lean()
      .exec();

    if (!doc) {
      return { ok: true, item: DEFAULT_FOOTER_ITEM };
    }

    return {
      ok: true,
      item: {
        ...DEFAULT_FOOTER_ITEM,
        ...doc,
        phones:
          Array.isArray(doc.phones) && doc.phones.length > 0
            ? doc.phones
            : DEFAULT_FOOTER_ITEM.phones,
        columns:
          this.normalizeFooterColumns((Array.isArray(doc.columns) ? doc.columns : []) as any).length > 0
            ? this.normalizeFooterColumns((Array.isArray(doc.columns) ? doc.columns : []) as any)
            : DEFAULT_FOOTER_ITEM.columns,
        socials: {
          ...DEFAULT_FOOTER_ITEM.socials,
          ...(doc.socials || {}),
        },
      },
    };
  }

async upsertFooter(dto: UpsertFooterDto) {
  const existing = await this.footerModel
    .findOne()
    .sort({ updatedAt: -1 })
    .exec();

  if (!existing) {
    const created = await this.footerModel.create({
      ...DEFAULT_FOOTER_ITEM,
      ...dto,
      columns:
        dto.columns !== undefined
          ? this.normalizeFooterColumns(dto.columns)
          : DEFAULT_FOOTER_ITEM.columns,
      socials: {
        ...DEFAULT_FOOTER_ITEM.socials,
        ...(dto.socials || {}),
      },
    });
    return { ok: true, item: created };
  }

  if (dto.siteName !== undefined) existing.siteName = dto.siteName.trim();
  if (dto.aboutText !== undefined) existing.aboutText = dto.aboutText.trim();
  if (dto.address !== undefined) existing.address = dto.address.trim();
  if (dto.phones !== undefined) existing.phones = dto.phones;
  if (dto.workingHours !== undefined) {
    existing.workingHours = dto.workingHours.trim();
  }
  if (dto.columns !== undefined) {
    existing.columns = this.normalizeFooterColumns(dto.columns);
  }
  if (dto.copyrightText !== undefined) {
    existing.copyrightText = dto.copyrightText.trim();
  }
  if (dto.socials !== undefined) {
    existing.socials = {
      ...(existing.socials || {}),
      ...dto.socials,
    };
  }

  await existing.save();
  return { ok: true, item: existing };
}

  async resetFooter() {
    await this.footerModel.deleteMany({}).exec();
    const created = await this.footerModel.create(DEFAULT_FOOTER_ITEM);
    return { ok: true, item: created };
  }

  // ==================== دریافت درخت کامل (Menu -> SubMenu -> MegaMenu) ====================

  async getMenusTree() {
    const [menus, subMenus, megaMenus] = await Promise.all([
      this.menuModel.find().sort({ order: 1, createdAt: 1 }).lean().exec(),
      this.subMenuModel.find().sort({ order: 1, createdAt: 1 }).lean().exec(),
      this.megaMenuModel
        .find()
        .sort({ order: 1, createdAt: 1 })
        .lean()
        .exec(),
    ]);

    const megaBySubMenuId = new Map<string, any[]>();
    for (const mm of megaMenus) {
      if (mm.isActive === false) continue;
      const subId = String(mm.subMenu || '');
      if (!subId) continue;
      const list = megaBySubMenuId.get(subId) || [];
      list.push(mm);
      megaBySubMenuId.set(subId, list);
    }

    // Support both normalized collections (Menu/SubMenu/MegaMenu) and the
    // legacy/seed format where subMenus and megaMenus are embedded in menus.
    // The old implementation read only the normalized collections, while
    // seed-catalog stored the tree embedded; this made the Products menu empty.
    const subByMenuId = new Map<string, any[]>();
    for (const sm of subMenus) {
      if (sm.isActive === false) continue;
      const menuId = String(sm.menu || '');
      if (!menuId) continue;
      const list = subByMenuId.get(menuId) || [];
      list.push({
        ...sm,
        megaMenus: megaBySubMenuId.get(String(sm._id)) || [],
      });
      subByMenuId.set(menuId, list);
    }

    const items = menus
      .filter((m: any) => m.isActive !== false)
      .map((m: any) => {
        const normalizedSubs = subByMenuId.get(String(m._id)) || [];
        const embeddedSubs = Array.isArray(m.subMenus) ? m.subMenus : [];
        const sourceSubs = normalizedSubs.length > 0 ? normalizedSubs : embeddedSubs;
        const normalized = sourceSubs
          .filter((sm: any) => sm && sm.isActive !== false)
          .map((sm: any, index: number) => {
            const normalizedMegas = megaBySubMenuId.get(String(sm._id)) || [];
            const embeddedMegas = Array.isArray(sm.megaMenus) ? sm.megaMenus : [];
            return {
              ...sm,
              _id: sm._id || `embedded-sub-${m._id}-${index}`,
              megaMenus: normalizedMegas.length > 0 ? normalizedMegas : embeddedMegas,
            };
          });
        return { ...m, subMenus: normalized };
      });

    return { ok: true, items };
  }

  // ==================== MENU (ساخت، ویرایش، حذف) ====================

  async createMenu(dto: CreateMenuDto) {
    const doc = await this.menuModel.create({
      title: dto.title.trim(),
      url: dto.url?.trim() || '',
      icon: dto.icon?.trim() || '',
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
    });
    return { ok: true, item: doc };
  }

  async updateMenu(id: string, dto: UpdateMenuDto) {
    this.ensureObjectId(id, 'شناسه منو');

    const patch: Record<string, any> = {};
    if (dto.title !== undefined) patch.title = dto.title.trim();
    if (dto.url !== undefined) patch.url = dto.url.trim();
    if (dto.icon !== undefined) patch.icon = dto.icon.trim();
    if (dto.order !== undefined) patch.order = dto.order;
    if (dto.isActive !== undefined) patch.isActive = dto.isActive;

    const updated = await this.menuModel
      .findByIdAndUpdate(id, { $set: patch }, { new: true })
      .lean()
      .exec();

    if (!updated) {
      throw new NotFoundException('منو یافت نشد');
    }
    return { ok: true, item: updated };
  }

  async deleteMenu(id: string) {
    this.ensureObjectId(id, 'شناسه منو');

    const deleted = await this.menuModel.findByIdAndDelete(id).lean().exec();
    if (!deleted) {
      throw new NotFoundException('منو یافت نشد');
    }

    const childSubMenus = await this.subMenuModel
      .find({ menu: id }, { _id: 1 })
      .lean()
      .exec();
    const childSubMenuIds = childSubMenus.map((s: any) => s._id);

    if (childSubMenuIds.length > 0) {
      await this.megaMenuModel
        .deleteMany({ subMenu: { $in: childSubMenuIds } })
        .exec();
    }
    await this.subMenuModel.deleteMany({ menu: id }).exec();

    return { ok: true, deletedId: id };
  }

  // ==================== SUB-MENU (ساخت، ویرایش، حذف) ====================

  async listSubMenus(menuId?: string) {
    const filter: Record<string, any> = {};
    if (menuId) {
      this.ensureObjectId(menuId, 'شناسه منو');
      filter.menu = menuId;
    }

    const items = await this.subMenuModel
      .find(filter)
      .sort({ order: 1, createdAt: 1 })
      .lean()
      .exec();

    return { ok: true, items };
  }

  async createSubMenu(dto: CreateSubMenuDto) {
    this.ensureObjectId(dto.menu, 'شناسه منوی والد');

    const parentMenu = await this.menuModel.findById(dto.menu).lean().exec();
    if (!parentMenu) {
      throw new NotFoundException('منوی والد یافت نشد');
    }

    const doc = await this.subMenuModel.create({
      menu: dto.menu,
      title: dto.title.trim(),
      url: dto.url?.trim() || '',
      icon: dto.icon?.trim() || '',
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
    });

    return { ok: true, item: doc };
  }

  async updateSubMenu(id: string, dto: UpdateSubMenuDto) {
    this.ensureObjectId(id, 'شناسه ساب‌منو');

    const patch: Record<string, any> = {};
    if (dto.menu !== undefined) {
      this.ensureObjectId(dto.menu, 'شناسه منوی والد');
      const parentMenu = await this.menuModel.findById(dto.menu).lean().exec();
      if (!parentMenu) {
        throw new NotFoundException('منوی والد یافت نشد');
      }
      patch.menu = dto.menu;
    }
    if (dto.title !== undefined) patch.title = dto.title.trim();
    if (dto.url !== undefined) patch.url = dto.url.trim();
    if (dto.icon !== undefined) patch.icon = dto.icon.trim();
    if (dto.order !== undefined) patch.order = dto.order;
    if (dto.isActive !== undefined) patch.isActive = dto.isActive;

    const updated = await this.subMenuModel
      .findByIdAndUpdate(id, { $set: patch }, { new: true })
      .lean()
      .exec();

    if (!updated) {
      throw new NotFoundException('ساب‌منو یافت نشد');
    }
    return { ok: true, item: updated };
  }

  async deleteSubMenu(id: string) {
    this.ensureObjectId(id, 'شناسه ساب‌منو');

    const deleted = await this.subMenuModel.findByIdAndDelete(id).lean().exec();
    if (!deleted) {
      throw new NotFoundException('ساب‌منو یافت نشد');
    }

    await this.megaMenuModel.deleteMany({ subMenu: id }).exec();

    return { ok: true, deletedId: id };
  }

  // ==================== MEGA-MENU (ساخت، ویرایش، حذف) ====================

  async listMegaMenus(subMenuId?: string) {
    const filter: Record<string, any> = {};
    if (subMenuId) {
      this.ensureObjectId(subMenuId, 'شناسه ساب‌منو');
      filter.subMenu = subMenuId;
    }

    const items = await this.megaMenuModel
      .find(filter)
      .sort({ order: 1, createdAt: 1 })
      .lean()
      .exec();

    return { ok: true, items };
  }

  async createMegaMenu(dto: CreateMegaMenuDto) {
    this.ensureObjectId(dto.subMenu, 'شناسه ساب‌منوی والد');

    const parentSubMenu = await this.subMenuModel
      .findById(dto.subMenu)
      .lean()
      .exec();
    if (!parentSubMenu) {
      throw new NotFoundException('ساب‌منوی والد یافت نشد');
    }

    const doc = await this.megaMenuModel.create({
      subMenu: dto.subMenu,
      title: dto.title.trim(),
      url: dto.url?.trim() || '',
      image: dto.image?.trim() || '',
      badge: dto.badge?.trim() || '',
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
    });

    return { ok: true, item: doc };
  }

  async updateMegaMenu(id: string, dto: UpdateMegaMenuDto) {
    this.ensureObjectId(id, 'شناسه مگامنو');

    const patch: Record<string, any> = {};
    if (dto.subMenu !== undefined) {
      this.ensureObjectId(dto.subMenu, 'شناسه ساب‌منوی والد');
      const parentSubMenu = await this.subMenuModel
        .findById(dto.subMenu)
        .lean()
        .exec();
      if (!parentSubMenu) {
        throw new NotFoundException('ساب‌منوی والد یافت نشد');
      }
      patch.subMenu = dto.subMenu;
    }
    if (dto.title !== undefined) patch.title = dto.title.trim();
    if (dto.url !== undefined) patch.url = dto.url.trim();
    if (dto.image !== undefined) patch.image = dto.image.trim();
    if (dto.badge !== undefined) patch.badge = dto.badge.trim();
    if (dto.order !== undefined) patch.order = dto.order;
    if (dto.isActive !== undefined) patch.isActive = dto.isActive;

    const updated = await this.megaMenuModel
      .findByIdAndUpdate(id, { $set: patch }, { new: true })
      .lean()
      .exec();

    if (!updated) {
      throw new NotFoundException('مگامنو یافت نشد');
    }
    return { ok: true, item: updated };
  }

  async deleteMegaMenu(id: string) {
    this.ensureObjectId(id, 'شناسه مگامنو');

    const deleted = await this.megaMenuModel
      .findByIdAndDelete(id)
      .lean()
      .exec();
    if (!deleted) {
      throw new NotFoundException('مگامنو یافت نشد');
    }

    return { ok: true, deletedId: id };
  }
  private normalizeFooterColumns(
  columns?: UpsertFooterDto['columns'],
): Array<{ columnTitle: string; links: Array<{ title: string; url: string }> }> {
  if (!Array.isArray(columns)) return [];

  return columns
    .map((col) => ({
      columnTitle: String(col?.columnTitle || '').trim(),
      links: Array.isArray(col?.links)
        ? col.links
            .filter((lnk) => lnk?.url !== '/content/loan-calculator' && String(lnk?.title || '').trim() !== 'محاسبه‌گر اقساط وام خودرو')
            .map((lnk) => ({
              title: String(lnk?.title || '').trim(),
              url: String(lnk?.url || '').trim(),
            }))
        : [],
    }))
    .filter((column) => column.links.length > 0);
}
}