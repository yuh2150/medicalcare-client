import type { ApiFilter, BulkAction, Order } from '@/types/admin';
import { apiClient } from './config';
import { orderSchema } from './contentApi';
import { pick, resource } from './crud';
import { bulk, mutation } from './result';
const orders = resource('/orders', orderSchema);
const payload = (input: Partial<Order>) => ({
  ...pick(input, [
    'patientId',
    'doctorId',
    'type',
    'status',
    'paymentStatus',
    'paymentMethod',
    'notes',
  ]),
  ...(input.items
    ? {
        items: input.items.map((item) =>
          pick(item, ['id', 'name', 'quantity', 'price']),
        ),
      }
    : {}),
});
export const orderApi = {
  getOrders: (filter: ApiFilter) => orders.list(filter),
  getOrdersCount: orders.count,
  getOrderById: orders.get,
  createOrder: (input: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) =>
    orders.create(payload(input)),
  updateOrder: (id: string, input: Partial<Order>) =>
    orders.update(id, payload(input)),
  deleteOrder: orders.remove,
  updateOrderStatus: (id: string, status: string) =>
    mutation(
      async () =>
        orderSchema.parse(
          (
            await apiClient.patch<unknown>('/orders/' + id + '/status', {
              status,
            })
          ).data,
        ),
      'Cập nhật thành công',
    ),
  bulkAction: (action: BulkAction) =>
    bulk(action.ids, async (id) => {
      const result =
        action.action === 'delete'
          ? await orders.remove(id)
          : await orderApi.updateOrderStatus(
              id,
              action.action === 'confirm'
                ? 'confirmed'
                : action.action === 'complete'
                  ? 'completed'
                  : 'cancelled',
            );
      if (!result.success) throw new Error(result.message);
    }),
};
