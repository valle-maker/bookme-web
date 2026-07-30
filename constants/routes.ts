export const ROUTES = {
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  users: {
    index: '/users',
    new: '/users/new',
    detail: (id: number) => `/users/${id}`,
    edit: (id: number) => `/users/${id}/edit`,
  },
  barbers: {
    index: '/barbers',
    new: '/barbers/new',
    detail: (id: number) => `/barbers/${id}`,
    edit: (id: number) => `/barbers/${id}/edit`,
  },
  services: {
    index: '/services',
    new: '/services/new',
    detail: (id: number) => `/services/${id}`,
    edit: (id: number) => `/services/${id}/edit`,
  },
  appointments: {
    index: '/appointments',
    new: '/appointments/new',
    detail: (id: number) => `/appointments/${id}`,
  },
  profile: '/profile',
  myBlocks: '/my-blocks',
  settings: '/settings',
  reports: '/reports',
} as const;
