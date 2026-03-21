import csv
import io
from typing import Any, Dict, List, Optional

from django.core.validators import validate_email
from django.core.exceptions import ValidationError


class ImportValidator:
    REQUIRED_COLUMNS = {
        'OBJECTS': ['code', 'name', 'object_type', 'address'],
        'DEFECTS': ['object_code', 'category_code', 'criticality_code', 'title', 'description'],
        'CONTRACTORS': ['name', 'inn'],
        'USERS': ['email', 'username'],
    }

    def __init__(self, job):
        self.job = job
        self.errors = []
        self.total_rows = 0

    def validate(self) -> Dict[str, Any]:
        self.errors = []
        self.total_rows = 0
        
        file_ext = self.job.file_name.lower().split('.')[-1]
        
        if file_ext == 'csv':
            return self._validate_csv()
        elif file_ext in ['xlsx', 'xls']:
            return self._validate_excel()
        else:
            self.errors.append({
                'row': 0,
                'error': f'Неподдерживаемый формат файла: {file_ext}'
            })
            return self._get_result()

    def _validate_csv(self) -> Dict[str, Any]:
        try:
            self.job.file.seek(0)
            content = self.job.file.read().decode('utf-8-sig')
            reader = csv.DictReader(io.StringIO(content))
            
            if not reader.fieldnames:
                self.errors.append({'row': 0, 'error': 'Файл пуст или не содержит заголовков'})
                return self._get_result()
            
            self._validate_columns(reader.fieldnames)
            
            for row_num, row in enumerate(reader, start=2):
                self.total_rows += 1
                self._validate_row(row_num, row)
            
        except UnicodeDecodeError:
            self.errors.append({'row': 0, 'error': 'Ошибка кодировки файла. Используйте UTF-8'})
        except csv.Error as e:
            self.errors.append({'row': 0, 'error': f'Ошибка чтения CSV: {str(e)}'})
        except Exception as e:
            self.errors.append({'row': 0, 'error': f'Неизвестная ошибка: {str(e)}'})
        
        return self._get_result()

    def _validate_excel(self) -> Dict[str, Any]:
        try:
            import openpyxl
            
            self.job.file.seek(0)
            workbook = openpyxl.load_workbook(self.job.file, read_only=True)
            sheet = workbook.active
            
            rows = list(sheet.iter_rows(values_only=True))
            if not rows:
                self.errors.append({'row': 0, 'error': 'Файл пуст'})
                return self._get_result()
            
            headers = [str(h).strip() if h else '' for h in rows[0]]
            self._validate_columns(headers)
            
            for row_num, row_data in enumerate(rows[1:], start=2):
                self.total_rows += 1
                row = dict(zip(headers, row_data))
                self._validate_row(row_num, row)
            
            workbook.close()
            
        except ImportError:
            self.errors.append({'row': 0, 'error': 'Библиотека openpyxl не установлена'})
        except Exception as e:
            self.errors.append({'row': 0, 'error': f'Ошибка чтения Excel: {str(e)}'})
        
        return self._get_result()

    def _validate_columns(self, columns: List[str]) -> None:
        required = self.REQUIRED_COLUMNS.get(self.job.import_type, [])
        columns_lower = [c.lower().strip() for c in columns if c]
        
        missing = []
        for col in required:
            if col.lower() not in columns_lower:
                missing.append(col)
        
        if missing:
            self.errors.append({
                'row': 1,
                'error': f'Отсутствуют обязательные колонки: {", ".join(missing)}'
            })

    def _validate_row(self, row_num: int, row: Dict[str, Any]) -> None:
        import_type = self.job.import_type
        
        if import_type == 'OBJECTS':
            self._validate_object_row(row_num, row)
        elif import_type == 'DEFECTS':
            self._validate_defect_row(row_num, row)
        elif import_type == 'CONTRACTORS':
            self._validate_contractor_row(row_num, row)
        elif import_type == 'USERS':
            self._validate_user_row(row_num, row)

    def _validate_object_row(self, row_num: int, row: Dict[str, Any]) -> None:
        if not self._get_value(row, 'code'):
            self.errors.append({'row': row_num, 'error': 'Код объекта обязателен'})
        if not self._get_value(row, 'name'):
            self.errors.append({'row': row_num, 'error': 'Наименование объекта обязательно'})
        if not self._get_value(row, 'object_type'):
            self.errors.append({'row': row_num, 'error': 'Тип объекта обязателен'})
        if not self._get_value(row, 'address'):
            self.errors.append({'row': row_num, 'error': 'Адрес объекта обязателен'})
        
        self._validate_date_field(row_num, row, 'warranty_start_date')
        self._validate_date_field(row_num, row, 'warranty_end_date')

    def _validate_defect_row(self, row_num: int, row: Dict[str, Any]) -> None:
        if not self._get_value(row, 'object_code'):
            self.errors.append({'row': row_num, 'error': 'Код объекта обязателен'})
        if not self._get_value(row, 'category_code'):
            self.errors.append({'row': row_num, 'error': 'Код категории обязателен'})
        if not self._get_value(row, 'criticality_code'):
            self.errors.append({'row': row_num, 'error': 'Код критичности обязателен'})
        if not self._get_value(row, 'title'):
            self.errors.append({'row': row_num, 'error': 'Заголовок дефекта обязателен'})
        if not self._get_value(row, 'description'):
            self.errors.append({'row': row_num, 'error': 'Описание дефекта обязательно'})
        
        self._validate_date_field(row_num, row, 'detected_at')

    def _validate_contractor_row(self, row_num: int, row: Dict[str, Any]) -> None:
        if not self._get_value(row, 'name'):
            self.errors.append({'row': row_num, 'error': 'Наименование подрядчика обязательно'})
        
        inn = self._get_value(row, 'inn')
        if not inn:
            self.errors.append({'row': row_num, 'error': 'ИНН обязателен'})
        elif not inn.isdigit() or len(inn) not in [10, 12]:
            self.errors.append({'row': row_num, 'error': 'ИНН должен содержать 10 или 12 цифр'})
        
        email = self._get_value(row, 'contact_email')
        if email:
            try:
                validate_email(email)
            except ValidationError:
                self.errors.append({'row': row_num, 'error': f'Некорректный email: {email}'})

    def _validate_user_row(self, row_num: int, row: Dict[str, Any]) -> None:
        email = self._get_value(row, 'email')
        if not email:
            self.errors.append({'row': row_num, 'error': 'Email обязателен'})
        else:
            try:
                validate_email(email)
            except ValidationError:
                self.errors.append({'row': row_num, 'error': f'Некорректный email: {email}'})
        
        if not self._get_value(row, 'username'):
            self.errors.append({'row': row_num, 'error': 'Имя пользователя обязательно'})
        
        role = self._get_value(row, 'role')
        valid_roles = ['ADMIN', 'INSPECTOR', 'CONTROLLER', 'OBJECT_RESPONSIBLE', 'CONTRACTOR']
        if role and role.upper() not in valid_roles:
            self.errors.append({
                'row': row_num,
                'error': f'Недопустимая роль: {role}. Допустимые: {", ".join(valid_roles)}'
            })

    def _validate_date_field(self, row_num: int, row: Dict[str, Any], field: str) -> None:
        value = self._get_value(row, field)
        if value:
            from datetime import datetime
            formats = ['%Y-%m-%d', '%d.%m.%Y', '%d/%m/%Y']
            valid = False
            for fmt in formats:
                try:
                    datetime.strptime(str(value), fmt)
                    valid = True
                    break
                except ValueError:
                    continue
            if not valid:
                self.errors.append({
                    'row': row_num,
                    'error': f'Некорректный формат даты в поле {field}: {value}'
                })

    def _get_value(self, row: Dict[str, Any], key: str) -> Optional[str]:
        for k, v in row.items():
            if k and k.lower().strip() == key.lower():
                if v is not None:
                    return str(v).strip()
        return None

    def _get_result(self) -> Dict[str, Any]:
        return {
            'is_valid': len(self.errors) == 0,
            'total_rows': self.total_rows,
            'errors': self.errors[:100]
        }
