from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional
from io import BytesIO


class BaseReportGenerator(ABC):
    def __init__(self, title: str, config: Optional[Dict] = None):
        self.title = title
        self.config = config or {}
        self.columns = self.config.get('columns', [])
        self.sorting = self.config.get('sorting', [])
        self.grouping = self.config.get('grouping', None)

    @abstractmethod
    def generate(self, data: List[Dict[str, Any]]) -> BytesIO:
        pass

    @abstractmethod
    def get_content_type(self) -> str:
        pass

    @abstractmethod
    def get_file_extension(self) -> str:
        pass

    def prepare_data(self, data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        if self.sorting:
            for sort_field in reversed(self.sorting):
                reverse = sort_field.startswith('-')
                field_name = sort_field.lstrip('-')
                data = sorted(
                    data,
                    key=lambda x: x.get(field_name, ''),
                    reverse=reverse
                )
        return data

    def get_column_headers(self) -> List[str]:
        return [col.get('label', col.get('field', '')) for col in self.columns]

    def get_column_fields(self) -> List[str]:
        return [col.get('field', '') for col in self.columns]

    def get_row_values(self, row: Dict[str, Any]) -> List[Any]:
        fields = self.get_column_fields()
        return [row.get(field, '') for field in fields]

    def format_value(self, value: Any, column_config: Dict) -> Any:
        if value is None:
            return ''

        value_type = column_config.get('type', 'text')

        if value_type == 'date' and hasattr(value, 'strftime'):
            return value.strftime('%d.%m.%Y')
        elif value_type == 'datetime' and hasattr(value, 'strftime'):
            return value.strftime('%d.%m.%Y %H:%M')
        elif value_type == 'number':
            return str(value)
        elif value_type == 'boolean':
            return 'Да' if value else 'Нет'

        return str(value)
