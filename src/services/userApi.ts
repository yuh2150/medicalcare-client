import type { AdminUser, ApiFilter, BulkAction } from '@/types/admin';
import { pick, resource } from './crud';
import { userSchema } from './models';
import { bulk } from './result';
const users = resource('/users', userSchema);
const fields = [
  'name',
  'email',
  'phone',
  'password',
  'role',
  'status',
  'avatar',
] as const;
export const userApi = {
  getUsers: (filter: ApiFilter) => users.list(filter),
  getUserById: users.get,
  getUsersCount: users.count,
  createUser: (input: Omit<AdminUser, 'id' | 'createdAt' | 'updatedAt'>) =>
    users.create(pick(input, fields)),
  updateUser: (id: string, input: Partial<AdminUser>) =>
    users.update(id, pick(input, fields)),
  deleteUser: users.remove,
  bulkAction: (action: BulkAction) =>
    bulk(action.ids, async (id) => {
      const result =
        action.action === 'delete'
          ? await users.remove(id)
          : action.action === 'activate' || action.action === 'deactivate'
            ? await users.update(id, {
                status: action.action === 'activate' ? 'active' : 'inactive',
              })
            : { success: false, message: 'Hành động không hợp lệ' };
      if (!result.success) throw new Error(result.message);
    }),
};
