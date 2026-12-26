export type ProductOrigin = 'domestic' | 'imported';

export interface InstallmentFinderQuery {
  maxMonthlyInstallment?: number;
  months?: number;
  productType?: ProductOrigin;
  brandSlug?: string;
  page?: number;
  limit?: number;
}

export interface InstallmentTierItem {
  months: number;
  monthlyInstallment: number;
  secondDownPaymentAfter2Months?: number;
  secondDownPaymentAfter7Months?: number;
}

export interface InstallmentFinderCarItem {
  id: string;
  title: string;
  brandName: string;
  brandSlug: string;
  productType: ProductOrigin;
  slug: string;
  cashPrice: number;
  firstDownPayment: number;
  secondDownPaymentAfter2Months: number;
  secondDownPaymentAfter7Months: number;
  guarantorStatus: string;
  deliveryStatus: string;
  matchedMonths: number;
  matchedMonthlyInstallment: number;
  tiers: InstallmentTierItem[];
}

export interface InstallmentFinderResponse {
  ok: true;
  items: InstallmentFinderCarItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  appliedFilters: {
    maxMonthlyInstallment: number | null;
    months: number | null;
    productType: ProductOrigin | null;
    brandSlug: string | null;
  };
}