// Main API exports
export { adminApi } from './adminApi';
export { default as appointmentApi } from './appointmentApi';
export { authApi } from './authApi';
export { TokenManager, adminApiClient, apiClient } from './config';
export { dashboardApi } from './dashboardApi';
export { doctorApi } from './doctorApi';
export { orderApi } from './orderApi';
export { planApi } from './planApi';
export { specialistApi } from './specialistApi';
export { userApi } from './userApi';
export { userAuthApi } from './userAuthApi';

// Backward compatibility
export { adminApi as default } from './adminApi';
