import csv
import io
from abc import ABC, abstractmethod
from datetime import datetime
from typing import Any, Dict, List, Optional

from django.db import transaction
from django.utils import timezone


class BaseImporter(ABC):
    def __init__(self, job):
        self.job = job
        self.errors = []
        self.processed_rows = 0
        self.success_rows = 0
        self.error_rows = 0

    def process(self) -> Dict[str, Any]:
        self.errors = []
        self.processed_rows = 0
        self.success_rows = 0
        self.error_rows = 0
        
        file_ext = self.job.file_name.lower().split('.')[-1]
        
        if file_ext == 'csv':
            rows = self._read_csv()
        elif file_ext in ['xlsx', 'xls']:
            rows = self._read_excel()
        else:
            self.errors.append({'row': 0, 'error': f'Неподдерживаемый формат: {file_ext}'})
            return self._get_result()
        
        for row_num, row in enumerate(rows, start=2):
            self.processed_rows += 1
            try:
                with transaction.atomic():
                    self._process_row(row_num, row)
                self.success_rows += 1
            except Exception as e:
                self.error_rows += 1
                self.errors.append({'row': row_num, 'error': str(e)})
        
        return self._get_result()

    def _read_csv(self) -> List[Dict[str, Any]]:
        self.job.file.seek(0)
        content = self.job.file.read().decode('utf-8-sig')
        reader = csv.DictReader(io.StringIO(content))
        return list(reader)

    def _read_excel(self) -> List[Dict[str, Any]]:
        import openpyxl
        
        self.job.file.seek(0)
        workbook = openpyxl.load_workbook(self.job.file, read_only=True)
        sheet = workbook.active
        
        rows = list(sheet.iter_rows(values_only=True))
        if not rows:
            return []
        
        headers = [str(h).strip().lower() if h else '' for h in rows[0]]
        result = []
        
        for row_data in rows[1:]:
            row = {}
            for i, value in enumerate(row_data):
                if i < len(headers) and headers[i]:
                    row[headers[i]] = value
            result.append(row)
        
        workbook.close()
        return result

    def _get_value(self, row: Dict[str, Any], key: str) -> Optional[str]:
        for k, v in row.items():
            if k and k.lower().strip() == key.lower():
                if v is not None:
                    return str(v).strip()
        return None

    def _parse_date(self, value: Optional[str]) -> Optional[datetime]:
        if not value:
            return None
        
        if isinstance(value, datetime):
            return value.date()
        
        formats = ['%Y-%m-%d', '%d.%m.%Y', '%d/%m/%Y']
        for fmt in formats:
            try:
                return datetime.strptime(str(value), fmt).date()
            except ValueError:
                continue
        return None

    @abstractmethod
    def _process_row(self, row_num: int, row: Dict[str, Any]) -> None:
        pass

    def _get_result(self) -> Dict[str, Any]:
        return {
            'success': self.error_rows == 0,
            'processed_rows': self.processed_rows,
            'success_rows': self.success_rows,
            'error_rows': self.error_rows,
            'errors': self.errors[:100]
        }


class ObjectImporter(BaseImporter):
    def _process_row(self, row_num: int, row: Dict[str, Any]) -> None:
        from apps.objects.models import Object, ObjectType
        from apps.users.models import User
        
        code = self._get_value(row, 'code')
        name = self._get_value(row, 'name')
        object_type_name = self._get_value(row, 'object_type')
        address = self._get_value(row, 'address')
        
        if not all([code, name, object_type_name, address]):
            raise ValueError('Отсутствуют обязательные поля')
        
        object_type, _ = ObjectType.objects.get_or_create(
            name=object_type_name,
            defaults={'is_active': True}
        )
        
        responsible_email = self._get_value(row, 'responsible_user_email')
        responsible_user = None
        if responsible_email:
            try:
                responsible_user = User.objects.get(email=responsible_email)
            except User.DoesNotExist:
                pass
        
        Object.objects.update_or_create(
            code=code,
            defaults={
                'name': name,
                'object_type': object_type,
                'address': address,
                'description': self._get_value(row, 'description') or '',
                'warranty_start_date': self._parse_date(self._get_value(row, 'warranty_start_date')),
                'warranty_end_date': self._parse_date(self._get_value(row, 'warranty_end_date')),
                'responsible_user': responsible_user,
            }
        )


class DefectImporter(BaseImporter):
    def _process_row(self, row_num: int, row: Dict[str, Any]) -> None:
        from apps.objects.models import Object, Contractor
        from apps.defects.models import Defect, DefectCategory, DefectCriticality, DefectStatus
        
        object_code = self._get_value(row, 'object_code')
        category_code = self._get_value(row, 'category_code')
        criticality_code = self._get_value(row, 'criticality_code')
        title = self._get_value(row, 'title')
        description = self._get_value(row, 'description')
        
        if not all([object_code, category_code, criticality_code, title, description]):
            raise ValueError('Отсутствуют обязательные поля')
        
        try:
            obj = Object.objects.get(code=object_code, is_deleted=False)
        except Object.DoesNotExist:
            raise ValueError(f'Объект с кодом {object_code} не найден')
        
        try:
            category = DefectCategory.objects.get(code=category_code, is_active=True)
        except DefectCategory.DoesNotExist:
            raise ValueError(f'Категория с кодом {category_code} не найдена')
        
        try:
            criticality = DefectCriticality.objects.get(code=criticality_code, is_active=True)
        except DefectCriticality.DoesNotExist:
            raise ValueError(f'Критичность с кодом {criticality_code} не найдена')
        
        initial_status = DefectStatus.objects.filter(is_initial=True, is_active=True).first()
        if not initial_status:
            raise ValueError('Не найден начальный статус дефекта')
        
        contractor = None
        contractor_inn = self._get_value(row, 'contractor_inn')
        if contractor_inn:
            try:
                contractor = Contractor.objects.get(inn=contractor_inn, is_active=True)
            except Contractor.DoesNotExist:
                pass
        
        detected_at = self._parse_date(self._get_value(row, 'detected_at'))
        if not detected_at:
            detected_at = timezone.now().date()
        
        defect_code = self._generate_defect_code()
        
        Defect.objects.create(
            code=defect_code,
            object=obj,
            category=category,
            criticality=criticality,
            status=initial_status,
            title=title,
            description=description,
            location=self._get_value(row, 'location') or '',
            detected_at=detected_at,
            assigned_contractor=contractor,
            created_by=self.job.created_by,
            response_deadline=detected_at + timezone.timedelta(days=criticality.response_days),
            resolution_deadline=detected_at + timezone.timedelta(days=criticality.resolution_days),
        )

    def _generate_defect_code(self) -> str:
        from apps.defects.models import Defect
        
        year = timezone.now().year
        last_defect = Defect.objects.filter(
            code__startswith=f'DEF-{year}-'
        ).order_by('-code').first()
        
        if last_defect:
            try:
                last_number = int(last_defect.code.split('-')[-1])
                new_number = last_number + 1
            except (ValueError, IndexError):
                new_number = 1
        else:
            new_number = 1
        
        return f'DEF-{year}-{new_number:05d}'


class ContractorImporter(BaseImporter):
    def _process_row(self, row_num: int, row: Dict[str, Any]) -> None:
        from apps.objects.models import Contractor
        
        name = self._get_value(row, 'name')
        inn = self._get_value(row, 'inn')
        
        if not all([name, inn]):
            raise ValueError('Отсутствуют обязательные поля')
        
        Contractor.objects.update_or_create(
            inn=inn,
            defaults={
                'name': name,
                'contact_person': self._get_value(row, 'contact_person') or '',
                'contact_email': self._get_value(row, 'contact_email') or '',
                'contact_phone': self._get_value(row, 'contact_phone') or '',
                'address': self._get_value(row, 'address') or '',
                'is_active': True,
            }
        )


class UserImporter(BaseImporter):
    def _process_row(self, row_num: int, row: Dict[str, Any]) -> None:
        from apps.users.models import User, Role, UserRole
        
        email = self._get_value(row, 'email')
        username = self._get_value(row, 'username')
        
        if not all([email, username]):
            raise ValueError('Отсутствуют обязательные поля')
        
        user, created = User.objects.update_or_create(
            email=email,
            defaults={
                'username': username,
                'first_name': self._get_value(row, 'first_name') or '',
                'last_name': self._get_value(row, 'last_name') or '',
                'phone': self._get_value(row, 'phone') or '',
                'position': self._get_value(row, 'position') or '',
                'organization': self._get_value(row, 'organization') or '',
                'is_active': True,
            }
        )
        
        if created:
            user.set_password(User.objects.make_random_password())
            user.save()
        
        role_name = self._get_value(row, 'role')
        if role_name:
            try:
                role = Role.objects.get(name=role_name.upper())
                UserRole.objects.get_or_create(
                    user=user,
                    role=role,
                    defaults={'assigned_by': self.job.created_by}
                )
            except Role.DoesNotExist:
                pass
