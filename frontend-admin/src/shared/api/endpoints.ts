export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login/',
    logout: '/auth/logout/',
    refresh: '/auth/refresh/',
    me: '/auth/me/',
  },
  admin: {
    users: '/admin/users/',
    userById: (id: string) => `/admin/users/${id}/`,
    audit: '/admin/audit/',
    settings: '/admin/settings/',
    deadlines: '/admin/deadlines/',
    roles: '/admin/roles/',
    import: '/admin/import/',
    export: '/admin/export/',
  },
} as const;
