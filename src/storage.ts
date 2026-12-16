import { LeaderEntry, NodePackage, NodeState, TeamMember, UserAccount } from './types';

const USERS_KEY = 'gns_p2p_users_v2';
const SESSION_KEY = 'gns_p2p_session_v2';
const NODE_PREFIX = 'gns_p2p_node_bdt_v2_';

export function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const chr = input.charCodeAt(i);
    hash = (hash << 5) - hash + chr;
    hash |= 0;
  }
  return `gns_${Math.abs(hash).toString(36)}`;
}

export function generateReferralCode(username: string): string {
  const num = Math.abs(
    username.split('').reduce((acc, c) => ((acc << 5) - acc + c.charCodeAt(0)) | 0, 326804)
  );
  return String((num % 900000) + 100000);
}

export function generateUid(username: string): string {
  const num = Math.abs(
    username.split('').reduce((acc, c) => ((acc << 5) - acc + c.charCodeAt(0)) | 0, 9872723)
  );
  return String((num % 9000000) + 1000000);
}

export function generateAuthenticatorKey(username: string): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const seed = username || 'demo';
  let result = '';
  let state = 179424673;
  for (let i = 0; i < 32; i++) {
    const ch = seed.charCodeAt(i % seed.length);
    state = (state * 1103515245 + 12345 + ch + i * 37) >>> 0;
    result += alphabet[(state >>> 16) % alphabet.length];
  }
  return result;
}

export function createInitialNodeState(username = 'demo'): NodeState {
  return {
    totalIncome: 1.2,
    todayIncome: 1.2,
    depositWallet: 1200.0,
    pendingWallet: 0.0,
    withdrawalWallet: 1.2,
    nodeRunning: false,
    activePackageId: 'pkg-bn-f',
    activePackageQty: 1,
    uptimeSeconds: 0,
    lastClaimAt: new Date().toISOString(),
    kycStatus: 'unverified',
    authenticatorKey: generateAuthenticatorKey(username),
    authenticatorLinked: false,
    notificationsEnabled: true,
    transactions: [
      {
        id: 'TX-1002',
        type: 'node',
        title: 'Node task income',
        walletName: 'Withdrawal wallet',
        amountBdt: 0.6,
        balanceBefore: 0.6,
        balanceAfter: 1.2,
        createdAt: '2026-12-16 08:14:03',
      },
      {
        id: 'TX-1001',
        type: 'node',
        title: 'Node task income',
        walletName: 'Withdrawal wallet',
        amountBdt: 0.6,
        balanceBefore: 0.0,
        balanceAfter: 0.6,
        createdAt: '2026-12-16 07:15:04',
      },
      {
        id: 'TX-1000',
        type: 'deposit',
        title: 'Demo deposit credit',
        walletName: 'Deposit wallet',
        amountBdt: 1200.0,
        balanceBefore: 0.0,
        balanceAfter: 1200.0,
        createdAt: '2026-12-16 06:30:00',
      },
    ],
  };
}

export function getUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as UserAccount[]) : [];
  } catch {
    return [];
  }
}

export function registerUser(
  username: string,
  password: string,
  inviteCode: string
): { ok: true; user: UserAccount } | { ok: false; error: string } {
  const cleanUsername = username.trim();
  if (cleanUsername.length < 3) {
    return { ok: false, error: 'Username must be at least 3 characters.' };
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUsername)) {
    return {
      ok: false,
      error: 'Username may only contain letters, numbers, dots, underscores, or hyphens.',
    };
  }
  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }

  const users = getUsers();
  const exists = users.some((u) => u.username.toLowerCase() === cleanUsername.toLowerCase());
  if (exists) {
    return { ok: false, error: 'This username is already registered. Please sign in.' };
  }

  const newUser: UserAccount = {
    username: cleanUsername,
    uid: generateUid(cleanUsername),
    level: 0,
    passwordHash: simpleHash(password),
    inviteCodeUsed: inviteCode.trim() || '326804',
    referralCode: generateReferralCode(cleanUsername),
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
  localStorage.setItem(SESSION_KEY, cleanUsername);
  localStorage.setItem(
    `${NODE_PREFIX}${cleanUsername}`,
    JSON.stringify(createInitialNodeState(cleanUsername))
  );

  return { ok: true, user: newUser };
}

export const DEMO_USERNAME = 'demo';
export const DEMO_PASSWORD = '12345678';

export function ensureDemoAccount(): UserAccount {
  const users = getUsers();
  const existing = users.find((u) => u.username.toLowerCase() === DEMO_USERNAME);
  if (existing) {
    return existing;
  }

  const demoUser: UserAccount = {
    username: DEMO_USERNAME,
    uid: '9872723',
    level: 0,
    passwordHash: simpleHash(DEMO_PASSWORD),
    inviteCodeUsed: '326804',
    referralCode: '326804',
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(USERS_KEY, JSON.stringify([demoUser, ...users]));

  if (!localStorage.getItem(`${NODE_PREFIX}${DEMO_USERNAME}`)) {
    localStorage.setItem(
      `${NODE_PREFIX}${DEMO_USERNAME}`,
      JSON.stringify(createInitialNodeState(DEMO_USERNAME))
    );
  }

  return demoUser;
}

export function signInDemoUser(): UserAccount {
  const demoUser = ensureDemoAccount();
  localStorage.setItem(SESSION_KEY, demoUser.username);
  return demoUser;
}

export function signInUser(
  username: string,
  password: string
): { ok: true; user: UserAccount } | { ok: false; error: string } {
  ensureDemoAccount();
  const cleanUsername = username.trim();
  if (!cleanUsername || !password) {
    return { ok: false, error: 'Please enter both username and password.' };
  }

  const users = getUsers();
  const matched = users.find((u) => u.username.toLowerCase() === cleanUsername.toLowerCase());
  if (!matched || matched.passwordHash !== simpleHash(password)) {
    return { ok: false, error: 'Invalid username or password.' };
  }

  localStorage.setItem(SESSION_KEY, matched.username);
  return { ok: true, user: matched };
}

export function resetUserPassword(
  username: string,
  newPassword: string
): { ok: true } | { ok: false; error: string } {
  ensureDemoAccount();
  const cleanUsername = username.trim();
  if (!cleanUsername) {
    return { ok: false, error: 'Please enter your username.' };
  }
  if (newPassword.length < 8) {
    return { ok: false, error: 'New password must be at least 8 characters.' };
  }

  const users = getUsers();
  const idx = users.findIndex((u) => u.username.toLowerCase() === cleanUsername.toLowerCase());
  if (idx === -1) {
    return { ok: false, error: 'No account found with that username.' };
  }

  const updated = users.map((u, i) =>
    i === idx ? { ...u, passwordHash: simpleHash(newPassword) } : u
  );
  localStorage.setItem(USERS_KEY, JSON.stringify(updated));
  return { ok: true };
}

export function getCurrentSessionUser(): UserAccount | null {
  try {
    const username = localStorage.getItem(SESSION_KEY);
    if (!username) return null;
    const users = getUsers();
    return users.find((u) => u.username === username) ?? null;
  } catch {
    return null;
  }
}

export function signOutUser(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getNodeState(username: string): NodeState {
  try {
    const raw = localStorage.getItem(`${NODE_PREFIX}${username}`);
    if (raw) {
      const parsed = JSON.parse(raw) as NodeState;
      return {
        ...parsed,
        authenticatorKey: parsed.authenticatorKey || generateAuthenticatorKey(username),
        authenticatorLinked: parsed.authenticatorLinked ?? false,
        notificationsEnabled: parsed.notificationsEnabled ?? true,
        transactions: (parsed.transactions ?? []).map((tx) => ({
          ...tx,
          walletName: tx.walletName ?? 'Withdrawal wallet',
          balanceBefore: tx.balanceBefore ?? 0,
          balanceAfter: tx.balanceAfter ?? tx.amountBdt,
        })),
      };
    }
  } catch {
    // fallback below
  }
  return createInitialNodeState(username);
}

export function saveNodeState(username: string, state: NodeState): void {
  localStorage.setItem(`${NODE_PREFIX}${username}`, JSON.stringify(state));
}

export const NODE_PACKAGES: NodePackage[] = [
  {
    id: 'pkg-bn-f',
    code: 'BN-F',
    name: 'BN-F: Basic',
    levelRange: 'LV.0–LV.6',
    minLevel: 0,
    taskTime: 'Flexible',
    incomeLabel: 'Hourly income',
    dailyYield: 28.8,
    displayIncomeBdt: 1.2,
    validityText: 'Lifetime',
    priceBdt: 0,
    durationDays: 3650,
    bandwidth: '5 Mbps',
    capacityIncrease: '10GB',
    peakSpeed: '5 Mbps',
    maxDevices: '1 devices',
    supportedSystems: 'HTTPs / SOCKS5',
    tier: 'Basic',
  },
  {
    id: 'pkg-cp-t0',
    code: 'CP-T0',
    name: 'CP-T0: Trial Plan',
    levelRange: 'LV.0–LV.6',
    minLevel: 0,
    taskTime: '≥1h',
    incomeLabel: 'Daily income',
    dailyYield: 112,
    displayIncomeBdt: 112,
    profitText: '40%',
    validityText: '45 days',
    priceBdt: 3600,
    durationDays: 45,
    bandwidth: '25GB',
    capacityIncrease: '25GB',
    peakSpeed: '5 Mbps',
    maxDevices: '1 devices',
    supportedSystems: 'HTTPs / SOCKS5',
    tier: 'Trial',
  },
  {
    id: 'pkg-cp-t1',
    code: 'CP-T1',
    name: 'CP-T1: Personal',
    levelRange: 'LV.0–LV.6',
    minLevel: 0,
    taskTime: '≥2h',
    incomeLabel: 'Daily income',
    dailyYield: 240,
    displayIncomeBdt: 240,
    profitText: '≈50%',
    validityText: '45 days',
    priceBdt: 7200,
    durationDays: 45,
    bandwidth: '50GB',
    capacityIncrease: '50GB',
    peakSpeed: '10 Mbps',
    maxDevices: '2 devices',
    supportedSystems: 'HTTPs / SOCKS5',
    tier: 'Personal',
  },
  {
    id: 'pkg-cp-t2',
    code: 'CP-T2',
    name: 'CP-T2: Family',
    levelRange: 'LV.0–LV.6',
    minLevel: 0,
    taskTime: '≥2h',
    incomeLabel: 'Daily income',
    dailyYield: 432,
    displayIncomeBdt: 432,
    profitText: '≈60%',
    validityText: '45 days',
    priceBdt: 12000,
    durationDays: 45,
    bandwidth: '100GB',
    capacityIncrease: '100GB',
    peakSpeed: '25 Mbps',
    maxDevices: '4 devices',
    supportedSystems: 'HTTPs / SOCKS5',
    tier: 'Family',
  },
  {
    id: 'pkg-cp-t3',
    code: 'CP-T3',
    name: 'CP-T3: Team',
    levelRange: 'LV.3–LV.6',
    minLevel: 3,
    taskTime: '≥4h',
    incomeLabel: 'Daily income',
    dailyYield: 1320,
    displayIncomeBdt: 1320,
    profitText: '≈70%',
    validityText: '45 days',
    priceBdt: 36000,
    durationDays: 45,
    bandwidth: '300GB',
    capacityIncrease: '300GB',
    peakSpeed: '50 Mbps',
    maxDevices: '8 devices',
    supportedSystems: 'HTTPs / SOCKS5',
    tier: 'Team',
  },
  {
    id: 'pkg-cp-t4',
    code: 'CP-T4',
    name: 'CP-T4: Regional',
    levelRange: 'LV.4–LV.6',
    minLevel: 4,
    taskTime: '≥4h',
    incomeLabel: 'Daily income',
    dailyYield: 2880,
    displayIncomeBdt: 2880,
    profitText: '≈80%',
    validityText: '45 days',
    priceBdt: 72000,
    durationDays: 45,
    bandwidth: '600GB',
    capacityIncrease: '600GB',
    peakSpeed: '100 Mbps',
    maxDevices: '16 devices',
    supportedSystems: 'HTTPs / SOCKS5',
    tier: 'Regional',
  },
  {
    id: 'pkg-cp-t5',
    code: 'CP-T5',
    name: 'CP-T5: Professional',
    levelRange: 'LV.5–LV.6',
    minLevel: 5,
    taskTime: '≥6h',
    incomeLabel: 'Daily income',
    dailyYield: 6000,
    displayIncomeBdt: 6000,
    profitText: '≈90%',
    validityText: '45 days',
    priceBdt: 144000,
    durationDays: 45,
    bandwidth: '1.2TB',
    capacityIncrease: '1.2TB',
    peakSpeed: '250 Mbps',
    maxDevices: '32 devices',
    supportedSystems: 'HTTPs / SOCKS5',
    tier: 'Professional',
  },
  {
    id: 'pkg-cp-t6',
    code: 'CP-T6',
    name: 'CP-T6: Enterprise',
    levelRange: 'LV.6',
    minLevel: 6,
    taskTime: '≥6h',
    incomeLabel: 'Daily income',
    dailyYield: 15960,
    displayIncomeBdt: 15960,
    profitText: '≈100%',
    validityText: '45 days',
    priceBdt: 360000,
    durationDays: 45,
    bandwidth: '3TB',
    capacityIncrease: '3TB',
    peakSpeed: '1 Gbps',
    maxDevices: '64 devices',
    supportedSystems: 'HTTPs / SOCKS5',
    tier: 'Enterprise',
  },
];

export const LEADER_REWARDS: LeaderEntry[] = [
  {
    rank: 2,
    name: 'Alexia',
    rewardBdt: 7200.0,
    initials: 'AL',
    avatarTone: 'photo-alexia',
  },
  {
    rank: 1,
    name: 'Annie',
    rewardBdt: 12000.0,
    initials: 'AN',
    avatarTone: 'photo-annie',
  },
  {
    rank: 3,
    name: 'Mia',
    rewardBdt: 3600.0,
    initials: 'MI',
    avatarTone: 'initials',
  },
];

export const SAMPLE_TEAM: TeamMember[] = [
  { username: 'rafiq_node', level: 1, joinedAt: '2026-12-10', contributionBdt: 170.0 },
  { username: 'nadia_p2p', level: 1, joinedAt: '2026-12-12', contributionBdt: 115.0 },
  { username: 'hasan_mesh', level: 2, joinedAt: '2026-12-14', contributionBdt: 50.0 },
];
