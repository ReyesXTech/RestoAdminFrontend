// Exportar enums y tipos comunes
export * from './common.models';

// Exportar modelos específicos
export * from './audit.models';
export * from './auth.model';
export * from './customer.models';
export * from './dashboard.models';
export * from './exchange-rate.models';
export * from './order.models';
export * from './product.models';
export * from './tenant-profile.models';
export * from './tenant-request.models';
export * from './user.models';

// Re-exportar Order como alias de OrderDetailResponse para comodidad
import { OrderDetailResponse } from './order.models';
export type Order = OrderDetailResponse;
