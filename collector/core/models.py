"""
SkynetMKT Collector - Data Models
"""
from datetime import datetime
from enum import Enum
from typing import Optional, List
from pydantic import BaseModel, Field


class Platform(str, Enum):
    META = "meta"
    TIKTOK = "tiktok"
    TWITTER = "twitter"
    LINKEDIN = "linkedin"
    GOOGLE = "google"
    NEWS = "news"


class AdType(str, Enum):
    IMAGE = "image"
    VIDEO = "video"
    CAROUSEL = "carousel"
    TEXT = "text"


class Brand(BaseModel):
    id: str
    name: str
    aliases: List[str] = []  # Variações do nome
    industry: Optional[str] = None
    meta_page_id: Optional[str] = None
    twitter_handle: Optional[str] = None
    linkedin_id: Optional[str] = None


class Ad(BaseModel):
    """Um anúncio detectado"""
    id: str
    platform: Platform
    brand_id: str
    
    # Content
    headline: Optional[str] = None
    body_text: Optional[str] = None
    cta: Optional[str] = None
    media_url: Optional[str] = None
    ad_type: AdType = AdType.IMAGE
    
    # Targeting
    target_regions: List[str] = []
    target_demographics: Optional[str] = None
    
    # Metadata
    created_at: datetime = Field(default_factory=datetime.utcnow)
    detected_at: datetime = Field(default_factory=datetime.utcnow)
    spend_estimate: Optional[str] = None  # "low", "medium", "high"
    
    # Raw data
    raw_data: dict = {}


class CampaignSpike(BaseModel):
    """Spike detectado - muitos ads novos = campanha"""
    id: str
    brand_id: str
    brand_name: str
    
    # Detection
    ads_count: int
    time_window_hours: float
    platforms: List[Platform]
    
    # Analysis
    significance: float  # 0-1
    likely_campaign_name: Optional[str] = None
    creative_themes: List[str] = []
    target_audience: Optional[str] = None
    
    # Metadata
    detected_at: datetime = Field(default_factory=datetime.utcnow)
    ads: List[Ad] = []


class NewsItem(BaseModel):
    """Notícia sobre marca"""
    id: str
    brand_id: str
    
    title: str
    summary: str
    url: str
    source: str
    published_at: datetime
    detected_at: datetime = Field(default_factory=datetime.utcnow)
    
    sentiment: Optional[str] = None  # positive, negative, neutral
    relevance_score: float = 0.5


class SocialMention(BaseModel):
    """Menção em rede social"""
    id: str
    platform: Platform
    brand_id: str
    
    text: str
    author_handle: str
    author_followers: int = 0
    engagement: int = 0  # likes + retweets + comments
    
    url: Optional[str] = None
    created_at: datetime
    detected_at: datetime = Field(default_factory=datetime.utcnow)
