"""
SkynetMKT - Twitter/X Social Listener
Monitora menções de marcas e campanhas em tempo real
"""
import asyncio
from datetime import datetime, timedelta
from typing import List, Optional
import httpx

from ..core.models import SocialMention, Platform, Brand


class TwitterListener:
    """
    Listener para Twitter/X
    
    Usa a API pública de busca (via Nitter ou scraping) para evitar
    custos da API Enterprise.
    """
    
    # Instâncias Nitter públicas (backup se uma cair)
    NITTER_INSTANCES = [
        "https://nitter.net",
        "https://nitter.1d4.us",
        "https://nitter.kavin.rocks",
    ]
    
    def __init__(self, bearer_token: Optional[str] = None):
        """
        Args:
            bearer_token: Token da API do Twitter (opcional)
                         Se não fornecido, usa Nitter
        """
        self.bearer_token = bearer_token
        self.client = httpx.AsyncClient(timeout=30.0)
        self.nitter_index = 0
        
    async def search_mentions(
        self, 
        brand: Brand, 
        hours_back: int = 24,
        limit: int = 100
    ) -> List[SocialMention]:
        """
        Busca menções de uma marca no Twitter
        
        Args:
            brand: Marca para buscar
            hours_back: Quantas horas para trás buscar
            limit: Número máximo de menções
            
        Returns:
            Lista de menções
        """
        if self.bearer_token:
            return await self._search_api(brand, hours_back, limit)
        else:
            return await self._search_nitter(brand, hours_back, limit)
    
    async def _search_api(
        self, 
        brand: Brand, 
        hours_back: int,
        limit: int
    ) -> List[SocialMention]:
        """Busca usando API oficial do Twitter"""
        # Construir query
        query_parts = [brand.name]
        if brand.twitter_handle:
            query_parts.append(f"@{brand.twitter_handle}")
        query = " OR ".join(query_parts)
        
        # Twitter API v2
        url = "https://api.twitter.com/2/tweets/search/recent"
        params = {
            "query": f"{query} -is:retweet lang:pt OR lang:en",
            "max_results": min(limit, 100),
            "tweet.fields": "created_at,public_metrics,author_id",
            "expansions": "author_id",
            "user.fields": "public_metrics"
        }
        
        headers = {"Authorization": f"Bearer {self.bearer_token}"}
        
        response = await self.client.get(url, params=params, headers=headers)
        
        if response.status_code != 200:
            print(f"Twitter API error: {response.status_code}")
            return []
            
        data = response.json()
        mentions = []
        
        # Map de autores
        authors = {u["id"]: u for u in data.get("includes", {}).get("users", [])}
        
        for tweet in data.get("data", []):
            author = authors.get(tweet.get("author_id"), {})
            
            mention = SocialMention(
                id=f"tw_{tweet['id']}",
                platform=Platform.TWITTER,
                brand_id=brand.id,
                text=tweet["text"],
                author_handle=author.get("username", "unknown"),
                author_followers=author.get("public_metrics", {}).get("followers_count", 0),
                engagement=(
                    tweet.get("public_metrics", {}).get("like_count", 0) +
                    tweet.get("public_metrics", {}).get("retweet_count", 0) +
                    tweet.get("public_metrics", {}).get("reply_count", 0)
                ),
                url=f"https://twitter.com/i/status/{tweet['id']}",
                created_at=datetime.fromisoformat(tweet["created_at"].replace("Z", "+00:00")),
            )
            mentions.append(mention)
            
        return mentions
    
    async def _search_nitter(
        self, 
        brand: Brand, 
        hours_back: int,
        limit: int
    ) -> List[SocialMention]:
        """Busca usando Nitter (sem API key)"""
        from bs4 import BeautifulSoup
        
        mentions = []
        nitter_url = self.NITTER_INSTANCES[self.nitter_index]
        
        # Construir query
        query = brand.name.replace(" ", "+")
        url = f"{nitter_url}/search?f=tweets&q={query}"
        
        try:
            response = await self.client.get(url)
            
            if response.status_code != 200:
                # Tentar próxima instância
                self.nitter_index = (self.nitter_index + 1) % len(self.NITTER_INSTANCES)
                return []
                
            soup = BeautifulSoup(response.text, 'lxml')
            
            tweets = soup.select('.timeline-item')[:limit]
            
            for tweet in tweets:
                try:
                    # Extrair dados
                    text_el = tweet.select_one('.tweet-content')
                    author_el = tweet.select_one('.username')
                    stats = tweet.select('.tweet-stat')
                    
                    if not text_el:
                        continue
                        
                    text = text_el.get_text(strip=True)
                    author = author_el.get_text(strip=True).replace("@", "") if author_el else "unknown"
                    
                    # Extrair engagement
                    engagement = 0
                    for stat in stats:
                        try:
                            num = int(stat.get_text(strip=True).replace(",", ""))
                            engagement += num
                        except:
                            pass
                    
                    mention = SocialMention(
                        id=f"tw_nitter_{hash(text) % 10**10}",
                        platform=Platform.TWITTER,
                        brand_id=brand.id,
                        text=text,
                        author_handle=author,
                        author_followers=0,  # Não disponível no Nitter
                        engagement=engagement,
                        created_at=datetime.utcnow(),  # Aproximado
                    )
                    mentions.append(mention)
                    
                except Exception as e:
                    print(f"Error parsing tweet: {e}")
                    continue
                    
        except Exception as e:
            print(f"Nitter error: {e}")
            self.nitter_index = (self.nitter_index + 1) % len(self.NITTER_INSTANCES)
            
        return mentions
    
    async def get_trending_hashtags(self, brand: Brand) -> List[str]:
        """Obtém hashtags trending relacionadas à marca"""
        mentions = await self.search_mentions(brand, hours_back=6, limit=200)
        
        hashtags = {}
        for mention in mentions:
            # Extrair hashtags do texto
            words = mention.text.split()
            for word in words:
                if word.startswith("#"):
                    tag = word.lower()
                    hashtags[tag] = hashtags.get(tag, 0) + 1
                    
        # Ordenar por frequência
        sorted_tags = sorted(hashtags.items(), key=lambda x: x[1], reverse=True)
        return [tag for tag, count in sorted_tags[:10]]
    
    async def detect_viral_mentions(
        self, 
        brand: Brand,
        min_engagement: int = 1000
    ) -> List[SocialMention]:
        """Detecta menções virais"""
        mentions = await self.search_mentions(brand, hours_back=24, limit=200)
        return [m for m in mentions if m.engagement >= min_engagement]
        
    async def close(self):
        await self.client.aclose()


# Exemplo de uso
async def main():
    listener = TwitterListener()
    
    try:
        brand = Brand(id="nike", name="Nike", twitter_handle="Nike")
        
        print(f"🔍 Buscando menções de {brand.name}...")
        mentions = await listener.search_mentions(brand, limit=10)
        
        print(f"✅ Encontradas {len(mentions)} menções")
        for m in mentions[:5]:
            print(f"  @{m.author_handle}: {m.text[:80]}...")
            print(f"    Engagement: {m.engagement}")
            
    finally:
        await listener.close()


if __name__ == "__main__":
    asyncio.run(main())
