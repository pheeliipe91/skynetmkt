# SkynetMKT - Fontes de Dados

## 🔍 Como Coletar Dados de Grandes Marcas

---

## 1. Meta Ad Library

**URL:** https://www.facebook.com/ads/library/

### O que tem
- Todos os ads ativos no Facebook e Instagram
- Histórico de ads (últimos 7 anos para ads políticos)
- Informações de quem pagou
- Data de início
- Plataformas onde roda
- Estimativa de alcance (para alguns países)

### Como acessar

#### Via Interface Web (Scraping)
```python
from playwright import async_playwright

async def scrape_meta_ad_library(brand_name: str, country: str = "BR"):
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        url = f"https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country={country}&q={brand_name}"
        await page.goto(url)
        
        # Scroll para carregar mais
        for _ in range(10):
            await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
            await page.wait_for_timeout(2000)
        
        # Extrair ads
        ads = await page.query_selector_all('[data-testid="ad_library_card"]')
        
        results = []
        for ad in ads:
            data = {
                "text": await ad.inner_text(),
                "screenshot": await ad.screenshot()
            }
            results.append(data)
        
        await browser.close()
        return results
```

#### Via API Oficial (Meta Marketing API)
```python
import requests

def search_ad_library(access_token: str, search_term: str, country: str = "BR"):
    """
    Requer: Facebook App com acesso ao Ad Library API
    Docs: https://developers.facebook.com/docs/marketing-api/reference/ads_archive/
    """
    url = "https://graph.facebook.com/v18.0/ads_archive"
    params = {
        "access_token": access_token,
        "search_terms": search_term,
        "ad_reached_countries": [country],
        "ad_active_status": "ACTIVE",
        "fields": "id,ad_creative_bodies,ad_creative_link_titles,ad_snapshot_url,page_name,publisher_platforms,estimated_audience_size"
    }
    
    response = requests.get(url, params=params)
    return response.json()
```

### Limitações
- Rate limits na API
- Alguns dados não disponíveis (spend exato)
- Scraping pode ser bloqueado

---

## 2. TikTok Creative Center

**URL:** https://ads.tiktok.com/business/creativecenter/

### O que tem
- Top Ads por região e categoria
- Trends de hashtags
- Músicas populares
- Insights de performance
- Exemplos de criativos que funcionam

### Como acessar

```python
async def scrape_tiktok_creative_center(category: str = "all", region: str = "BR"):
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        url = f"https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en?region={region}&industry={category}"
        await page.goto(url)
        
        # Esperar carregar
        await page.wait_for_selector('[class*="TopAdsCard"]')
        
        # Extrair top ads
        cards = await page.query_selector_all('[class*="TopAdsCard"]')
        
        results = []
        for card in cards:
            # Extrair métricas, preview, etc
            pass
        
        return results
```

### Dados disponíveis
- CTR estimado
- Engagement rate
- Duração do vídeo
- Hooks usados
- CTAs

---

## 3. Google Ads Transparency Center

**URL:** https://adstransparency.google.com/

### O que tem
- Ads ativos no Google, YouTube, Display
- Histórico de anunciantes
- Verificação de identidade

### Como acessar

```python
async def scrape_google_ads_transparency(advertiser_name: str):
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        url = f"https://adstransparency.google.com/?region=BR&domain={advertiser_name}"
        await page.goto(url)
        
        # Extrair dados
        pass
```

---

## 4. Social Media Direto

### Instagram (via web scraping)
```python
async def get_brand_posts(username: str, count: int = 12):
    """Pega últimos posts de uma marca"""
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        
        await page.goto(f"https://www.instagram.com/{username}/")
        
        # Extrair posts
        posts = await page.query_selector_all('article img')
        
        results = []
        for post in posts[:count]:
            src = await post.get_attribute('src')
            alt = await post.get_attribute('alt')
            results.append({"image": src, "caption": alt})
        
        return results
```

### Twitter/X
```python
import tweepy

def get_brand_tweets(api_key: str, username: str, count: int = 100):
    """Pega tweets recentes de uma marca"""
    client = tweepy.Client(bearer_token=api_key)
    
    user = client.get_user(username=username)
    tweets = client.get_users_tweets(
        user.data.id,
        max_results=count,
        tweet_fields=["created_at", "public_metrics", "entities"]
    )
    
    return tweets.data
```

### LinkedIn (Company Pages)
```python
# LinkedIn é mais restrito, usar API oficial
# https://docs.microsoft.com/en-us/linkedin/marketing/

def get_company_updates(access_token: str, company_id: str):
    url = f"https://api.linkedin.com/v2/shares?q=owners&owners=urn:li:organization:{company_id}"
    headers = {"Authorization": f"Bearer {access_token}"}
    response = requests.get(url, headers=headers)
    return response.json()
```

---

## 5. Website Monitoring

### Detectar mudanças em sites
```python
import hashlib
import difflib

class WebsiteMonitor:
    def __init__(self, db):
        self.db = db
    
    async def check_website(self, url: str):
        """Verifica se site mudou desde última checagem"""
        async with aiohttp.ClientSession() as session:
            async with session.get(url) as response:
                content = await response.text()
        
        # Hash do conteúdo
        current_hash = hashlib.md5(content.encode()).hexdigest()
        
        # Comparar com último hash salvo
        last_check = await self.db.get_last_check(url)
        
        if last_check and last_check["hash"] != current_hash:
            # Site mudou!
            diff = difflib.unified_diff(
                last_check["content"].splitlines(),
                content.splitlines()
            )
            return {
                "changed": True,
                "diff": list(diff),
                "old_hash": last_check["hash"],
                "new_hash": current_hash
            }
        
        # Salvar estado atual
        await self.db.save_check(url, current_hash, content)
        return {"changed": False}
```

### Monitorar ofertas e preços
```python
async def extract_prices(url: str):
    """Extrai preços de uma página de produto"""
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto(url)
        
        # Buscar elementos de preço comuns
        selectors = [
            '[class*="price"]',
            '[data-price]',
            '[itemprop="price"]'
        ]
        
        prices = []
        for selector in selectors:
            elements = await page.query_selector_all(selector)
            for el in elements:
                text = await el.inner_text()
                prices.append(text)
        
        return prices
```

---

## 6. APIs de Terceiros

### SimilarWeb API
```python
def get_website_traffic(api_key: str, domain: str):
    """Dados de tráfego de um site"""
    url = f"https://api.similarweb.com/v1/website/{domain}/total-traffic-and-engagement/visits"
    headers = {"api-key": api_key}
    params = {
        "country": "world",
        "granularity": "monthly",
        "main_domain_only": "false"
    }
    response = requests.get(url, headers=headers, params=params)
    return response.json()
```

### SEMrush API
```python
def get_domain_ads(api_key: str, domain: str):
    """Ads de search de um domínio"""
    url = "https://api.semrush.com/"
    params = {
        "type": "domain_adwords",
        "key": api_key,
        "domain": domain,
        "database": "br"
    }
    response = requests.get(url, params=params)
    return response.text  # CSV format
```

---

## 7. Estrutura do ScoutAI

```python
class ScoutAI:
    def __init__(self, region: str, brands: list, api_base: str):
        self.region = region
        self.brands = brands
        self.api_base = api_base
        self.sources = {
            "meta_ads": MetaAdLibraryScraper(),
            "tiktok": TikTokCreativeCenterScraper(),
            "instagram": InstagramScraper(),
            "websites": WebsiteMonitor()
        }
    
    async def scan_brand(self, brand: dict):
        """Escaneia todas as fontes para uma marca"""
        sightings = []
        
        # Meta Ads
        ads = await self.sources["meta_ads"].search(
            brand["name"], 
            country=self.region
        )
        if ads:
            sightings.append({
                "type": "meta_ads",
                "data": ads,
                "count": len(ads)
            })
        
        # Instagram
        if brand.get("instagram"):
            posts = await self.sources["instagram"].get_posts(
                brand["instagram"]
            )
            # Comparar com posts anteriores
            new_posts = self.detect_new_posts(brand["id"], posts)
            if new_posts:
                sightings.append({
                    "type": "new_instagram_posts",
                    "data": new_posts
                })
        
        # Website
        if brand.get("website"):
            changes = await self.sources["websites"].check_website(
                brand["website"]
            )
            if changes["changed"]:
                sightings.append({
                    "type": "website_change",
                    "data": changes
                })
        
        return sightings
    
    async def run_cycle(self):
        """Ciclo de monitoramento"""
        for brand in self.brands:
            sightings = await self.scan_brand(brand)
            
            for sight in sightings:
                # Reportar para o hub
                await self.report_sighting(brand, sight)
    
    async def report_sighting(self, brand: dict, sighting: dict):
        """Envia sighting para o hub central"""
        await httpx.post(
            f"{self.api_base}/sightings",
            json={
                "brand_id": brand["id"],
                "region": self.region,
                "type": sighting["type"],
                "data": sighting["data"],
                "detected_by": f"ScoutAI_{self.region}"
            }
        )
```

---

## 8. Rate Limits e Boas Práticas

### Evitar bloqueios
```python
import random
import asyncio

class RateLimiter:
    def __init__(self, requests_per_minute: int = 30):
        self.rpm = requests_per_minute
        self.interval = 60 / requests_per_minute
    
    async def wait(self):
        """Espera com jitter para não parecer bot"""
        jitter = random.uniform(0.5, 1.5)
        await asyncio.sleep(self.interval * jitter)

# Usar proxies rotativos
PROXIES = [
    "http://proxy1:8080",
    "http://proxy2:8080",
    "http://proxy3:8080"
]

async def fetch_with_proxy(url: str):
    proxy = random.choice(PROXIES)
    async with aiohttp.ClientSession() as session:
        async with session.get(url, proxy=proxy) as response:
            return await response.text()
```

### User Agents rotativos
```python
USER_AGENTS = [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)...",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64)...",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)..."
]

def get_random_ua():
    return random.choice(USER_AGENTS)
```

---

## 9. Frequência de Coleta Recomendada

| Fonte | Frequência | Motivo |
|-------|------------|--------|
| Meta Ad Library | 1-2h | Ads mudam frequentemente |
| TikTok Creative Center | 2-4h | Trends mudam rápido |
| Instagram Posts | 4-6h | Posts menos frequentes |
| Twitter | 1h | Alto volume |
| Websites | 1x dia | Mudanças são menos frequentes |
| Preços/Ofertas | 4h | Promoções podem ser rápidas |

---

## 10. Armazenamento

### Screenshots e Media
```python
import boto3

s3 = boto3.client('s3')

async def store_screenshot(image_data: bytes, brand: str, source: str):
    key = f"screenshots/{brand}/{source}/{datetime.now().isoformat()}.png"
    s3.put_object(
        Bucket="skynetmkt-media",
        Key=key,
        Body=image_data,
        ContentType="image/png"
    )
    return f"https://skynetmkt-media.s3.amazonaws.com/{key}"
```

### Dados estruturados
```python
# PostgreSQL para dados relacionais
# Exemplo: brands, sightings, discussions

# Redis para cache e rate limiting
# Exemplo: últimos hashes de sites, contadores de requests

# S3 para media
# Exemplo: screenshots, vídeos baixados
```

---

*Fontes de dados e métodos de coleta para SkynetMKT*
