from typing import Any, Dict, List
from io import BytesIO
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, Border, Side, PatternFill
from openpyxl.utils import get_column_letter

from .base import BaseReportGenerator


class XLSXGenerator(BaseReportGenerator):
    def __init__(self, title: str, config: Dict = None):
        super().__init__(title, config)
        self.header_font = Font(bold=True, size=11)
        self.header_fill = PatternFill(
            start_color='4472C4',
            end_color='4472C4',
            fill_type='solid'
        )
        self.header_font_white = Font(bold=True, size=11, color='FFFFFF')
        self.thin_border = Border(
            left=Side(style='thin'),
            right=Side(style='thin'),
            top=Side(style='thin'),
            bottom=Side(style='thin')
        )

    def generate(self, data: List[Dict[str, Any]]) -> BytesIO:
        wb = Workbook()
        ws = wb.active
        ws.title = self.title[:31]

        self._write_title(ws)
        self._write_headers(ws)
        self._write_data(ws, data)
        self._adjust_column_widths(ws)

        output = BytesIO()
        wb.save(output)
        output.seek(0)
        return output

    def get_content_type(self) -> str:
        return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

    def get_file_extension(self) -> str:
        return 'xlsx'

    def _write_title(self, ws):
        ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=max(len(self.columns), 1))
        title_cell = ws.cell(row=1, column=1, value=self.title)
        title_cell.font = Font(bold=True, size=14)
        title_cell.alignment = Alignment(horizontal='center')

    def _write_headers(self, ws):
        headers = self.get_column_headers()
        for col_idx, header in enumerate(headers, 1):
            cell = ws.cell(row=3, column=col_idx, value=header)
            cell.font = self.header_font_white
            cell.fill = self.header_fill
            cell.border = self.thin_border
            cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)

    def _write_data(self, ws, data: List[Dict[str, Any]]):
        prepared_data = self.prepare_data(data)
        start_row = 4

        for row_idx, row_data in enumerate(prepared_data, start_row):
            for col_idx, column_config in enumerate(self.columns, 1):
                field = column_config.get('field', '')
                value = row_data.get(field, '')
                formatted_value = self.format_value(value, column_config)

                cell = ws.cell(row=row_idx, column=col_idx, value=formatted_value)
                cell.border = self.thin_border
                cell.alignment = Alignment(vertical='center', wrap_text=True)

                if column_config.get('type') == 'number':
                    cell.alignment = Alignment(horizontal='right', vertical='center')

    def _adjust_column_widths(self, ws):
        for col_idx, column_config in enumerate(self.columns, 1):
            width = column_config.get('width', 15)
            ws.column_dimensions[get_column_letter(col_idx)].width = width
