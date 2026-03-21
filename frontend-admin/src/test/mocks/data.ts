export const mockRole = {
  id: 1,
  name: 'Администратор',
  code: 'ADMIN',
  permissions: ['users:read', 'users:create', 'users:update', 'users:delete'],
};

export const mockUser = {
  id: 1,
  email: 'admin@test.com',
  first_name: 'Админ',
  last_name: 'Тестов',
  role: mockRole,
  is_active: true,
  created_at: '2025-01-01T00:00:00Z',
};

export const mockAdminUser = {
  id: 1,
  email: 'admin@test.com',
  first_name: 'Админ',
  last_name: 'Тестов',
  phone: '+79001234567',
  position: 'Администратор',
  organization: 'ООО Тест',
  is_active: true,
  is_verified: true,
  roles: [mockRole],
  object_access: [],
  created_at: '2025-01-01T00:00:00Z',
  last_login: '2025-01-15T10:00:00Z',
};

export const mockAuditEntry = {
  id: 1,
  action: 'CREATE',
  model: 'Defect',
  object_id: '1',
  user: { id: 1, email: 'admin@test.com', first_name: 'Админ' },
  timestamp: '2025-01-15T10:00:00Z',
  changes: {},
};
