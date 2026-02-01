"""
SkynetMKT - Meta Ad Library Scraper
Monitora Facebook/Instagram Ad Library em tempo real
"""
import asyncio
import hashlib
from datetime import datetime, timedelta
from typing import List, Optional
import httpx
from playwright.async_api import async_playwright, Page

from ..core.models import Ad, AdType, Platform, CampaignSpike, Brand


class MetaAdLibraryScraper:
    """
    Scraper para Meta Ad Library
    
    Meta Ad Library é público e pode ser acessado sem API key.
    URL: https://www.facebook.com/ads/library/
    """
    
    BASE_URL = "https://www.facebook.com/ads/library/"
    
    def __init__(self):
        self.browser = None
        self.context = None
        
    async def init_browser(self):
        """Inicializa Playwright browser"""
        playwright = await async_playwright().start()
        self.browser = await playwright.chromium.launch(
            headless=True,
            args=['--disable-blink-features=AutomationControlled']
        )
        self.context = await self.browser.new_context(
            viewport={'width': 1920, 'height': 1080},
            user_agent='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        )
        
    async def close(self):
        if self.browser:
            await self.browser.close()
            
    async def search_brand(self, brand: Brand, limit: int = 50) -> List[Ad]:
        """
        Busca ads de uma marca no Meta Ad Library
        
        Args:
            brand: Marca para buscar
            limit: Número máximo de ads
            
        Returns:
            Lista de ads encontrados
        """
        if not self.browser:
            await self.init_browser()
            
        page = await self.context.new_page()
        ads = []
        
        try:
            # Construir URL de busca
            search_term = brand.name
            url = f"{self.BASE_URL}?active_status=active&ad_type=all&country=ALL&q={search_term}&media_type=all"
            
            await page.goto(url, wait_until='networkidle', timeout=30000)
            await asyncio.sleep(2)  # Wait for dynamic content
            
            # Scroll para carregar mais ads
            for _ in range(3):
                await page.evaluate('window.scrollTo(0, document.body.scrollHeight)')
                await asyncio.sleep(1)
            
            # Extrair ads
            ad_elements = await page.query_selector_all('[data-testid="ad_card"]')
            
            for i, el in enumerate(ad_elements[:limit]):
                try:
                    ad = await self._parse_ad_element(page, el, brand)
                    if ad:
                        ads.append(ad)
                except Exception as e:
                    print(f"Error parsing ad {i}: {e}")
                    continue
                    
        finally:
            await page.close()
            
        return ads
    
    async def _parse_ad_element(self, page: Page, element, brand: Brand) -> Optional[Ad]:
        """Parse um elemento de ad"""
        try:
            # Extrair texto principal
            text_el = await element.query_selector('[data-testid="ad_creative_text"]')
            body_text = await text_el.inner_text() if text_el else ""
            
            # Extrair headline
            headline_el = await element.query_selector('[data-testid="ad_creative_headline"]')
            headline = await headline_el.inner_text() if headline_el else ""
            
            # Extrair CTA
            cta_el = await element.query_selector('[data-testid="ad_creative_cta"]')
            cta = await cta_el.inner_text() if cta_el else ""
            
            # Extrair tipo de mídia
            video_el = await element.query_selector('video')
            carousel_el = await element.query_selector('[data-testid="carousel"]')
            
            ad_type = AdType.VIDEO if video_el else (AdType.CAROUSEL if carousel_el else AdType.IMAGE)
            
            # Gerar ID único baseado no conteúdo
            content_hash = hashlib.md5(f"{headline}{body_text}".encode()).hexdigest()[:12]
            
            return Ad(
                id=f"meta_{content_hash}",
                platform=Platform.META,
                brand_id=brand.id,
                headline=headline,
                body_text=body_text,
                cta=cta,
                ad_type=ad_type,
                detected_at=datetime.utcnow(),
            )
            
        except Exception as e:
            print(f"Parse error: {e}")
            return None
    
    async def detect_campaign_spike(
        self, 
        brand: Brand, 
        time_window_hours: float = 24,
        threshold: int = 10
    ) -> Optional[CampaignSpike]:
        """
        Detecta spike de atividade (possível campanha nova)
        
        Args:
            brand: Marca para monitorar
            time_window_hours: Janela de tempo para análise
            threshold: Número mínimo de ads para considerar spike
            
        Returns:
            CampaignSpike se detectado, None caso contrário
        """
        ads = await self.search_brand(brand, limit=100)
        
        if len(ads) < threshold:
            return None
            
        # Calcular significância baseada no volume
        significance = min(len(ads) / 50, 1.0)  # Max 1.0 com 50+ ads
        
        # Extrair temas dos criativos
        themes = self._extract_themes(ads)
        
        return CampaignSpike(
            id=f"spike_{brand.id}_{datetime.utcnow().strftime('%Y%m%d%H%M')}",
            brand_id=brand.id,
            brand_name=brand.name,
            ads_count=len(ads),
            time_window_hours=time_window_hours,
            platforms=[Platform.META],
            significance=significance,
            creative_themes=themes,
            ads=ads[:20],  # Guardar primeiros 20 ads como amostra
        )
    
    def _extract_themes(self, ads: List[Ad]) -> List[str]:
        """Extrai temas comuns dos ads"""
        # Análise simples de palavras frequentes
        all_text = " ".join([
            f"{ad.headline or ''} {ad.body_text or ''}" 
            for ad in ads
        ]).lower()
        
        themes = []
        
        # Keywords comuns de marketing
        keywords = {
            'gen z': 'Gen Z focus',
            'black friday': 'Black Friday',
            'natal': 'Holiday Campaign',
            'christmas': 'Holiday Campaign',
            'sale': 'Sale/Promotion',
            'desconto': 'Discount',
            'novo': 'New Launch',
            'new': 'New Launch',
            'limited': 'Limited Edition',
            'limitado': 'Limited Edition',
        }
        
        for keyword, theme in keywords.items():
            if keyword in all_text and theme not in themes:
                themes.append(theme)
                
        return themes[:5]  # Max 5 themes


# Exemplo de uso
async def main():
    scraper = MetaAdLibraryScraper()
    
    try:
        brand = Brand(id="nike", name="Nike", industry="Sportswear")
        
        print(f"🔍 Buscando ads de {brand.name}...")
        ads = await scraper.search_brand(brand, limit=20)
        
        print(f"✅ Encontrados {len(ads)} ads")
        for ad in ads[:5]:
            print(f"  - {ad.headline or 'No headline'}: {ad.body_text[:50] if ad.body_text else 'No text'}...")
            
        print("\n🔥 Verificando spike de campanha...")
        spike = await scraper.detect_campaign_spike(brand)
        
        if spike:
            print(f"⚠️ SPIKE DETECTADO!")
            print(f"  - {spike.ads_count} ads em {spike.time_window_hours}h")
            print(f"  - Significância: {spike.significance:.2f}")
            print(f"  - Temas: {', '.join(spike.creative_themes)}")
        else:
            print("✓ Nenhum spike detectado")
            
    finally:
        await scraper.close()


if __name__ == "__main__":
    asyncio.run(main())
