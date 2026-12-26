import { PaginateOptions } from 'mongoose';

export function buildPaginateOptions(
  page = 1,
  limit = 15,
  sort: Record<string, 1 | -1> = { createdAt: -1 },
  populate?: any,
): PaginateOptions {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 15));

  return {
    page: safePage,
    limit: safeLimit,
    sort,
    populate,
    lean: true,
  };
}
