from typing import Any, Dict, List, Optional
from io import BytesIO
from django.template.loader import render_to_string
from weasyprint import HTML, CSS

from .base import BaseReportGenerator


class PDFGenerator(BaseReportGenerator):
    def __init__(self, title: str, config: Dict = None, template_name: Optional[str] = None):
        super().__init__(title, config)
        self.template_name = template_name or 'reports/defects_report.html'

    def generate(self, data: List[Dict[str, Any]]) -> BytesIO:
        prepared_data = self.prepare_data(data)

        context = {
            'title': self.title,
            'columns': self.columns,
            'data': prepared_data,
            'config': self.config,
        }

        html_content = render_to_string(self.template_name, context)
        css = self._get_default_css()

        output = BytesIO()
        HTML(string=html_content).write_pdf(output, stylesheets=[CSS(string=css)])
        output.seek(0)
        return output

    def get_content_type(self) -> str:
        return 'application/pdf'

    def get_file_extension(self) -> str:
        return 'pdf'

    def _get_default_css(self) -> str:
        return """
            @page {
                size: A4 landscape;
                margin: 1.5cm;
            }
            body {
                font-family: 'DejaVu Sans', Arial, sans-serif;
                font-size: 10pt;
                line-height: 1.4;
            }
            .header {
                text-align: center;
                margin-bottom: 20px;
            }
            .header h1 {
                font-size: 16pt;
                margin: 0;
            }
            .header .subtitle {
                font-size: 11pt;
                color: #666;
            }
            .meta-info {
                margin-bottom: 15px;
                font-size: 9pt;
            }
            table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 10px;
            }
            th, td {
                border: 1px solid #333;
                padding: 6px 8px;
                text-align: left;
                vertical-align: top;
            }
            th {
                background-color: #4472C4;
                color: white;
                font-weight: bold;
                text-align: center;
            }
            tr:nth-child(even) {
                background-color: #f9f9f9;
            }
            .footer {
                margin-top: 30px;
                font-size: 9pt;
            }
            .signatures {
                margin-top: 50px;
                display: flex;
                justify-content: space-between;
            }
            .signature-block {
                width: 45%;
            }
            .signature-line {
                border-bottom: 1px solid #000;
                margin-top: 30px;
                margin-bottom: 5px;
            }
        """


class ActPDFGenerator(PDFGenerator):
    def __init__(self, title: str, config: Dict = None, template_name: Optional[str] = None):
        super().__init__(title, config, template_name)

    def generate_act(self, act_data: Dict[str, Any]) -> BytesIO:
        context = {
            'title': self.title,
            'act': act_data,
            'config': self.config,
        }

        html_content = render_to_string(self.template_name, context)
        css = self._get_act_css()

        output = BytesIO()
        HTML(string=html_content).write_pdf(output, stylesheets=[CSS(string=css)])
        output.seek(0)
        return output

    def _get_act_css(self) -> str:
        return """
            @page {
                size: A4;
                margin: 2cm;
            }
            body {
                font-family: 'DejaVu Sans', Arial, sans-serif;
                font-size: 11pt;
                line-height: 1.5;
            }
            .header {
                text-align: center;
                margin-bottom: 30px;
            }
            .header h1 {
                font-size: 14pt;
                margin: 0 0 10px 0;
                text-transform: uppercase;
            }
            .act-number {
                font-size: 12pt;
                font-weight: bold;
            }
            .act-date {
                font-size: 11pt;
                margin-top: 5px;
            }
            .section {
                margin-bottom: 20px;
            }
            .section-title {
                font-weight: bold;
                margin-bottom: 10px;
            }
            table {
                width: 100%;
                border-collapse: collapse;
                margin: 10px 0;
            }
            th, td {
                border: 1px solid #333;
                padding: 8px;
                text-align: left;
            }
            th {
                background-color: #f0f0f0;
                font-weight: bold;
            }
            .signatures {
                margin-top: 50px;
                page-break-inside: avoid;
            }
            .signature-row {
                display: flex;
                justify-content: space-between;
                margin-bottom: 40px;
            }
            .signature-block {
                width: 45%;
            }
            .signature-title {
                font-weight: bold;
                margin-bottom: 5px;
            }
            .signature-line {
                border-bottom: 1px solid #000;
                margin-top: 25px;
                margin-bottom: 3px;
            }
            .signature-hint {
                font-size: 9pt;
                color: #666;
                text-align: center;
            }
        """
