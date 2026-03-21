export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login/',
    logout: '/auth/logout/',
    refresh: '/auth/refresh/',
    me: '/auth/me/',
  },
  users: {
    list: '/users/',
    byId: (id: string) => `/users/${id}/`,
    create: '/users/',
    update: (id: string) => `/users/${id}/`,
    delete: (id: string) => `/users/${id}/`,
  },
  objects: {
    list: '/objects/',
    byId: (id: string) => `/objects/${id}/`,
    create: '/objects/',
    update: (id: string) => `/objects/${id}/`,
    delete: (id: string) => `/objects/${id}/`,
    defects: (id: string) => `/objects/${id}/defects/`,
  },
  defects: {
    list: '/defects/',
    byId: (id: string) => `/defects/${id}/`,
    create: '/defects/',
    update: (id: string) => `/defects/${id}/`,
    delete: (id: string) => `/defects/${id}/`,
    photos: (id: string) => `/defects/${id}/photos/`,
  },
  photos: {
    upload: '/photos/upload/',
    byId: (id: string) => `/photos/${id}/`,
    delete: (id: string) => `/photos/${id}/`,
  },
} as const;
