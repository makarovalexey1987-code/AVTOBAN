import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  activateUser,
  deactivateUser,
  resetPassword,
  getUserRoles,
  assignRole,
  revokeRole,
  getRoles,
} from '../api';
import type { UserFilters, CreateUserData, UpdateUserData } from '../types';

const USERS_KEY = 'admin-users';
const USER_KEY = 'admin-user';
const ROLES_KEY = 'admin-roles';

export function useUsers(filters?: UserFilters, page = 1) {
  return useQuery({
    queryKey: [USERS_KEY, filters, page],
    queryFn: () => getUsers(filters, page),
  });
}

export function useUser(id: number | undefined) {
  return useQuery({
    queryKey: [USER_KEY, id],
    queryFn: () => getUser(id!),
    enabled: !!id,
  });
}

export function useRoles() {
  return useQuery({
    queryKey: [ROLES_KEY],
    queryFn: getRoles,
  });
}

export function useUserRoles(userId: number | undefined) {
  return useQuery({
    queryKey: [ROLES_KEY, userId],
    queryFn: () => getUserRoles(userId!),
    enabled: !!userId,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserData) => createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [USERS_KEY] });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateUserData }) =>
      updateUser(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [USERS_KEY] });
      queryClient.invalidateQueries({ queryKey: [USER_KEY, variables.id] });
    },
  });
}

export function useActivateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => activateUser(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [USERS_KEY] });
      queryClient.invalidateQueries({ queryKey: [USER_KEY, id] });
    },
  });
}

export function useDeactivateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deactivateUser(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [USERS_KEY] });
      queryClient.invalidateQueries({ queryKey: [USER_KEY, id] });
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (id: number) => resetPassword(id),
  });
}

export function useAssignRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, roleId }: { userId: number; roleId: number }) =>
      assignRole(userId, roleId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [USER_KEY, variables.userId] });
      queryClient.invalidateQueries({ queryKey: [ROLES_KEY, variables.userId] });
    },
  });
}

export function useRevokeRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, roleId }: { userId: number; roleId: number }) =>
      revokeRole(userId, roleId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [USER_KEY, variables.userId] });
      queryClient.invalidateQueries({ queryKey: [ROLES_KEY, variables.userId] });
    },
  });
}
