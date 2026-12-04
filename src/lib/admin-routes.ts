const rawBasePath = (import.meta.env.VITE_ADMIN_BASE_PATH || '/admin-portal').replace(/\/+$/, '');

export const ADMIN_BASE_PATH = rawBasePath.startsWith('/') ? rawBasePath : `/${rawBasePath}`;
export const ADMIN_LOGIN_PATH = `${ADMIN_BASE_PATH}/login`;
export const ADMIN_RESET_PASSWORD_PATH = `${ADMIN_BASE_PATH}/reset-password`;
