import type { RoleTemplatePreview } from '@genesys-ops/shared';
import { genesysClient } from '../lib/genesys-client.js';

export async function fetchAllPermissions() {
  const response = await genesysClient.request<{ entities: { id: string; domain: string; entityName: string; permission: string }[] }>({
    method: 'GET',
    url: '/api/v2/authorization/permissions'
  });
  return response.entities;
}

export async function ensureEmployeeRole(currentUserId: string): Promise<RoleTemplatePreview> {
  const permissions = await fetchAllPermissions();
  const employeeRoles = await genesysClient.request<{ entities: { id: string; name: string; permissions: string[]; isBaseRole: boolean }[] }>({
    method: 'GET',
    url: '/api/v2/authorization/roles?name=employee'
  });
  const employee = employeeRoles.entities[0];
  const allPermissionIds = permissions.map((perm) => perm.id ?? perm.permission);
  if (employee) {
    await genesysClient.request({
      method: 'PATCH',
      url: `/api/v2/authorization/roles/${employee.id}`,
      data: {
        permissions: allPermissionIds,
        defaultPermissions: allPermissionIds,
        isBaseRole: true
      }
    });
    const user = await genesysClient.request<{ id: string; roles: { id: string }[] }>({
      method: 'GET',
      url: `/api/v2/users/${currentUserId}`
    });
    if (!user.roles.some((role) => role.id === employee.id)) {
      await genesysClient.request({
        method: 'PATCH',
        url: `/api/v2/users/${currentUserId}`,
        data: {
          roles: [...user.roles.map((role) => ({ id: role.id })), { id: employee.id }]
        }
      });
    }
    return {
      roleName: 'employee',
      existingRoleId: employee.id,
      addPermissions: allPermissionIds,
      removePermissions: [],
      isBaseRole: true
    };
  }

  const created = await genesysClient.request<{ id: string }>(
    {
      method: 'POST',
      url: '/api/v2/authorization/roles',
      data: {
        name: 'employee',
        permissions: allPermissionIds,
        isBaseRole: true
      }
    }
  );

  await genesysClient.request({
    method: 'PATCH',
    url: `/api/v2/users/${currentUserId}`,
    data: {
      roles: [{ id: created.id }]
    }
  });

  return {
    roleName: 'employee',
    existingRoleId: created.id,
    addPermissions: allPermissionIds,
    removePermissions: [],
    isBaseRole: true
  };
}
