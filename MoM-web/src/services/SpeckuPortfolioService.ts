import { LocalCache } from '../utils/LocalCache';

export type PortfolioSlideItem = {
  key: string;
  title: string;
  category: string;
  imageBinary: string;
  updatedAt?: number;
};

export type PortfolioSlideMap = Record<string, PortfolioSlideItem>;

export class SpeckuPortfolioService {
  private static readonly cacheKey = 'lvx_cache_specku_portfolio_v3';
  private static readonly restUrl =
    'https://multiverseofmadness21-fefd9-default-rtdb.firebaseio.com/artista_medio/specku_portfolio.json';

  public static GetCached(): PortfolioSlideMap {
    return LocalCache.Get<PortfolioSlideMap>(SpeckuPortfolioService.cacheKey) ?? {};
  }

  public static async FetchAll(): Promise<PortfolioSlideMap> {
    const cached = SpeckuPortfolioService.GetCached();
    try {
      const response = await fetch(SpeckuPortfolioService.restUrl);
      if (!response.ok) return cached;
      const data = await response.json();
      if (data && typeof data === 'object') {
        const map = data as PortfolioSlideMap;
        LocalCache.Set(SpeckuPortfolioService.cacheKey, map);
        return map;
      }
      return cached;
    } catch {
      return cached;
    }
  }
}
