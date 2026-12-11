import type { Me, Role } from "./types";

export const has = (u: Me | null, ...roles: Role[]) => !!u && u.roles.some((r) => roles.includes(r));
export const isDistrict = (u: Me | null) => has(u, "SuperAdmin", "DistrictPresident", "DistrictAdmin");
export const canFinalApprove = (u: Me | null) => has(u, "SuperAdmin", "DistrictPresident");
export const canBranchApprove = (u: Me | null) => isDistrict(u) || has(u, "BranchPresident");
export const canAssignRoles = (u: Me | null) => has(u, "SuperAdmin", "DistrictPresident");
