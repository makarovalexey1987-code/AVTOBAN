import hashlib
import json
from typing import Any, Callable, Optional
from django.core.cache import cache


class CacheService:
    DEFAULT_TTL = 30 * 60
    ANALYTICS_PREFIX = 'analytics'

    @classmethod
    def _build_key(cls, key_type: str, filters: Optional[dict] = None) -> str:
        if filters:
            filters_str = json.dumps(filters, sort_keys=True, default=str)
            filters_hash = hashlib.md5(filters_str.encode()).hexdigest()[:12]
            return f'{cls.ANALYTICS_PREFIX}:{key_type}:{filters_hash}'
        return f'{cls.ANALYTICS_PREFIX}:{key_type}'

    @classmethod
    def get_cached(
        cls,
        key: str,
        generator_func: Callable[[], Any],
        ttl: int = None,
        filters: Optional[dict] = None
    ) -> Any:
        cache_key = cls._build_key(key, filters)
        result = cache.get(cache_key)

        if result is None:
            result = generator_func()
            cache.set(cache_key, result, ttl or cls.DEFAULT_TTL)

        return result

    @classmethod
    def invalidate(cls, key: str, filters: Optional[dict] = None) -> None:
        cache_key = cls._build_key(key, filters)
        cache.delete(cache_key)

    @classmethod
    def invalidate_analytics(cls) -> None:
        prefix = f'{cls.ANALYTICS_PREFIX}:'
        if hasattr(cache, 'delete_pattern'):
            cache.delete_pattern(f'{prefix}*')
        else:
            cache.clear()

    @classmethod
    def invalidate_by_prefix(cls, prefix: str) -> None:
        full_prefix = f'{cls.ANALYTICS_PREFIX}:{prefix}:'
        if hasattr(cache, 'delete_pattern'):
            cache.delete_pattern(f'{full_prefix}*')
        else:
            cache.clear()

    @classmethod
    def set_value(cls, key: str, value: Any, ttl: int = None, filters: Optional[dict] = None) -> None:
        cache_key = cls._build_key(key, filters)
        cache.set(cache_key, value, ttl or cls.DEFAULT_TTL)

    @classmethod
    def get_value(cls, key: str, filters: Optional[dict] = None) -> Optional[Any]:
        cache_key = cls._build_key(key, filters)
        return cache.get(cache_key)
