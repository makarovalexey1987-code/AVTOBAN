export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login/',
    logout: '/auth/logout/',
    refresh: '/auth/refresh/',
    me: '/auth/me/',
  },
  contractor: {
    dashboard: '/contractor/dashboard/',
    stats: '/contractor/dashboard/',
  },
  defects: {
    my: '/defects/',
    byId: (id: string) => `/defects/${id}/`,
    accept: (id: string) => `/defects/${id}/accept/`,
    dispute: (id: string) => `/defects/${id}/dispute/`,
    submitResolution: (id: string) => `/defects/${id}/submit-resolution/`,
    history: (id: string) => `/defects/${id}/history/`,
    media: (id: string) => `/defects/${id}/media/`,
  },
  inspections: {
    byId: (id: string) => `/inspections/${id}/`,
    confirm: (id: string) => `/inspections/${id}/confirm/`,
  },
  notifications: {
    list: '/notifications/',
    markRead: (id: string) => `/notifications/${id}/read/`,
    markAllRead: '/notifications/read-all/',
  },
  media: {
    upload: '/media/upload/',
    byId: (id: string) => `/media/${id}/`,
  },
} as const;
