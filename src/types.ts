export interface UserAccount {
  username: string;
  uid: string;
  level: number;
  passwordHash: string;
  inviteCodeUsed: string;
  referralCode: string;
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  type: 'deposit' | 'withdraw' | 'transfer' | 'package' | 'node';
  title: string;
  walletName: string;
  amountBdt: number;
  balanceBefore: number;
  balanceAfter: number;
  createdAt: string;
}

export interface NodeState {
  totalIncome: number;
  todayIncome: number;
  depositWallet: number;
  pendingWallet: number;
  withdrawalWallet: number;
  nodeRunning: boolean;
  activePackageId: string;
  activePackageQty?: number;
  uptimeSeconds: number;
  lastClaimAt: string;
  kycStatus: 'unverified' | 'pending' | 'verified';
  kycDocType?: string;
  kycFullName?: string;
  kycDocNumber?: string;
  fundPassword?: string;
  recoveryEmail?: string;
  authenticatorKey?: string;
  authenticatorLinked?: boolean;
  withdrawalNetwork?: 'nagad' | 'bkash' | 'rocket' | 'bank';
  withdrawalAddress?: string;
  notificationsEnabled: boolean;
  transactions: WalletTransaction[];
}

export interface NodePackage {
  id: string;
  code: string;
  name: string;
  levelRange: string;
  minLevel: number;
  taskTime: string;
  incomeLabel: 'Hourly income' | 'Daily income';
  dailyYield: number;
  displayIncomeBdt: number;
  profitText?: string;
  validityText: string;
  priceBdt: number;
  durationDays: number;
  bandwidth: string;
  capacityIncrease: string;
  peakSpeed: string;
  maxDevices: string;
  supportedSystems: string;
  tier: string;
}

export interface LeaderEntry {
  rank: number;
  name: string;
  rewardBdt: number;
  initials: string;
  avatarTone: 'photo-alexia' | 'photo-annie' | 'initials';
}

export interface TeamMember {
  username: string;
  level: number;
  joinedAt: string;
  contributionBdt: number;
}
