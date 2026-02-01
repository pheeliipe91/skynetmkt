"""
SkynetMKT - Main Collector
Coordena todos os scrapers e detecta campanhas em tempo real
"""
import asyncio
import os
from datetime import datetime
from typing import List, Optional
from dotenv import load_dotenv
import structlog

from core.models import Brand, CampaignSpike, Platform
from sources.meta_ads import MetaAdLibraryScraper
from sources.twitter import TwitterListener
from sources.tiktok import TikTokCreativeScraper

# Config
load_dotenv()
log = structlog.get_logger()

# Brands to track
TRACKED_BRANDS = [
    Brand(id="nike", name="Nike", industry="Sportswear", twitter_handle="Nike"),
    Brand(id="adidas", name="Adidas", industry="Sportswear", twitter_handle="adidas"),
    Brand(id="coca-cola", name="Coca-Cola", industry="Beverages", twitter_handle="CocaCola"),
    Brand(id="pepsi", name="Pepsi", industry="Beverages", twitter_handle="pepsi"),
    Brand(id="apple", name="Apple", industry="Tech", twitter_handle="Apple"),
    Brand(id="samsung", name="Samsung", industry="Tech", twitter_handle="Samsung"),
    Brand(id="nubank", name="Nubank", industry="Fintech", twitter_handle="nuaborrar"),
    Brand(id="itau", name="Itaú", industry="Banking", twitter_handle="itau"),
]


class CampaignDetector:
    """
    Detector principal de campanhas
    
    Coordena múltiplos scrapers e detecta atividades suspeitas
    """
    
    def __init__(self):
        self.meta_scraper = MetaAdLibraryScraper()
        self.twitter_listener = TwitterListener(
            bearer_token=os.getenv("TWITTER_BEARER_TOKEN")
        )
        self.tiktok_scraper = TikTokCreativeScraper()
        
        self.detected_spikes: List[CampaignSpike] = []
        
    async def init(self):
        """Inicializa todos os scrapers"""
        await self.meta_scraper.init_browser()
        await self.tiktok_scraper.init_browser()
        log.info("collectors_initialized")
        
    async def close(self):
        """Fecha conexões"""
        await self.meta_scraper.close()
        await self.twitter_listener.close()
        await self.tiktok_scraper.close()
        log.info("collectors_closed")
    
    async def scan_brand(self, brand: Brand) -> Optional[CampaignSpike]:
        """
        Escaneia uma marca em todas as plataformas
        
        Returns:
            CampaignSpike se detectado, None caso contrário
        """
        log.info("scanning_brand", brand=brand.name)
        
        # Coletar dados de todas as fontes em paralelo
        meta_task = self.meta_scraper.detect_campaign_spike(brand)
        twitter_task = self.twitter_listener.search_mentions(brand, hours_back=6)
        
        results = await asyncio.gather(
            meta_task,
            twitter_task,
            return_exceptions=True
        )
        
        meta_spike = results[0] if not isinstance(results[0], Exception) else None
        twitter_mentions = results[1] if not isinstance(results[1], Exception) else []
        
        # Combinar sinais
        total_signals = 0
        platforms = []
        
        if meta_spike:
            total_signals += meta_spike.ads_count
            platforms.append(Platform.META)
            
        if len(twitter_mentions) > 50:
            total_signals += len(twitter_mentions)
            platforms.append(Platform.TWITTER)
            
        # Determinar se há spike
        if total_signals >= 20:
            spike = CampaignSpike(
                id=f"spike_{brand.id}_{datetime.utcnow().strftime('%Y%m%d%H%M')}",
                brand_id=brand.id,
                brand_name=brand.name,
                ads_count=meta_spike.ads_count if meta_spike else 0,
                time_window_hours=6,
                platforms=platforms,
                significance=min(total_signals / 100, 1.0),
                creative_themes=meta_spike.creative_themes if meta_spike else [],
                detected_at=datetime.utcnow(),
            )
            
            log.info(
                "spike_detected",
                brand=brand.name,
                signals=total_signals,
                significance=spike.significance
            )
            
            return spike
            
        return None
    
    async def scan_all_brands(self) -> List[CampaignSpike]:
        """Escaneia todas as marcas rastreadas"""
        spikes = []
        
        for brand in TRACKED_BRANDS:
            try:
                spike = await self.scan_brand(brand)
                if spike:
                    spikes.append(spike)
                    self.detected_spikes.append(spike)
            except Exception as e:
                log.error("scan_error", brand=brand.name, error=str(e))
                
            # Rate limiting entre marcas
            await asyncio.sleep(2)
            
        return spikes
    
    async def run_continuous(self, interval_minutes: int = 15):
        """
        Roda monitoramento contínuo
        
        Args:
            interval_minutes: Intervalo entre scans
        """
        log.info("starting_continuous_monitoring", interval=interval_minutes)
        
        while True:
            try:
                start = datetime.utcnow()
                
                spikes = await self.scan_all_brands()
                
                if spikes:
                    log.info(
                        "scan_complete",
                        spikes_found=len(spikes),
                        brands=[s.brand_name for s in spikes]
                    )
                    
                    # Aqui você pode:
                    # 1. Salvar no banco de dados
                    # 2. Enviar webhook para o frontend
                    # 3. Triggar o orquestrador de AI
                    
                    for spike in spikes:
                        await self.trigger_discussion(spike)
                else:
                    log.info("scan_complete", spikes_found=0)
                    
                # Esperar próximo ciclo
                elapsed = (datetime.utcnow() - start).total_seconds()
                wait_time = max(interval_minutes * 60 - elapsed, 0)
                
                log.info("waiting_next_scan", wait_seconds=wait_time)
                await asyncio.sleep(wait_time)
                
            except Exception as e:
                log.error("continuous_error", error=str(e))
                await asyncio.sleep(60)  # Esperar 1 min em caso de erro
    
    async def trigger_discussion(self, spike: CampaignSpike):
        """
        Trigga uma discussão de AI para um spike detectado
        
        Envia para o frontend via webhook ou WebSocket
        """
        log.info(
            "triggering_discussion",
            brand=spike.brand_name,
            significance=spike.significance
        )
        
        # TODO: Enviar para o orquestrador
        # webhook_url = os.getenv("ORCHESTRATOR_WEBHOOK")
        # if webhook_url:
        #     await httpx.post(webhook_url, json=spike.model_dump())
        
        # Por enquanto, só loga
        print(f"""
🚨 SPIKE DETECTADO: {spike.brand_name}
   Plataformas: {', '.join([p.value for p in spike.platforms])}
   Ads: {spike.ads_count}
   Significância: {spike.significance:.2f}
   Temas: {', '.join(spike.creative_themes)}
""")


async def main():
    """Entrypoint principal"""
    detector = CampaignDetector()
    
    try:
        await detector.init()
        
        # Opção 1: Scan único
        # spikes = await detector.scan_all_brands()
        
        # Opção 2: Monitoramento contínuo
        await detector.run_continuous(interval_minutes=15)
        
    finally:
        await detector.close()


if __name__ == "__main__":
    asyncio.run(main())
