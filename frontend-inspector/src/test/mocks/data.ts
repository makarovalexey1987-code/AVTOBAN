export const mockDefect = {
  id: '1',
  code: 'DEF-001',
  title: 'Трещина в стене',
  description: 'Обнаружена трещина в несущей стене',
  location: 'Корпус А, этаж 2',
  detected_at: '2025-01-15',
  resolution_deadline: '2025-02-15',
  status: {
    id: 1,
    name: 'Назначен',
    code: 'ASSIGNED',
    color: '#3B82F6',
    is_initial: false,
    is_final: false,
  },
  status_name: 'Назначен',
  status_color: '#3B82F6',
  criticality: {
    id: '1',
    name: 'Высокая',
    code: 'HIGH',
    color: '#EF4444',
    level: 1,
    response_days: 3,
    resolution_days: 14,
  },
  criticality_name: 'Высокая',
  criticality_color: '#EF4444',
  object: { id: 1, name: 'Объект А', address: 'Адрес 1' },
  object_name: 'Объект А',
  media: [],
  created_at: '2025-01-15T10:00:00Z',
  updated_at: '2025-01-15T10:00:00Z',
};

export const mockInspection = {
  id: 1,
  code: 'INS-001',
  object: { id: 1, name: 'Объект А', address: 'Адрес 1' },
  status: { id: 1, name: 'Запланирован', code: 'PLANNED', color: '#3B82F6' },
  title: 'Осмотр объекта',
  planned_date: '2025-12-15',
  planned_time: '10:00',
  location: 'Место проведения',
  created_by: {
    id: 1,
    email: 'test@test.com',
    first_name: 'Test',
    last_name: 'User',
  },
  participants: [],
  defects: [],
  media: [],
  media_count: 0,
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
};

export const mockUser = {
  id: 1,
  email: 'inspector@test.com',
  first_name: 'Инспектор',
  last_name: 'Тестов',
  role: { id: 1, name: 'Инспектор', code: 'INSPECTOR' },
};

export const mockObject = {
  id: 1,
  name: 'Объект А',
  code: 'OBJ-001',
  address: 'ул. Тестовая, 1',
  object_type: { id: 1, name: 'Здание', code: 'BUILDING' },
  is_active: true,
  description: 'Описание объекта',
  passport_data: { series: '1234', number: '567890' },
  contractors: [] as { id: number; name: string }[],
  responsible_user: {
    id: 1,
    fullName: 'Иванов Иван',
    email: 'ivan@test.com',
  },
  warranty_end_date: '2025-12-31',
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
};

export const mockContractor = {
  id: 1,
  name: 'Подрядчик ООО',
  email: 'contractor@test.com',
  phone: '+7 999 123-45-67',
};
