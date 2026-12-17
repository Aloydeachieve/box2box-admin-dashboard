'use client';

import { api, type Paginated } from '@/lib/api/client';

/**
 * Admin branch management (Swagger tag "Admin branch management").
 */
export const BRANCH_ENDPOINTS = {
  list: '/v1/admin/branches',
  one: (branchId: string) => `/v1/admin/branches/${branchId}`,
} as const;

// ---- response types ----

export interface Branch {
  id: string;
  name: string;
  address: string;
  country_id: string;
  state_id: string;
  area_id: string;
  country: string;
  state: string;
  area: string;
  total_admins: number;
  added_by: { id: string; name: string | null };
  /** Unix seconds. */
  created_at: number;
  /** Unix seconds. */
  updated_at: number;
}

export interface BranchListQuery {
  q?: string;
  page?: number;
  per_page?: number;
  country_id?: string;
  state_id?: string;
  area_id?: string;
}

export interface BranchInput {
  name: string;
  address: string;
  country_id: string;
  state_id: string;
  area_id: string;
}

// ---- calls ----

/** GET /v1/admin/branches: list and search branches. */
export function listBranches(query: BranchListQuery = {}, signal?: AbortSignal) {
  return api.get<Paginated<Branch>>(BRANCH_ENDPOINTS.list, { query: { ...query }, signal });
}

/** GET /v1/admin/branches/{id}: one branch. */
export function getBranch(branchId: string) {
  return api.get<Branch>(BRANCH_ENDPOINTS.one(branchId));
}

/** POST /v1/admin/branches: create a branch (Super Admin, branches.create). */
export function createBranch(input: BranchInput) {
  return api.post<Branch>(BRANCH_ENDPOINTS.list, input);
}

/** PATCH /v1/admin/branches/{id}: update a branch (send only changed fields). */
export function updateBranch(branchId: string, input: Partial<BranchInput>) {
  return api.patch<Branch>(BRANCH_ENDPOINTS.one(branchId), input);
}

/** DELETE /v1/admin/branches/{id}: soft-delete a branch with no admins assigned. */
export function deleteBranch(branchId: string) {
  return api.delete<null>(BRANCH_ENDPOINTS.one(branchId));
}
