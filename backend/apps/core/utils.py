import hashlib
import secrets
import string
from typing import Any
from django.utils import timezone


def generate_random_string(length: int = 32) -> str:
    alphabet = string.ascii_letters + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))


def generate_token(length: int = 64) -> str:
    return secrets.token_urlsafe(length)


def hash_string(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def get_client_ip(request) -> str:
    x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if x_forwarded_for:
        ip = x_forwarded_for.split(",")[0].strip()
    else:
        ip = request.META.get("REMOTE_ADDR", "")
    return ip


def now():
    return timezone.now()


def format_datetime(dt, fmt: str = "%Y-%m-%d %H:%M:%S") -> str:
    if dt is None:
        return ""
    return dt.strftime(fmt)


def safe_get(dictionary: dict, *keys, default: Any = None) -> Any:
    for key in keys:
        try:
            dictionary = dictionary[key]
        except (KeyError, TypeError, IndexError):
            return default
    return dictionary


def validate_road_address(value: dict, required: bool = True) -> dict:
    """
    Валидация структуры дорожной привязки.
    Ожидаемые поля: road_name (обязательно), km (обязательно), picket, direction.
    """
    if not isinstance(value, dict):
        raise ValueError('road_address должен быть объектом')
    if not value:
        if required:
            raise ValueError('Дорожная привязка обязательна: укажите road_name и km')
        return {}
    road_name = value.get('road_name') or ''
    if not str(road_name).strip():
        raise ValueError('road_name обязателен в дорожной привязке')
    km = value.get('km')
    if km is None:
        raise ValueError('km обязателен в дорожной привязке')
    try:
        km_float = float(km)
        if km_float < 0:
            raise ValueError('km не может быть отрицательным')
    except (TypeError, ValueError):
        raise ValueError('km должен быть числом')
    result = {'road_name': str(road_name).strip(), 'km': km_float}
    if value.get('picket') is not None:
        try:
            result['picket'] = int(value['picket'])
            if result['picket'] < 0:
                raise ValueError('picket не может быть отрицательным')
        except (TypeError, ValueError):
            raise ValueError('picket должен быть целым неотрицательным числом')
    if value.get('direction'):
        result['direction'] = str(value['direction']).strip()
    return result
