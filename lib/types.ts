export type Role = "Member" | "BranchPresident" | "BranchAdmin" | "DistrictAdmin" | "DistrictPresident" | "SuperAdmin";
export type MemberStatus = "PendingBranchApproval" | "PendingDistrictApproval" | "Active" | "Rejected" | "Suspended";

export type Photo = { id: string; url: string; sortOrder: number };

export type Profile = {
  gender: "Unspecified" | "Male" | "Female";
  dateOfBirth: string | null;
  address: string | null;
  occupation: string | null;
  bio: string | null;
  departmentId: string | null;
  department: string | null;
  postId: string | null;
  post: string | null;
  titleId: string | null;
  title: string | null;
  maritalStatusId: string | null;
  maritalStatus: string | null;
};

export type Me = {
  id: string;
  fullName: string;
  phoneNumber: string;
  email: string | null;
  branchId: string;
  branchName: string;
  status: MemberStatus;
  roles: Role[];
  isAdmin: boolean;
  profileCompleted: boolean;
  photoUrl: string | null;
  profile: Profile;
  gallery: Photo[];
  rejectionReason: string | null;
};

export type AuthResponse = { token: string; expiresAt: string; user: Me };

export type BranchNode = { id: string; name: string; code: string; location: string | null; subBranches: BranchNode[] };
export type Lookup = { id: string; type: string; name: string; isActive: boolean; sortOrder: number };
export type Lookups = Record<"Department" | "Post" | "Title" | "MaritalStatus", Lookup[]>;

export type Paged<T> = { items: T[]; total: number; page: number; pageSize: number };

export type MemberSummary = {
  id: string; fullName: string; title: string | null; branchId: string; branchName: string;
  department: string | null; post: string | null; photoUrl: string | null; status: MemberStatus;
};

export type MemberDetail = MemberSummary & {
  maritalStatus: string | null; occupation: string | null; bio: string | null; gallery: Photo[];
  sensitiveVisible: boolean; phoneNumber: string; email: string | null; dateOfBirth: string | null;
  birthday: string | null; address: string | null; myRevealRequestStatus: string | null; canManage: boolean;
};

export type RevealRequest = {
  id: string; requesterId: string; requesterName: string; requesterBranch: string;
  targetUserId: string; targetName: string; targetBranch: string;
  reason: string; status: "Pending" | "Approved" | "Rejected" | "Revoked"; decisionNote: string | null;
  createdAt: string; decidedAt: string | null; expiresAt: string | null;
};

export type Interest = { id: string; userId: string; userName: string; branchName: string; message: string | null; createdAt: string };
export type MarketplaceItem = {
  id: string; title: string; description: string; category: string | null; condition: string | null;
  status: "Available" | "Reserved" | "Given" | "Withdrawn";
  ownerId: string; ownerName: string; ownerBranch: string; ownerPhotoUrl: string | null;
  images: Photo[]; interestCount: number; iAmInterested: boolean; isMine: boolean; createdAt: string;
  interests: Interest[] | null;
};

export type Pledge = { id: string; userId: string; userName: string; branchName: string; message: string | null; createdAt: string };
export type Wish = {
  id: string; title: string; description: string; category: string | null;
  status: "PendingApproval" | "Listed" | "Rejected" | "Fulfilled" | "Withdrawn";
  requesterId: string; requesterName: string; requesterBranch: string; requesterPhotoUrl: string | null;
  reviewNote: string | null; pledgeCount: number; iPledged: boolean; isMine: boolean; createdAt: string;
  pledges: Pledge[] | null;
};

// ---------- Admin ----------
export type PendingMember = {
  id: string; fullName: string; phoneNumber: string; email: string | null; branchId: string; branchName: string;
  status: MemberStatus; createdAt: string; branchApprovalMessage: string | null; branchApprovedBy: string | null; branchApprovedAt: string | null;
};

export type AdminMember = {
  id: string; fullName: string; phoneNumber: string; email: string | null; branchId: string; branchName: string;
  status: MemberStatus; roles: Role[]; department: string | null; post: string | null; dateOfBirth: string | null;
  profileCompleted: boolean; hasPassword: boolean; createdAt: string; lastLoginAt: string | null;
};

export type Branch = {
  id: string; name: string; code: string; location: string | null; parentBranchId: string | null; parentName: string | null;
  isActive: boolean; sortOrder: number; memberCount: number;
};

export type ImportRow = { row: number; fullName: string; phoneNumber: string; outcome: "Created" | "Skipped" | "Failed"; activationCode: string | null; error: string | null };
export type ImportResult = { created: number; skipped: number; failed: number; rows: ImportRow[] };

export type DashboardStats = {
  totalMembers: number; activeMembers: number; pendingBranch: number; pendingDistrict: number;
  pendingWishes: number; pendingReveals: number; marketplaceAvailable: number;
  byBranch: { branchId: string; branchName: string; members: number }[];
};

export type Birthday = { id: string; fullName: string; branchName: string; dateOfBirth: string; daysAway: number; photoUrl: string | null };
