import csv
from typing import Any, Dict, List
from io import BytesIO, StringIO

from .base import BaseReportGenerator


class CSVGenerator(BaseReportGenerator):
    def __init__(self, title: str, config: Dict = None):
        super().__init__(title, config)
        self.delimiter = config.get('delimiter', ';') if config else ';'
        self.encoding = config.get('encoding', 'utf-8-sig') if config else 'utf-8-sig'

    def generate(self, data: List[Dict[str, Any]]) -> BytesIO:
        prepared_data = self.prepare_data(data)

        string_buffer = StringIO()
        writer = csv.writer(string_buffer, delimiter=self.delimiter, quoting=csv.QUOTE_MINIMAL)

        headers = self.get_column_headers()
        writer.writerow(headers)

        for row_data in prepared_data:
            row_values = []
            for column_config in self.columns:
                field = column_config.get('field', '')
                value = row_data.get(field, '')
                formatted_value = self.format_value(value, column_config)
                row_values.append(formatted_value)
            writer.writerow(row_values)

        output = BytesIO()
        output.write(string_buffer.getvalue().encode(self.encoding))
        output.seek(0)
        return output

    def get_content_type(self) -> str:
        return 'text/csv; charset=utf-8'

    def get_file_extension(self) -> str:
        return 'csv'
