"""
SkynetMKT - TikTok Creative Center Scraper
Monitora top ads e trends no TikTok
"""
import asyncio
from datetime import datetime
from typing import List, Optional
from playwright.async_api import async_playwright

from ..core.models import Ad, AdType, Platform, Brand


class TikTokCreativeScraper:
    """
    Scraper para TikTok Creative Center
    
    URL: https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en
    """
    
    BASE_URL = "https://ads.tiktok.com/business/creativecenter"
    TOP_ADS_URL = f"{BASE_URL}/inspiration/topads/pc/en"
    TRENDS_URL = f"{BASE_URL}/trends/en"
    
    def __init__(self):
        self.browser = None
        self.context = None
        
    async def init_browser(self):
        playwright = await async_playwright().start()
        self.browser = await playwright.chromium.launch(headless=True)
        self.context = await self.browser.new_context(
            viewport={'width': 1920, 'height': 1080},
            user_agent='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        )
        
    async def close(self):
        if self.browser:
            await self.browser.close()
    
    async def get_top_ads(
        self, 
        industry: Optional[str] = None,
        region: str = "US",
        limit: int = 20
    ) -> List[Ad]:
        """
        Obtém top ads do TikTok Creative Center
        
        Args:
            industry: Filtrar por indústria (ex: "Apparel & Accessories")
            region: Região (US, BR, etc)
            limit: Número máximo de ads
        """
        if not self.browser:
            await self.init_browser()
            
        page = await self.context.new_page()
        ads = []
        
        try:
            # Navegar para Top Ads
            url = f"{self.TOP_ADS_URL}?region={region}"
            if industry:
                url += f"&industry={industry}"
                
            await page.goto(url, wait_until='networkidle', timeout=30000)
            await asyncio.sleep(3)
            
            # Scroll para carregar mais
            for _ in range(2):
                await page.evaluate('window.scrollTo(0, document.body.scrollHeight)')
                await asyncio.sleep(1)
            
            # Extrair cards de ads
            ad_cards = await page.query_selector_all('[class*="AdCard"]')
            
            for card in ad_cards[:limit]:
                try:
                    # Extrair brand name
                    brand_el = await card.query_selector('[class*="brand"]')
                    brand_name = await brand_el.inner_text() if brand_el else "Unknown"
                    
                    # Extrair métricas
                    metrics_el = await card.query_selector('[class*="metrics"]')
                    metrics_text = await metrics_el.inner_text() if metrics_el else ""
                    
                    # Extrair video preview URL
                    video_el = await card.query_selector('video')
                    video_url = await video_el.get_attribute('src') if video_el else None
                    
                    ad = Ad(
                        id=f"tiktok_{hash(brand_name + metrics_text) % 10**10}",
                        platform=Platform.TIKTOK,
                        brand_id=brand_name.lower().replace(" ", "_"),
                        headline=brand_name,
                        body_text=metrics_text,
                        media_url=video_url,
                        ad_type=AdType.VIDEO,
                        detected_at=datetime.utcnow(),
                    )
                    ads.append(ad)
                    
                except Exception as e:
                    print(f"Error parsing TikTok ad: {e}")
                    continue
                    
        finally:
            await page.close()
            
        return ads
    
    async def get_trending_hashtags(self, region: str = "US") -> List[dict]:
        """Obtém hashtags trending no TikTok"""
        if not self.browser:
            await self.init_browser()
            
        page = await self.context.new_page()
        hashtags = []
        
        try:
            url = f"{self.TRENDS_URL}?region={region}"
            await page.goto(url, wait_until='networkidle', timeout=30000)
            await asyncio.sleep(2)
            
            # Extrair hashtags
            tag_elements = await page.query_selector_all('[class*="TrendHashtag"]')
            
            for el in tag_elements[:20]:
                try:
                    name_el = await el.query_selector('[class*="name"]')
                    count_el = await el.query_selector('[class*="count"]')
                    
                    name = await name_el.inner_text() if name_el else ""
                    count = await count_el.inner_text() if count_el else "0"
                    
                    if name:
                        hashtags.append({
                            "name": name,
                            "views": count,
                            "region": region
                        })
                except:
                    continue
                    
        finally:
            await page.close()
            
        return hashtags
    
    async def search_brand(self, brand: Brand, limit: int = 20) -> List[Ad]:
        """
        Busca ads de uma marca específica no TikTok
        Nota: TikTok Creative Center não tem busca direta, então
        filtramos dos top ads
        """
        all_ads = await self.get_top_ads(limit=100)
        
        # Filtrar por nome da marca
        brand_ads = [
            ad for ad in all_ads
            if brand.name.lower() in ad.headline.lower()
            or brand.name.lower() in (ad.body_text or "").lower()
        ]
        
        return brand_ads[:limit]


# Exemplo de uso
async def main():
    scraper = TikTokCreativeScraper()
    
    try:
        print("🔍 Buscando top ads do TikTok...")
        ads = await scraper.get_top_ads(region="US", limit=10)
        
        print(f"✅ Encontrados {len(ads)} ads")
        for ad in ads[:5]:
            print(f"  - {ad.headline}")
            
        print("\n📈 Hashtags trending...")
        hashtags = await scraper.get_trending_hashtags()
        
        for tag in hashtags[:10]:
            print(f"  #{tag['name']} - {tag['views']} views")
            
    finally:
        await scraper.close()


if __name__ == "__main__":
    asyncio.run(main())
