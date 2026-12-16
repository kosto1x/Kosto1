import { useEffect, useState, FormEvent, ChangeEvent } from 'react';
import {
  Bell,
  Box,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Contact,
  Copy,
  Download,
  Gift,
  Globe,
  Headphones,
  HelpCircle,
  Home,
  Link2,
  Lock,
  LogOut,
  MessageSquare,
  Minus,
  Plus,
  Power,
  Settings,
  ShieldCheck,
  Star,
  TrendingUp,
  Upload,
  User,
  Users,
  Volume2,
  Wallet,
  X,
} from 'lucide-react';
import { GnsLogo } from './GnsLogo';
import { HomeHeroBanner } from './HomeHeroBanner';
import { NodeEmblem } from './NodeEmblem';
import { PackageArtwork } from './PackageArtwork';
import { TeamView } from './TeamView';
import {
  PAYMENT_NETWORKS,
  PaymentNetworkId,
  PaymentNetworkLogo,
} from './PaymentNetworkLogos';
import {
  LEADER_REWARDS,
  NODE_PACKAGES,
  generateAuthenticatorKey,
  getNodeState,
  resetUserPassword,
  saveNodeState,
} from '../storage';
import { NodePackage, NodeState, UserAccount, WalletTransaction } from '../types';

interface DashboardViewProps {
  user: UserAccount;
  onSignOut: () => void;
}

type BottomTab = 'home' | 'packages' | 'node' | 'team' | 'profile';
type ProfileSubPage =
  | null
  | 'transactions'
  | 'invite'
  | 'kyc'
  | 'settings'
  | 'withdraw'
  | 'commissions';
type TxFilter = 'all' | 'deposit' | 'withdraw' | 'income';
type SettingsModalType = null | 'loginPass' | 'fundPass' | 'email' | 'withdrawAddr';
type InfoModalType =
  | null
  | 'announcement'
  | 'notifications'
  | 'about'
  | 'download'
  | 'support'
  | 'rewards'
  | 'wallet'
  | 'bindPrompt'
  | 'language';

function formatTxTime(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function DashboardView({ user, onSignOut }: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<BottomTab>('home');
  const [profileSubPage, setProfileSubPage] = useState<ProfileSubPage>(null);
  const [packagesSubTab, setPackagesSubTab] = useState<'packages' | 'soon'>('packages');
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [packageQty, setPackageQty] = useState(1);
  const [nodeScore, setNodeScore] = useState(24);
  const [txFilter, setTxFilter] = useState<TxFilter>('all');

  const [lang, setLang] = useState<'EN' | 'BN'>('EN');
  const [nodeState, setNodeState] = useState<NodeState>(() => getNodeState(user.username));
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);

  // Wallet modal state
  const [walletAction, setWalletAction] = useState<'deposit' | 'withdraw' | 'transfer'>('deposit');
  const [walletInput, setWalletInput] = useState('');
  const [walletMethod, setWalletMethod] = useState('bKash');
  const [walletError, setWalletError] = useState<string | null>(null);

  // KYC form state
  const [kycDocType, setKycDocType] = useState('ID Card');
  const [kycName, setKycName] = useState('');
  const [kycDocNumber, setKycDocNumber] = useState('');
  const [kycFrontPhoto, setKycFrontPhoto] = useState<string | null>(null);
  const [kycBackPhoto, setKycBackPhoto] = useState<string | null>(null);
  const [kycError, setKycError] = useState<string | null>(null);

  // Account settings sub-modal state
  const [settingsModal, setSettingsModal] = useState<SettingsModalType>(null);
  const [newPassInput, setNewPassInput] = useState('');
  const [fundPassInput, setFundPassInput] = useState('');
  const [totpCodeInput, setTotpCodeInput] = useState('');
  const [bindNetworkInput, setBindNetworkInput] = useState<PaymentNetworkId>('nagad');
  const [bindDropdownOpen, setBindDropdownOpen] = useState(false);
  const [withdrawAddrInput, setWithdrawAddrInput] = useState('');
  const [settingsError, setSettingsError] = useState<string | null>(null);

  // Full-screen Withdraw page state
  const [withdrawNetwork, setWithdrawNetwork] = useState<PaymentNetworkId>(
    () => nodeState.withdrawalNetwork ?? 'nagad'
  );
  const [networkDropdownOpen, setNetworkDropdownOpen] = useState(false);
  const [withdrawPageAddress, setWithdrawPageAddress] = useState(
    () => nodeState.withdrawalAddress ?? ''
  );
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawFundPass, setWithdrawFundPass] = useState('');
  const [withdrawAuthCode, setWithdrawAuthCode] = useState('');
  const [withdrawPageError, setWithdrawPageError] = useState<string | null>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [apkChecking, setApkChecking] = useState(false);
  const [apkReady, setApkReady] = useState<boolean | null>(null);

  useEffect(() => {
    document.title = 'GNS P2P';
  }, []);

  // Persist node state & live node income ticks when running
  useEffect(() => {
    if (!nodeState.nodeRunning) return;
    const activePkg =
      NODE_PACKAGES.find((p) => p.id === nodeState.activePackageId) ?? NODE_PACKAGES[0];
    const perTick = Math.max(0.01, Number((activePkg.dailyYield / 8640).toFixed(2)));

    const timer = window.setInterval(() => {
      setNodeState((prev) => {
        const next: NodeState = {
          ...prev,
          uptimeSeconds: prev.uptimeSeconds + 2,
          todayIncome: Number((prev.todayIncome + perTick).toFixed(2)),
          totalIncome: Number((prev.totalIncome + perTick).toFixed(2)),
          withdrawalWallet: Number((prev.withdrawalWallet + perTick).toFixed(2)),
        };
        saveNodeState(user.username, next);
        return next;
      });
      setNodeScore((prev) => {
        const options = [18, 19, 21, 24, 22];
        const nextIdx = (options.indexOf(prev) + 1) % options.length;
        return options[nextIdx];
      });
    }, 2000);

    return () => window.clearInterval(timer);
  }, [nodeState.nodeRunning, nodeState.activePackageId, user.username]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2200);
  };

  const updateNode = (next: NodeState) => {
    setNodeState(next);
    saveNodeState(user.username, next);
  };

  const toggleNode = () => {
    const nextRunning = !nodeState.nodeRunning;
    updateNode({ ...nodeState, nodeRunning: nextRunning });
    showToast(nextRunning ? 'Node started.' : 'Node stopped.');
  };

  const handleDownloadApk = async () => {
    setApkChecking(true);
    try {
      const res = await fetch('./GNS-P2P.apk', { method: 'HEAD', cache: 'no-store' });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      const contentLength = Number(res.headers.get('content-length') || '0');
      const isBinary =
        res.ok && !contentType.includes('text/html') && (contentLength === 0 || contentLength > 50000);
      setApkReady(isBinary);
      setInfoModal('download');
      if (isBinary) {
        const link = document.createElement('a');
        link.href = './GNS-P2P.apk';
        link.download = 'GNS-P2P.apk';
        document.body.appendChild(link);
        link.click();
        link.remove();
        showToast('Downloading GNS-P2P.apk...');
      }
    } catch {
      setApkReady(false);
      setInfoModal('download');
    } finally {
      setApkChecking(false);
    }
  };

  const handleActivatePackage = (pkg: NodePackage, qty = 1) => {
    const userLevel = user.level ?? 0;
    if (userLevel < pkg.minLevel) {
      showToast(`Requires ${pkg.levelRange} to activate ${pkg.code}`);
      return;
    }
    const totalCost = Number((pkg.priceBdt * qty).toFixed(2));
    if (totalCost > nodeState.depositWallet) {
      showToast(
        `Insufficient Deposit wallet. Need ${totalCost.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} BDT`
      );
      return;
    }
    const before = nodeState.depositWallet;
    const after = Number((before - totalCost).toFixed(2));
    const tx: WalletTransaction = {
      id: `TX-${Date.now().toString().slice(-4)}`,
      type: 'package',
      title: qty > 1 ? `Activated ${pkg.name} ×${qty}` : `Activated ${pkg.name}`,
      walletName: 'Deposit wallet',
      amountBdt: -totalCost,
      balanceBefore: before,
      balanceAfter: after,
      createdAt: formatTxTime(),
    };
    updateNode({
      ...nodeState,
      depositWallet: after,
      activePackageId: pkg.id,
      activePackageQty: qty,
      nodeRunning: true,
      transactions: [tx, ...nodeState.transactions],
    });
    showToast(`${pkg.name} activated`);
    setSelectedPackageId(null);
    setPackageQty(1);
    setActiveTab('node');
  };

  const handleWalletSubmit = (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(walletInput);
    if (!Number.isFinite(amt) || amt <= 0) {
      setWalletError('Enter a valid BDT amount.');
      return;
    }

    if (walletAction === 'deposit') {
      const before = nodeState.depositWallet;
      const after = Number((before + amt).toFixed(2));
      const tx: WalletTransaction = {
        id: `TX-${Date.now().toString().slice(-4)}`,
        type: 'deposit',
        title: `Deposit via ${walletMethod}`,
        walletName: 'Deposit wallet',
        amountBdt: amt,
        balanceBefore: before,
        balanceAfter: after,
        createdAt: formatTxTime(),
      };
      updateNode({
        ...nodeState,
        depositWallet: after,
        transactions: [tx, ...nodeState.transactions],
      });
      showToast(`Deposited ${amt.toLocaleString()} BDT`);
    } else if (walletAction === 'withdraw') {
      if (amt > nodeState.withdrawalWallet) {
        setWalletError('Insufficient Withdrawal wallet balance.');
        return;
      }
      const before = nodeState.withdrawalWallet;
      const after = Number((before - amt).toFixed(2));
      const tx: WalletTransaction = {
        id: `TX-${Date.now().toString().slice(-4)}`,
        type: 'withdraw',
        title: `Withdraw to ${walletMethod}`,
        walletName: 'Withdrawal wallet',
        amountBdt: -amt,
        balanceBefore: before,
        balanceAfter: after,
        createdAt: formatTxTime(),
      };
      updateNode({
        ...nodeState,
        withdrawalWallet: after,
        transactions: [tx, ...nodeState.transactions],
      });
      showToast(`Withdrew ${amt.toLocaleString()} BDT`);
    } else {
      if (amt > nodeState.withdrawalWallet) {
        setWalletError('Insufficient Withdrawal wallet balance to transfer.');
        return;
      }
      const before = nodeState.depositWallet;
      const after = Number((before + amt).toFixed(2));
      const tx: WalletTransaction = {
        id: `TX-${Date.now().toString().slice(-4)}`,
        type: 'transfer',
        title: 'Transfer to Deposit wallet',
        walletName: 'Deposit wallet',
        amountBdt: amt,
        balanceBefore: before,
        balanceAfter: after,
        createdAt: formatTxTime(),
      };
      updateNode({
        ...nodeState,
        withdrawalWallet: Number((nodeState.withdrawalWallet - amt).toFixed(2)),
        depositWallet: after,
        transactions: [tx, ...nodeState.transactions],
      });
      showToast(`Transferred ${amt.toLocaleString()} BDT`);
    }

    setWalletInput('');
    setWalletError(null);
    setInfoModal(null);
  };

  const handlePhotoUpload = (
    e: ChangeEvent<HTMLInputElement>,
    side: 'front' | 'back'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (side === 'front') setKycFrontPhoto(reader.result);
        else setKycBackPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleKycSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!kycName.trim()) {
      setKycError('Enter the name on your document.');
      return;
    }
    if (kycDocNumber.trim().length < 5) {
      setKycError('Enter a valid document number.');
      return;
    }
    updateNode({
      ...nodeState,
      kycStatus: 'pending',
      kycDocType,
      kycFullName: kycName.trim(),
      kycDocNumber: kycDocNumber.trim(),
    });
    setKycError(null);
    showToast('Documents submitted for review');
  };

  const handleSettingsSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSettingsError(null);

    if (settingsModal === 'loginPass') {
      const res = resetUserPassword(user.username, newPassInput);
      if (!res.ok) {
        setSettingsError(res.error);
        return;
      }
      setNewPassInput('');
      setSettingsModal(null);
      showToast('Login password updated');
    } else if (settingsModal === 'fundPass') {
      if (fundPassInput.trim().length < 6) {
        setSettingsError('Fund password must be at least 6 characters.');
        return;
      }
      updateNode({ ...nodeState, fundPassword: fundPassInput.trim() });
      setFundPassInput('');
      setSettingsModal(null);
      showToast('Fund password updated');
    } else if (settingsModal === 'email') {
      if (!/^\d{6}$/.test(totpCodeInput.trim())) {
        setSettingsError('Please enter a valid 6-digit verification code.');
        return;
      }
      updateNode({ ...nodeState, authenticatorLinked: true });
      setTotpCodeInput('');
      setSettingsModal(null);
      showToast('Google Authenticator linked');
    } else if (settingsModal === 'withdrawAddr') {
      if (withdrawAddrInput.trim().length < 6) {
        setSettingsError('Enter a valid BDT wallet or bank account number.');
        return;
      }
      const cleanAddr = withdrawAddrInput.trim();
      updateNode({
        ...nodeState,
        withdrawalNetwork: bindNetworkInput,
        withdrawalAddress: cleanAddr,
      });
      setWithdrawNetwork(bindNetworkInput);
      setWithdrawPageAddress(cleanAddr);
      setWithdrawAddrInput('');
      setSettingsModal(null);
      showToast('Withdrawal address bound');
    }
  };

  const handleBindFromWithdrawGate = (e: FormEvent) => {
    e.preventDefault();
    if (withdrawAddrInput.trim().length < 6) {
      setSettingsError('Enter a valid BDT wallet or bank account number.');
      return;
    }
    const cleanAddr = withdrawAddrInput.trim();
    updateNode({
      ...nodeState,
      withdrawalNetwork: bindNetworkInput,
      withdrawalAddress: cleanAddr,
    });
    setWithdrawNetwork(bindNetworkInput);
    setWithdrawPageAddress(cleanAddr);
    setWithdrawAmount('');
    setWithdrawFundPass('');
    setWithdrawAuthCode('');
    setWithdrawPageError(null);
    setNetworkDropdownOpen(false);
    setWithdrawAddrInput('');
    setSettingsError(null);
    setInfoModal(null);
    setProfileSubPage('withdraw');
    showToast('Withdrawal address bound');
  };

  const handleWithdrawPageSubmit = (e: FormEvent) => {
    e.preventDefault();
    setWithdrawPageError(null);

    if (withdrawPageAddress.trim().length < 6) {
      setWithdrawPageError('Enter a valid withdrawal address.');
      return;
    }

    const amt = Number(withdrawAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setWithdrawPageError('Enter a valid BDT withdrawal amount.');
      return;
    }
    if (amt < 2000) {
      setWithdrawPageError('Minimum withdrawal is 2,000 BDT.');
      return;
    }
    if (amt > nodeState.withdrawalWallet) {
      setWithdrawPageError('Insufficient Withdrawal wallet balance.');
      return;
    }
    if (!withdrawFundPass.trim()) {
      setWithdrawPageError('Please enter your fund password.');
      return;
    }
    if (nodeState.fundPassword && withdrawFundPass.trim() !== nodeState.fundPassword) {
      setWithdrawPageError('Incorrect fund password.');
      return;
    }
    if (!/^\d{6}$/.test(withdrawAuthCode.trim())) {
      setWithdrawPageError('Enter a valid 6-digit authenticator code.');
      return;
    }

    const selectedNetLabel =
      PAYMENT_NETWORKS.find((n) => n.id === withdrawNetwork)?.label ?? 'BDT Wallet';
    const before = nodeState.withdrawalWallet;
    const after = Number((before - amt).toFixed(2));
    const tx: WalletTransaction = {
      id: `TX-${Date.now().toString().slice(-4)}`,
      type: 'withdraw',
      title: `Withdraw via ${selectedNetLabel}`,
      walletName: 'Withdrawal wallet',
      amountBdt: -amt,
      balanceBefore: before,
      balanceAfter: after,
      createdAt: formatTxTime(),
    };

    updateNode({
      ...nodeState,
      withdrawalNetwork: withdrawNetwork,
      withdrawalAddress: withdrawPageAddress.trim(),
      withdrawalWallet: after,
      transactions: [tx, ...nodeState.transactions],
    });

    setWithdrawAmount('');
    setWithdrawFundPass('');
    setWithdrawAuthCode('');
    showToast('Withdrawal request submitted');
    setProfileSubPage(null);
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast(`${label} copied`);
  };

  const activePackage =
    NODE_PACKAGES.find((p) => p.id === nodeState.activePackageId) ?? NODE_PACKAGES[0];

  const formatUptime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const displayInitials = user.username.slice(0, 2).toUpperCase();
  const displayName = user.username.charAt(0).toUpperCase() + user.username.slice(1);
  const totalWalletBalance =
    nodeState.depositWallet + nodeState.pendingWallet + nodeState.withdrawalWallet;

  const filteredTransactions = nodeState.transactions.filter((tx) => {
    if (txFilter === 'all') return true;
    if (txFilter === 'deposit') return tx.type === 'deposit' || tx.type === 'transfer';
    if (txFilter === 'withdraw') return tx.type === 'withdraw' || tx.type === 'package';
    return tx.type === 'node';
  });

  // Full-screen Sub-pages (KYC verification, Account settings, Transactions, Invite link)
  if (activeTab === 'profile' && profileSubPage === 'kyc') {
    return (
      <div className="min-h-dvh bg-white text-[#181A1F]">
        {toastMsg && (
          <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#181A1F] text-white text-[13px] font-medium px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
            {toastMsg}
          </div>
        )}

        <header className="sticky top-0 z-30 bg-white border-b border-[#F1F3F5]">
          <div className="max-w-[560px] mx-auto px-3 h-[54px] flex items-center relative">
            <button
              type="button"
              onClick={() => setProfileSubPage(null)}
              aria-label="Back to Profile"
              className="w-10 h-10 flex items-center justify-center text-[#181A1F] hover:bg-[#F5F7F8] rounded-full cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2} />
            </button>
            <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold text-[#181A1F]">
              KYC verification
            </h1>
          </div>
        </header>

        <main className="max-w-[560px] mx-auto px-4 pt-5 pb-10">
          {nodeState.kycStatus !== 'unverified' ? (
            <div className="mt-6 rounded-[14px] border border-[#E6E8EC] bg-white p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#E8F8EE] text-[#169C4E] mx-auto flex items-center justify-center">
                <Check className="w-6 h-6" strokeWidth={2.2} />
              </div>
              <h2 className="text-[18px] font-semibold text-[#181A1F]">
                {nodeState.kycStatus === 'verified' ? 'Verification Approved' : 'Documents Under Review'}
              </h2>
              <p className="text-[13.5px] text-[#7D8490]">
                {nodeState.kycDocType || 'ID Card'} · {nodeState.kycFullName || user.username}
              </p>
              <button
                type="button"
                onClick={() => updateNode({ ...nodeState, kycStatus: 'unverified' })}
                className="mt-2 px-4 py-2 rounded-[9px] border border-[#E2E5EA] text-[13.5px] font-medium text-[#3B4049] hover:bg-[#F9FAFB] cursor-pointer"
              >
                Resubmit documents
              </button>
            </div>
          ) : (
            <form onSubmit={handleKycSubmit} className="space-y-4">
              {/* Document type */}
              <div>
                <label className="block text-[13.5px] text-[#3B4049] mb-1.5">
                  Document type
                </label>
                <div className="relative">
                  <select
                    value={kycDocType}
                    onChange={(e) => setKycDocType(e.target.value)}
                    className="w-full h-[46px] px-3.5 pr-9 bg-white border border-[#E6E8EC] rounded-[10px] text-[15px] text-[#181A1F] appearance-none focus:outline-none focus:border-[#1EB563] cursor-pointer"
                  >
                    <option value="ID Card">ID Card</option>
                    <option value="Passport">Passport</option>
                    <option value="Driving License">Driving License</option>
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-[#6B7280] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.75}
                  />
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-[13.5px] text-[#3B4049] mb-1.5">Name</label>
                <input
                  type="text"
                  value={kycName}
                  onChange={(e) => {
                    setKycName(e.target.value);
                    setKycError(null);
                  }}
                  placeholder="Enter the name on your document"
                  className="w-full h-[46px] px-3.5 bg-white border border-[#E6E8EC] rounded-[10px] text-[15px] text-[#181A1F] placeholder:text-[#7D8490] focus:outline-none focus:border-[#1EB563]"
                />
              </div>

              {/* Document number */}
              <div>
                <label className="block text-[13.5px] text-[#3B4049] mb-1.5">
                  Document number
                </label>
                <input
                  type="text"
                  value={kycDocNumber}
                  onChange={(e) => {
                    setKycDocNumber(e.target.value);
                    setKycError(null);
                  }}
                  placeholder="Enter your document number"
                  className="w-full h-[46px] px-3.5 bg-white border border-[#E6E8EC] rounded-[10px] text-[15px] text-[#181A1F] placeholder:text-[#7D8490] focus:outline-none focus:border-[#1EB563]"
                />
              </div>

              {/* Upload front photo */}
              <div>
                <label className="block text-[13.5px] text-[#3B4049] mb-1.5">
                  Upload front photo
                </label>
                <label className="w-full h-[118px] rounded-[12px] border-[1.5px] border-dashed border-[#D6DAE1] bg-white hover:bg-[#FAFAFA] flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, 'front')}
                    className="sr-only"
                  />
                  {kycFrontPhoto ? (
                    <img
                      src={kycFrontPhoto}
                      alt="Document front"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-[#1EB563]" strokeWidth={1.8} />
                      <span className="mt-2 text-[13px] text-[#8C929C]">
                        Upload front photo
                      </span>
                    </>
                  )}
                </label>
              </div>

              {/* Upload back photo */}
              <div>
                <label className="block text-[13.5px] text-[#3B4049] mb-1.5">
                  Upload back photo
                </label>
                <label className="w-full h-[118px] rounded-[12px] border-[1.5px] border-dashed border-[#D6DAE1] bg-white hover:bg-[#FAFAFA] flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, 'back')}
                    className="sr-only"
                  />
                  {kycBackPhoto ? (
                    <img
                      src={kycBackPhoto}
                      alt="Document back"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-[#1EB563]" strokeWidth={1.8} />
                      <span className="mt-2 text-[13px] text-[#8C929C]">
                        Upload back photo
                      </span>
                    </>
                  )}
                </label>
              </div>

              {kycError && <p className="text-[13px] text-red-600">{kycError}</p>}

              <div className="pt-1">
                <button
                  type="submit"
                  className="w-full h-[48px] rounded-[10px] bg-gradient-to-r from-[#2EC473] to-[#23B467] hover:from-[#26B869] hover:to-[#1CA65C] active:scale-[0.99] text-white text-[15.5px] font-medium transition-all cursor-pointer"
                >
                  Submit
                </button>
              </div>

              <p className="text-center text-[12px] text-[#8C929C] pt-0.5">
                Your documents will be reviewed after submission
              </p>
            </form>
          )}
        </main>
      </div>
    );
  }

  if (activeTab === 'profile' && profileSubPage === 'settings') {
    return (
      <div className="min-h-dvh bg-white text-[#181A1F]">
        {toastMsg && (
          <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#181A1F] text-white text-[13px] font-medium px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
            {toastMsg}
          </div>
        )}

        <header className="sticky top-0 z-30 bg-white border-b border-[#F1F3F5]">
          <div className="max-w-[560px] mx-auto px-3 h-[54px] flex items-center relative">
            <button
              type="button"
              onClick={() => setProfileSubPage(null)}
              aria-label="Back to Profile"
              className="w-10 h-10 flex items-center justify-center text-[#181A1F] hover:bg-[#F5F7F8] rounded-full cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2} />
            </button>
            <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold text-[#181A1F]">
              Account settings
            </h1>
          </div>
        </header>

        <main className="max-w-[560px] mx-auto px-4 pt-3 pb-10">
          <div className="divide-y divide-[#F1F3F5] border-t border-b border-[#F1F3F5]">
            <button
              type="button"
              onClick={() => {
                setSettingsError(null);
                setNewPassInput('');
                setSettingsModal('loginPass');
              }}
              className="w-full py-4 px-1 flex items-center justify-between text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <Lock className="w-[19px] h-[19px] text-[#6B7280]" strokeWidth={1.65} />
                <span className="text-[15px] text-[#181A1F]">Change login password</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9CA3AF]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => {
                setSettingsError(null);
                setFundPassInput('');
                setSettingsModal('fundPass');
              }}
              className="w-full py-4 px-1 flex items-center justify-between text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <Wallet className="w-[19px] h-[19px] text-[#6B7280]" strokeWidth={1.65} />
                <span className="text-[15px] text-[#181A1F]">Change fund password</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9CA3AF]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => {
                setSettingsError(null);
                setTotpCodeInput('');
                setSettingsModal('email');
              }}
              className="w-full py-4 px-1 flex items-center justify-between text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <HelpCircle className="w-[19px] h-[19px] text-[#6B7280]" strokeWidth={1.65} />
                <span className="text-[15px] text-[#181A1F]">Change email</span>
              </div>
              <div className="flex items-center gap-2">
                {nodeState.authenticatorLinked && (
                  <span className="text-[12px] font-medium text-[#169C4E]">Linked</span>
                )}
                <ChevronRight className="w-4 h-4 text-[#9CA3AF]" strokeWidth={1.75} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSettingsError(null);
                setBindNetworkInput(nodeState.withdrawalNetwork ?? 'nagad');
                setBindDropdownOpen(false);
                setWithdrawAddrInput(nodeState.withdrawalAddress ?? '');
                setSettingsModal('withdrawAddr');
              }}
              className="w-full py-4 px-1 flex items-center justify-between text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <Link2 className="w-[19px] h-[19px] text-[#6B7280]" strokeWidth={1.65} />
                <span className="text-[15px] text-[#181A1F]">Bind withdrawal address</span>
              </div>
              <div className="flex items-center gap-2">
                {nodeState.withdrawalAddress && (
                  <span className="text-[12px] font-medium text-[#169C4E]">Bound</span>
                )}
                <ChevronRight className="w-4 h-4 text-[#9CA3AF]" strokeWidth={1.75} />
              </div>
            </button>

            {/* Notifications Switch Row */}
            <div className="w-full py-3.5 px-1 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <Bell className="w-[19px] h-[19px] text-[#6B7280]" strokeWidth={1.65} />
                <span className="text-[15px] text-[#181A1F]">Notifications</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={nodeState.notificationsEnabled}
                aria-label="Toggle notifications"
                onClick={() => {
                  const nextVal = !nodeState.notificationsEnabled;
                  updateNode({ ...nodeState, notificationsEnabled: nextVal });
                  showToast(nextVal ? 'Notifications enabled' : 'Notifications muted');
                }}
                className={`relative w-[46px] h-[26px] rounded-full transition-colors cursor-pointer ${
                  nodeState.notificationsEnabled ? 'bg-[#1EB563]' : 'bg-[#D1D5DB]'
                }`}
              >
                <span
                  className={`absolute top-[2px] left-[2px] w-[22px] h-[22px] rounded-full bg-white shadow-sm transition-transform ${
                    nodeState.notificationsEnabled ? 'translate-x-[20px]' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </main>

        {/* Link Google Authenticator Modal (triggered from Change email) */}
        {settingsModal === 'email' && (
          <div
            className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-5"
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-white rounded-[16px] w-full max-w-[360px] px-5 pt-6 pb-5 shadow-xl">
              <div className="w-12 h-12 rounded-full bg-[#22BA68] text-white mx-auto flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" strokeWidth={2} />
              </div>

              <h3 className="mt-4 text-[19px] font-bold text-[#181A1F] text-center">
                Link Google Authenticator
              </h3>
              <p className="mt-2 text-[12.5px] leading-[1.45] text-[#838A96] text-center">
                Copy the key below. In Google Authenticator, tap &quot;+&quot;, choose &quot;Enter
                a setup key&quot;, then paste the key and account label shown below.
              </p>

              <form onSubmit={handleSettingsSubmit} className="mt-4 space-y-3.5">
                {/* Authenticator key */}
                <div>
                  <div className="text-[12px] text-[#7D8490] mb-1.5">Authenticator key</div>
                  <div className="flex items-stretch gap-2.5">
                    <div className="flex-1 bg-[#EFFAF3] rounded-[10px] px-3 py-2.5 text-[13px] tracking-[0.06em] text-[#21A65E] break-all leading-[1.35] flex items-center">
                      {nodeState.authenticatorKey || generateAuthenticatorKey(user.username)}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          nodeState.authenticatorKey || generateAuthenticatorKey(user.username),
                          'Authenticator key'
                        )
                      }
                      className="px-4 rounded-[8px] border border-[#E2E5EA] bg-white hover:bg-[#F9FAFB] text-[13.5px] font-medium text-[#181A1F] shrink-0 cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                {/* Account label */}
                <div>
                  <div className="text-[12px] text-[#7D8490] mb-1.5">Account label</div>
                  <div className="flex items-stretch gap-2.5">
                    <div className="flex-1 bg-[#EFFAF3] rounded-[10px] px-3 py-2.5 text-[13px] tracking-[0.03em] text-[#21A65E] truncate flex items-center">
                      {`GNS P2P: ${displayName}`}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(`GNS P2P: ${displayName}`, 'Account label')}
                      className="px-4 rounded-[8px] border border-[#E2E5EA] bg-white hover:bg-[#F9FAFB] text-[13.5px] font-medium text-[#181A1F] shrink-0 cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                {/* 6-digit code */}
                <div>
                  <label className="block text-[13px] font-medium text-[#181A1F] mb-1.5">
                    6-digit code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={totpCodeInput}
                    onChange={(e) => {
                      setTotpCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setSettingsError(null);
                    }}
                    placeholder="Enter verification code"
                    className="w-full h-[46px] px-3.5 bg-white border border-[#D6DAE1] rounded-[10px] text-[15px] text-[#181A1F] placeholder:text-[#8C929C] focus:outline-none focus:border-[#22BA68]"
                  />
                </div>

                {settingsError && <p className="text-[12.5px] text-red-600">{settingsError}</p>}

                <div className="pt-1.5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSettingsModal(null)}
                    className="h-[44px] rounded-[10px] bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#181A1F] text-[14.5px] font-medium transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="h-[44px] rounded-[10px] bg-[#22BA68] hover:bg-[#1BA55B] text-white text-[14.5px] font-medium transition-colors cursor-pointer"
                  >
                    Link and continue
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Other Account settings sub-action bottom sheet */}
        {settingsModal && settingsModal !== 'email' && (
          <div
            className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center sm:p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-white rounded-t-[20px] sm:rounded-[16px] w-full sm:max-w-[400px] p-5 shadow-xl">
              <div className="w-9 h-1 bg-[#E5E7EB] rounded-full mx-auto mb-3.5 sm:hidden" />
              <div className="flex items-center justify-between pb-3 border-b border-[#EBEDF0]">
                <h3 className="text-[16.5px] font-semibold text-[#181A1F]">
                  {settingsModal === 'loginPass' && 'Change login password'}
                  {settingsModal === 'fundPass' && 'Change fund password'}
                  {settingsModal === 'withdrawAddr' && 'Bind withdrawal address'}
                </h3>
                <button
                  type="button"
                  onClick={() => setSettingsModal(null)}
                  aria-label="Close"
                  className="w-8 h-8 flex items-center justify-center text-[#6B7280] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSettingsSubmit} className="mt-4 space-y-4">
                {settingsModal === 'loginPass' && (
                  <div>
                    <label className="block text-[13px] font-medium text-[#3B4049] mb-1.5">
                      New login password
                    </label>
                    <input
                      type="password"
                      value={newPassInput}
                      onChange={(e) => {
                        setNewPassInput(e.target.value);
                        setSettingsError(null);
                      }}
                      placeholder="At least 8 characters"
                      className="w-full h-[46px] px-3.5 border border-[#E2E5EA] rounded-[10px] text-[15px] focus:outline-none focus:border-[#1EB563]"
                    />
                  </div>
                )}

                {settingsModal === 'fundPass' && (
                  <div>
                    <label className="block text-[13px] font-medium text-[#3B4049] mb-1.5">
                      New fund password
                    </label>
                    <input
                      type="password"
                      value={fundPassInput}
                      onChange={(e) => {
                        setFundPassInput(e.target.value);
                        setSettingsError(null);
                      }}
                      placeholder="At least 6 characters"
                      className="w-full h-[46px] px-3.5 border border-[#E2E5EA] rounded-[10px] text-[15px] focus:outline-none focus:border-[#1EB563]"
                    />
                  </div>
                )}

                {settingsModal === 'withdrawAddr' && (
                  <div className="space-y-3.5">
                    <div className="relative">
                      <label className="block text-[13px] font-medium text-[#3B4049] mb-1.5">
                        Select network
                      </label>
                      <button
                        type="button"
                        onClick={() => setBindDropdownOpen((prev) => !prev)}
                        className="w-full h-[46px] px-3.5 bg-white border border-[#22BA68] rounded-[10px] flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <PaymentNetworkLogo network={bindNetworkInput} className="w-6 h-6" />
                          <span className="text-[14.5px] text-[#181A1F] truncate">
                            {PAYMENT_NETWORKS.find((n) => n.id === bindNetworkInput)?.label}
                          </span>
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#6B7280] shrink-0 transition-transform ${
                            bindDropdownOpen ? 'rotate-180' : ''
                          }`}
                          strokeWidth={1.75}
                        />
                      </button>

                      {bindDropdownOpen && (
                        <div className="absolute left-0 right-0 mt-1.5 z-40 bg-white border border-[#E2E5EA] rounded-[12px] shadow-lg overflow-hidden divide-y divide-[#F3F4F6]">
                          {PAYMENT_NETWORKS.map((net) => {
                            const selected = bindNetworkInput === net.id;
                            return (
                              <button
                                key={net.id}
                                type="button"
                                onClick={() => {
                                  setBindNetworkInput(net.id);
                                  setBindDropdownOpen(false);
                                }}
                                className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                                  selected ? 'bg-[#EFFAF3]' : 'hover:bg-[#F9FAFB]'
                                }`}
                              >
                                <span className="flex items-center gap-2.5">
                                  <PaymentNetworkLogo network={net.id} className="w-6 h-6" />
                                  <span className="text-[14px] font-medium text-[#181A1F]">
                                    {net.label}
                                  </span>
                                </span>
                                {selected && (
                                  <Check className="w-4 h-4 text-[#1EB563]" strokeWidth={2.2} />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#3B4049] mb-1.5">
                        Withdrawal address
                      </label>
                      <input
                        type="text"
                        value={withdrawAddrInput}
                        onChange={(e) => {
                          setWithdrawAddrInput(e.target.value);
                          setSettingsError(null);
                        }}
                        placeholder={
                          PAYMENT_NETWORKS.find((n) => n.id === bindNetworkInput)?.placeholder ??
                          '017XXXXXXXX'
                        }
                        className="w-full h-[46px] px-3.5 border border-[#E2E5EA] rounded-[10px] text-[15px] focus:outline-none focus:border-[#22BA68]"
                      />
                    </div>
                  </div>
                )}

                {settingsError && <p className="text-[13px] text-red-600">{settingsError}</p>}

                <button
                  type="submit"
                  className="w-full h-[46px] rounded-[10px] bg-[#1EB563] text-white font-semibold text-[15px] cursor-pointer"
                >
                  Save
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Full-screen Withdraw page matching screenshots (opened after address is bound)
  if (activeTab === 'profile' && profileSubPage === 'withdraw') {
    const selectedNet =
      PAYMENT_NETWORKS.find((n) => n.id === withdrawNetwork) ?? PAYMENT_NETWORKS[0];

    return (
      <div className="min-h-dvh bg-white text-[#181A1F]">
        {toastMsg && (
          <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#181A1F] text-white text-[13px] font-medium px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
            {toastMsg}
          </div>
        )}

        <header className="sticky top-0 z-30 bg-white border-b border-[#F1F3F5]">
          <div className="max-w-[560px] mx-auto px-3 h-[54px] flex items-center relative">
            <button
              type="button"
              onClick={() => {
                setNetworkDropdownOpen(false);
                setProfileSubPage(null);
              }}
              aria-label="Back to Profile"
              className="w-10 h-10 flex items-center justify-center text-[#181A1F] hover:bg-[#F5F7F8] rounded-full cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2} />
            </button>
            <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold text-[#181A1F]">
              Withdraw
            </h1>
          </div>
        </header>

        <main className="max-w-[560px] mx-auto px-4 pt-4 pb-10">
          {/* Withdrawal wallet green gradient card in BDT */}
          <div className="rounded-[14px] px-5 py-5 text-white bg-gradient-to-r from-[#28BF6E] via-[#34CB7A] to-[#4AD48B] shadow-[0_2px_10px_rgba(34,197,94,0.16)]">
            <div className="text-[13px] font-medium text-white/95">Withdrawal wallet</div>
            <div className="mt-1.5 flex items-baseline gap-1">
              <span className="text-[14px] font-semibold text-white/95">BDT</span>
              <span className="text-[30px] font-bold tabular-nums leading-none">
                {nodeState.withdrawalWallet.toFixed(2)}
              </span>
            </div>
          </div>

          <form onSubmit={handleWithdrawPageSubmit} className="mt-4 space-y-4">
            {/* Select network custom dropdown with Nagad, bKash, Rocket, Bank + logos */}
            <div className="relative">
              <label className="block text-[13.5px] text-[#3B4049] mb-1.5">
                Select network
              </label>
              <button
                type="button"
                onClick={() => setNetworkDropdownOpen((prev) => !prev)}
                className="w-full h-[48px] px-3.5 bg-white border border-[#22BA68] rounded-[10px] flex items-center justify-between text-left cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <PaymentNetworkLogo network={selectedNet.id} className="w-6 h-6" />
                  <span className="text-[15px] text-[#181A1F] truncate">
                    {selectedNet.label}
                  </span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#6B7280] shrink-0 transition-transform ${
                    networkDropdownOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.75}
                />
              </button>

              {networkDropdownOpen && (
                <div className="absolute left-0 right-0 mt-1.5 z-40 bg-white border border-[#E2E5EA] rounded-[12px] shadow-lg overflow-hidden divide-y divide-[#F3F4F6]">
                  {PAYMENT_NETWORKS.map((net) => {
                    const isSelected = net.id === withdrawNetwork;
                    return (
                      <button
                        key={net.id}
                        type="button"
                        onClick={() => {
                          setWithdrawNetwork(net.id);
                          setNetworkDropdownOpen(false);
                        }}
                        className={`w-full px-3.5 py-3 flex items-center justify-between text-left transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#EFFAF3]' : 'hover:bg-[#F9FAFB]'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <PaymentNetworkLogo network={net.id} className="w-7 h-7" />
                          <span className="text-[14.5px] font-medium text-[#181A1F]">
                            {net.label}
                          </span>
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-[#1EB563]" strokeWidth={2.2} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Withdrawal address */}
            <div>
              <label className="block text-[13.5px] text-[#3B4049] mb-1.5">
                Withdrawal address
              </label>
              <input
                type="text"
                value={withdrawPageAddress}
                onChange={(e) => {
                  setWithdrawPageAddress(e.target.value);
                  setWithdrawPageError(null);
                }}
                placeholder={selectedNet.placeholder}
                className="w-full h-[46px] px-3.5 bg-white border border-[#E6E8EC] rounded-[10px] text-[15px] text-[#181A1F] placeholder:text-[#7D8490] focus:outline-none focus:border-[#22BA68]"
              />
            </div>

            {/* Withdrawal amount + MAX button */}
            <div>
              <label className="block text-[13.5px] text-[#3B4049] mb-1.5">
                Withdrawal amount
              </label>
              <div className="flex items-stretch h-[46px] bg-white border border-[#E6E8EC] rounded-[10px] overflow-hidden focus-within:border-[#22BA68]">
                <input
                  type="number"
                  step="any"
                  value={withdrawAmount}
                  onChange={(e) => {
                    setWithdrawAmount(e.target.value);
                    setWithdrawPageError(null);
                  }}
                  placeholder="0.00"
                  className="flex-1 min-w-0 px-3.5 text-[15px] text-[#181A1F] placeholder:text-[#7D8490] focus:outline-none bg-transparent"
                />
                <button
                  type="button"
                  onClick={() => {
                    setWithdrawAmount(nodeState.withdrawalWallet.toFixed(2));
                    setWithdrawPageError(null);
                  }}
                  className="px-5 bg-[#22BA68] hover:bg-[#1BA55B] text-white text-[13.5px] font-semibold tracking-wide shrink-0 transition-colors cursor-pointer"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Fee Breakdown Box in BDT */}
            <div className="rounded-[12px] bg-[#F7F8FA] px-4 py-3.5 space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-[#5B626E]">Minimum withdrawal</span>
                <span className="font-semibold text-[#181A1F] tabular-nums">2,000 BDT</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5B626E]">Withdrawal fee</span>
                <span className="font-semibold text-[#181A1F] tabular-nums">5%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5B626E]">Network fee</span>
                <span className="font-semibold text-[#181A1F] tabular-nums">20 BDT</span>
              </div>
            </div>

            {/* Fund password */}
            <div>
              <label className="block text-[13.5px] text-[#3B4049] mb-1.5">
                Fund password
              </label>
              <input
                type="password"
                value={withdrawFundPass}
                onChange={(e) => {
                  setWithdrawFundPass(e.target.value);
                  setWithdrawPageError(null);
                }}
                placeholder="Enter fund password"
                className="w-full h-[46px] px-3.5 bg-white border border-[#E6E8EC] rounded-[10px] text-[15px] text-[#181A1F] placeholder:text-[#7D8490] focus:outline-none focus:border-[#22BA68]"
              />
            </div>

            {/* Authenticator code */}
            <div>
              <label className="block text-[13.5px] text-[#3B4049] mb-1.5">
                Authenticator code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={withdrawAuthCode}
                onChange={(e) => {
                  setWithdrawAuthCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setWithdrawPageError(null);
                }}
                placeholder="6-digit code"
                className="w-full h-[46px] px-3.5 bg-white border border-[#E6E8EC] rounded-[10px] text-[15px] text-[#181A1F] placeholder:text-[#7D8490] focus:outline-none focus:border-[#22BA68]"
              />
            </div>

            {withdrawPageError && (
              <p className="text-[13px] text-red-600">{withdrawPageError}</p>
            )}

            <button
              type="submit"
              className="w-full h-[48px] rounded-[10px] bg-gradient-to-r from-[#2EC473] to-[#23B467] hover:from-[#26B869] hover:to-[#1CA65C] active:scale-[0.99] text-white text-[15.5px] font-medium transition-all cursor-pointer"
            >
              Submit withdrawal
            </button>
          </form>

          {/* Withdrawal rules box */}
          <div className="mt-4 rounded-[12px] bg-[#F7F8FA] px-4 py-3.5 text-[12.5px] text-[#7D8490] space-y-1.5">
            <div className="font-semibold text-[#181A1F]">Withdrawal rules:</div>
            <p>Withdrawals are processed within 12–72 hours.</p>
            <p>Check the withdrawal address, asset and network carefully.</p>
          </div>
        </main>
      </div>
    );
  }

  if (profileSubPage === 'commissions') {
    const commissionRules = [
      { gen: '1', rate: '6%' },
      { gen: '2', rate: '2%' },
      { gen: '3', rate: '1%' },
    ];
    const pkgCols = ['CP-T0', 'CP-T1', 'CP-T2', 'CP-T3', 'CP-T4', 'CP-T5', 'CP-T6'];
    const genRows = [
      { key: 'a', label: 'A-level members', isTotal: false },
      { key: 'b', label: 'B-level members', isTotal: false },
      { key: 'c', label: 'C-level members', isTotal: false },
      { key: 'total', label: 'Total', isTotal: true },
    ];

    return (
      <div className="min-h-dvh bg-white text-[#181A1F]">
        <header className="sticky top-0 z-30 bg-white border-b border-[#F1F3F5]">
          <div className="max-w-[560px] mx-auto px-3 h-[54px] flex items-center relative">
            <button
              type="button"
              onClick={() => setProfileSubPage(null)}
              aria-label="Back to Team"
              className="w-10 h-10 flex items-center justify-center text-[#181A1F] hover:bg-[#F5F7F8] rounded-full cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2} />
            </button>
            <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold text-[#181A1F]">
              Team commissions
            </h1>
          </div>
        </header>

        <main className="max-w-[560px] mx-auto px-4 pt-4 pb-10 space-y-5">
          {/* Commission rules */}
          <div>
            <h2 className="text-[21px] font-bold text-[#1E9E56] leading-tight mb-2.5">
              Commission rules
            </h2>
            <div className="rounded-[12px] border-[1.2px] border-[#42BE78] bg-[#EEFBF3] grid grid-cols-3 divide-x divide-[#8ADBA9] overflow-hidden">
              {commissionRules.map((item) => (
                <div key={item.gen} className="py-3.5 px-2 text-center">
                  <div className="text-[12px] text-[#7D8490] leading-tight tabular-nums">
                    {item.gen}
                  </div>
                  <div className="mt-1.5 text-[12px] text-[#7D8490] leading-tight">
                    gen
                  </div>
                  <div className="mt-2 text-[18px] font-bold text-[#1E9E56] leading-none tabular-nums">
                    {item.rate}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Packages held by members within three generations */}
          <div>
            <h2 className="text-[21px] font-bold text-[#1E9E56] leading-[1.22] mb-3">
              Packages held by members within three generations
            </h2>
            <div className="rounded-[14px] border-[1.2px] border-[#42BE78] bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[440px] border-collapse text-[11.5px]">
                  <thead>
                    <tr className="bg-[#D0F5DD] text-[#1E9E56] border-b border-[#63CB8D]">
                      <th className="py-2.5 pl-3 pr-2 text-left font-medium w-[132px]" />
                      {pkgCols.map((col) => (
                        <th key={col} className="py-2.5 px-1.5 text-center font-medium tabular-nums">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#98DFB2]">
                    {genRows.map((row) => (
                      <tr key={row.key} className="bg-white">
                        <td className="py-3 pl-3 pr-2 text-[#6B7280] font-normal whitespace-nowrap">
                          <span className="inline-flex items-center gap-2">
                            {row.isTotal ? (
                              <Box className="w-4 h-4 text-[#8C929C] shrink-0" strokeWidth={1.65} />
                            ) : (
                              <User className="w-4 h-4 text-[#8C929C] shrink-0" strokeWidth={1.65} />
                            )}
                            <span>{row.label}</span>
                          </span>
                        </td>
                        {pkgCols.map((col) => (
                          <td
                            key={col}
                            className="py-3 px-1.5 text-center text-[#1E9E56] font-medium tabular-nums"
                          >
                            0
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Full-screen Sub-pages (Transactions & Invite link) matching the uploaded screenshots
  if (profileSubPage === 'invite') {
    return (
      <div className="min-h-dvh bg-white text-[#181A1F]">
        {toastMsg && (
          <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#181A1F] text-white text-[13px] font-medium px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
            {toastMsg}
          </div>
        )}

        <header className="sticky top-0 z-30 bg-white border-b border-[#F1F3F5]">
          <div className="max-w-[560px] mx-auto px-3 h-[54px] flex items-center relative">
            <button
              type="button"
              onClick={() => setProfileSubPage(null)}
              aria-label="Back to Profile"
              className="w-10 h-10 flex items-center justify-center text-[#181A1F] hover:bg-[#F5F7F8] rounded-full cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2} />
            </button>
            <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold text-[#181A1F]">
              Invite link
            </h1>
          </div>
        </header>

        <main className="max-w-[560px] mx-auto px-5 pt-10 pb-12 text-center">
          <Gift className="w-12 h-12 text-[#22C55E] mx-auto" strokeWidth={1.75} />
          <h2 className="mt-4 text-[24px] font-semibold text-[#181A1F]">Invite friends</h2>
          <p className="mt-1.5 text-[13.5px] text-[#8C929C]">
            Share your invite code and grow your network
          </p>

          <div className="mt-7 bg-white border border-[#EBEDF0] rounded-[14px] px-5 py-6 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
            <div className="text-[12.5px] text-[#8C929C]">Your invite code</div>
            <div className="mt-2.5 text-[30px] font-medium tracking-[0.28em] text-[#168A48] tabular-nums pl-[0.28em]">
              {user.referralCode}
            </div>
            <button
              type="button"
              onClick={() => copyText(user.referralCode, 'Invite code')}
              className="mt-2.5 text-[13.5px] font-medium text-[#169C4E] hover:underline cursor-pointer"
            >
              Copy
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              copyText(`https://gnsp2p.com/register?invite=${user.referralCode}`, 'Invite link')
            }
            className="mt-5 w-full h-[48px] rounded-[10px] bg-gradient-to-r from-[#2EC473] to-[#23B467] hover:from-[#26B869] hover:to-[#1CA65C] active:scale-[0.99] text-white text-[15px] font-medium inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <Copy className="w-[18px] h-[18px]" strokeWidth={1.85} />
            <span>Copy invite link</span>
          </button>

          <p className="mt-4 text-[12.5px] text-[#8C929C] leading-relaxed max-w-[280px] mx-auto">
            Invite friends to GNS and earn rewards from your team&apos;s contribution.
          </p>
        </main>
      </div>
    );
  }

  if (activeTab === 'profile' && profileSubPage === 'transactions') {
    return (
      <div className="min-h-dvh bg-white text-[#181A1F]">
        {toastMsg && (
          <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#181A1F] text-white text-[13px] font-medium px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
            {toastMsg}
          </div>
        )}

        <header className="sticky top-0 z-30 bg-white border-b border-[#F1F3F5]">
          <div className="max-w-[560px] mx-auto px-3 h-[54px] flex items-center relative">
            <button
              type="button"
              onClick={() => setProfileSubPage(null)}
              aria-label="Back to Profile"
              className="w-10 h-10 flex items-center justify-center text-[#181A1F] hover:bg-[#F5F7F8] rounded-full cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2} />
            </button>
            <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold text-[#181A1F]">
              Transactions
            </h1>
          </div>
        </header>

        <main className="max-w-[560px] mx-auto px-4 pt-4 pb-10">
          {/* Total Wallet Balance Banner Card in BDT */}
          <div className="rounded-[14px] p-5 text-white bg-gradient-to-r from-[#28BF6E] via-[#34CB7A] to-[#4AD48B] shadow-[0_2px_10px_rgba(34,197,94,0.16)]">
            <div className="text-[13px] font-medium text-white/90">Total wallet balance</div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-[32px] font-semibold tabular-nums leading-none">
                {totalWalletBalance.toFixed(2)}
              </span>
              <span className="text-[13px] font-medium text-white/95">BDT</span>
            </div>
          </div>

          {/* 3-Column Wallet Breakdown Cards in BDT */}
          <div className="mt-3.5 grid grid-cols-3 gap-2 sm:gap-2.5">
            {[
              { label: 'Deposit wallet', amount: nodeState.depositWallet },
              { label: 'Pending wallet', amount: nodeState.pendingWallet },
              { label: 'Withdrawal wallet', amount: nodeState.withdrawalWallet },
            ].map((w) => (
              <div
                key={w.label}
                className="bg-white border border-[#E8EAEE] rounded-[12px] py-3.5 sm:py-4 px-1 sm:px-2 text-center shadow-[0_2px_8px_rgba(0,0,0,0.03)]"
              >
                <Wallet className="w-[21px] h-[21px] text-[#19A95D] mx-auto" strokeWidth={1.9} />
                <div className="mt-2 text-[11px] min-[380px]:text-[11.5px] sm:text-[13px] tracking-[-0.015em] text-[#23262D] leading-tight whitespace-nowrap">
                  {w.label}
                </div>
                <div className="mt-1.5 text-[18px] sm:text-[20px] font-bold text-[#111827] tabular-nums leading-tight">
                  {w.amount.toFixed(2)}
                </div>
                <div className="mt-1 text-[11px] font-normal text-[#8C929C]">BDT</div>
              </div>
            ))}
          </div>

          {/* Transactions List & Filter Tabs */}
          <h2 className="mt-6 text-[20px] font-medium tracking-[-0.01em] text-[#181A1F]">
            Transactions
          </h2>

          <div className="mt-3 flex items-center gap-3 pb-3 border-b border-[#F1F3F5]">
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'deposit', label: 'Deposit' },
                { key: 'withdraw', label: 'Withdraw' },
                { key: 'income', label: 'Income' },
              ] as const
            ).map((tab) => {
              const active = txFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTxFilter(tab.key)}
                  className={`px-3.5 py-1 rounded-full text-[13.5px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E9F7EF] text-[#1D8348] font-medium'
                      : 'text-[#7D8490] font-normal hover:text-[#181A1F]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="py-10 text-center text-[13.5px] text-[#8C929C]">
              No transactions in this category.
            </div>
          ) : (
            <div className="divide-y divide-[#F1F3F5]">
              {filteredTransactions.map((tx) => {
                const isPositive = tx.amountBdt >= 0;
                return (
                  <div
                    key={tx.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#EEF9F2] flex items-center justify-center text-[#1EB563] shrink-0 mt-0.5">
                        <TrendingUp className="w-[18px] h-[18px]" strokeWidth={1.8} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14.5px] font-semibold text-[#181A1F] truncate">
                          {tx.title}
                        </div>
                        <div className="mt-0.5 text-[12px] text-[#8C929C] truncate">
                          {tx.walletName} · {tx.createdAt}
                        </div>
                        <div className="mt-0.5 text-[12px] text-[#8C929C] tabular-nums">
                          Balance {tx.balanceBefore.toFixed(2)} → {tx.balanceAfter.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`text-[14px] font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                        isPositive ? 'text-[#1EB563]' : 'text-[#181A1F]'
                      }`}
                    >
                      {isPositive ? '+' : ''}
                      {tx.amountBdt.toFixed(2)} BDT
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    );
  }

  // Full-screen Capacity package detail page matching screenshot
  if (activeTab === 'packages' && selectedPackageId) {
    const detailPkg =
      NODE_PACKAGES.find((p) => p.id === selectedPackageId) ?? NODE_PACKAGES[0];
    const userLevel = user.level ?? 0;
    const isLocked = userLevel < detailPkg.minLevel;
    const totalPrice = Number((detailPkg.priceBdt * packageQty).toFixed(2));

    const specRows = [
      { label: 'Task time', value: detailPkg.taskTime, strong: true },
      {
        label: detailPkg.incomeLabel,
        value: `${detailPkg.displayIncomeBdt.toLocaleString(undefined, {
          minimumFractionDigits: detailPkg.displayIncomeBdt % 1 === 0 ? 0 : 2,
          maximumFractionDigits: 2,
        })} BDT`,
        strong: true,
      },
      ...(detailPkg.profitText
        ? [{ label: 'Profit', value: detailPkg.profitText, strong: false }]
        : []),
      { label: 'Validity', value: detailPkg.validityText, strong: true },
      { label: 'Capacity increase', value: detailPkg.capacityIncrease, strong: false },
      { label: 'Peak speed', value: detailPkg.peakSpeed, strong: false },
      { label: 'Max devices', value: detailPkg.maxDevices, strong: true },
      { label: 'Supported systems', value: detailPkg.supportedSystems, strong: true },
    ];

    return (
      <div className="min-h-dvh bg-white text-[#181A1F]">
        {toastMsg && (
          <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#181A1F] text-white text-[13px] font-medium px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
            {toastMsg}
          </div>
        )}

        <header className="sticky top-0 z-30 bg-white border-b border-[#F1F3F5]">
          <div className="max-w-[560px] mx-auto px-3 h-[54px] flex items-center relative">
            <button
              type="button"
              onClick={() => {
                setSelectedPackageId(null);
                setPackageQty(1);
              }}
              aria-label="Back to Packages"
              className="w-10 h-10 flex items-center justify-center text-[#181A1F] hover:bg-[#F5F7F8] rounded-full cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2} />
            </button>
            <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold text-[#181A1F]">
              Capacity package
            </h1>
          </div>
        </header>

        <main className="max-w-[560px] mx-auto pb-8">
          <PackageArtwork code={detailPkg.code} variant="hero" />

          {/* Package Title & BDT Price */}
          <div className="px-4 py-4 flex items-center justify-between gap-3 border-b border-[#F1F3F5]">
            <h2 className="text-[20px] font-medium text-[#181A1F]">{detailPkg.name}</h2>
            <div className="flex items-baseline gap-1 shrink-0">
              <span className="text-[22px] font-semibold text-[#22BA68] tabular-nums">
                {detailPkg.priceBdt.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="text-[11.5px] text-[#7D8490]">BDT</span>
            </div>
          </div>

          {/* Specifications Table */}
          <div className="px-4 divide-y divide-[#F1F3F5]">
            {specRows.map((row) => (
              <div key={row.label} className="py-3.5 flex items-center justify-between text-[14px]">
                <span className="text-[#8C929C]">{row.label}</span>
                <span
                  className={
                    row.strong ? 'font-medium text-[#181A1F] tabular-nums' : 'text-[#8C929C]'
                  }
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          {/* Quantity Stepper */}
          <div className="px-4 py-4 flex items-center justify-between border-t border-[#F1F3F5]">
            <span className="text-[14px] text-[#3B4049]">Quantity</span>
            <div className="inline-flex items-center border border-[#D6DAE1] rounded-[8px] h-[36px] overflow-hidden">
              <button
                type="button"
                onClick={() => setPackageQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-full flex items-center justify-center text-[#4B5563] hover:bg-[#F9FAFB] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-[14px] font-medium text-[#181A1F] tabular-nums">
                {packageQty}
              </span>
              <button
                type="button"
                onClick={() => setPackageQty((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-full flex items-center justify-center text-[#4B5563] hover:bg-[#F9FAFB] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Bottom Activate CTA */}
          <div className="px-4 pt-2">
            <button
              type="button"
              onClick={() => handleActivatePackage(detailPkg, packageQty)}
              className={`w-full h-[48px] rounded-[10px] text-white text-[15.5px] font-medium transition-all cursor-pointer ${
                isLocked
                  ? 'bg-[#8C929C]'
                  : 'bg-gradient-to-r from-[#2EC473] to-[#23B467] hover:from-[#26B869] hover:to-[#1CA65C] active:scale-[0.99]'
              }`}
            >
              {isLocked
                ? `Requires ${detailPkg.levelRange} · ${totalPrice.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} BDT`
                : `Activate now · ${totalPrice.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} BDT`}
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#FFFFFF] text-[#181A1F] pb-[72px]">
      {/* Top App Bar (Home has Welcome header; Packages, Node, Team, Profile have dedicated headers) */}
      {activeTab === 'home' && (
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#F1F3F5]">
          <div className="max-w-[560px] mx-auto px-4 h-[54px] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="inline-flex items-center gap-2 min-w-0 cursor-pointer"
            >
              <svg
                viewBox="0 0 48 48"
                fill="none"
                className="w-[30px] h-[30px] shrink-0"
                aria-hidden="true"
              >
                <polygon points="24,2.5 5.4,13.25 14.7,18.6 24,13.25" fill="#55D38C" />
                <polygon points="24,2.5 42.6,13.25 33.3,18.6 24,13.25" fill="#2FC373" />
                <polygon points="42.6,13.25 42.6,34.75 33.3,29.4 33.3,18.6" fill="#19A95D" />
                <polygon points="42.6,34.75 24,45.5 24,34.75 33.3,29.4" fill="#15844A" />
                <polygon points="24,45.5 5.4,34.75 14.7,29.4 24,34.75" fill="#1C9A57" />
                <polygon points="5.4,34.75 5.4,13.25 14.7,18.6 14.7,29.4" fill="#3CC87D" />
                <polygon
                  points="24,13.25 33.3,18.6 33.3,29.4 24,34.75 14.7,29.4 14.7,18.6"
                  fill="#FFFFFF"
                />
              </svg>
              <span className="font-serif font-bold text-[16.5px] sm:text-[18px] text-[#1C7C47] truncate">
                {lang === 'EN' ? 'Welcome to GNS P2P' : 'GNS P2P-তে স্বাগতম'}
              </span>
            </button>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setInfoModal('notifications')}
                aria-label="Notifications"
                className="w-9 h-9 flex items-center justify-center text-[#181A1F] hover:bg-[#F5F7F8] rounded-full cursor-pointer"
              >
                <Bell className="w-[20px] h-[20px]" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'EN' ? 'BN' : 'EN'))}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#D1D5DB] bg-white text-[12.5px] font-medium text-[#181A1F] hover:bg-[#F9FAFB] cursor-pointer"
              >
                <Globe className="w-[15px] h-[15px] text-[#181A1F]" strokeWidth={1.75} />
                <span>{lang}</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#181A1F] text-white text-[13px] font-medium px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
          {toastMsg}
        </div>
      )}

      {/* Main Centered Mobile-App Container */}
      <main className="max-w-[560px] mx-auto px-4 pt-3">
        {activeTab === 'home' && (
          <div>
            <HomeHeroBanner />

            {/* Announcement Bar */}
            <button
              type="button"
              onClick={() => setInfoModal('announcement')}
              className="mt-3 w-full rounded-[12px] border border-[#E2E5EA] bg-white px-3.5 py-2.5 flex items-center gap-2.5 text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
            >
              <Volume2 className="w-[18px] h-[18px] text-[#7D8490] shrink-0" strokeWidth={1.75} />
              <div className="text-[13.5px] text-[#7D8490] truncate">
                Announcement: 🌐 Welcome to the GNS P2P Global Network
              </div>
            </button>

            {/* Total Income & Open Node Card */}
            <div className="mt-3 rounded-[14px] border border-[#E2E5EA] bg-white px-4 py-4 shadow-[0_1px_4px_rgba(0,0,0,0.03)] flex items-center justify-between gap-4">
              <div>
                <div className="text-[13.5px] text-[#7D8490]">
                  {lang === 'EN' ? 'Total income' : 'মোট আয়'}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-[32px] font-semibold tracking-tight text-[#181A1F] tabular-nums leading-none">
                    {nodeState.totalIncome.toFixed(2)}
                  </span>
                  <span className="text-[12.5px] font-medium text-[#169C4E]">BDT</span>
                </div>

                <div className="mt-2.5 text-[13.5px] text-[#7D8490]">
                  {lang === 'EN' ? 'Today income:' : 'আজকের আয়:'}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-[21px] font-medium text-[#181A1F] tabular-nums leading-none">
                    {nodeState.todayIncome.toFixed(2)}
                  </span>
                  <span className="text-[12px] font-medium text-[#169C4E]">BDT</span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-2 shrink-0">
                <NodeEmblem running={nodeState.nodeRunning} />
                <button
                  type="button"
                  onClick={toggleNode}
                  className={`min-w-[106px] px-4 py-1.5 rounded-[8px] text-[13.5px] font-medium text-white transition-all active:scale-[0.98] cursor-pointer ${
                    nodeState.nodeRunning
                      ? 'bg-[#15803D] hover:bg-[#166534]'
                      : 'bg-[#1EB563] hover:bg-[#169C4E]'
                  }`}
                >
                  {nodeState.nodeRunning
                    ? lang === 'EN'
                      ? 'Node running'
                      : 'নোড চালু'
                    : lang === 'EN'
                      ? 'Open node'
                      : 'ওপেন নোড'}
                </button>
              </div>
            </div>

            {/* Leader ranking rewards Card */}
            <div className="mt-3 rounded-[14px] border border-[#E2E5EA] bg-white px-3 pt-4 pb-5 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
              <h2 className="text-[17px] font-medium text-[#181A1F] text-center">
                {lang === 'EN' ? 'Leader ranking rewards' : 'লিডার র‍্যাংকিং রিওয়ার্ড'}
              </h2>

              <div className="mt-5 grid grid-cols-3 gap-2 items-end text-center">
                {LEADER_REWARDS.map((leader) => {
                  const isFirst = leader.rank === 1;
                  return (
                    <div
                      key={leader.name}
                      className={`flex flex-col items-center ${isFirst ? '-mt-2' : ''}`}
                    >
                      <div className="relative flex flex-col items-center">
                        <div
                          className={`rounded-full overflow-hidden border-2 border-[#E2F6EA] shadow-sm flex items-center justify-center ${
                            isFirst ? 'w-[60px] h-[60px]' : 'w-[52px] h-[52px]'
                          } ${leader.avatarTone === 'initials' ? 'bg-[#1D8348]' : 'bg-[#F3F4F6]'}`}
                        >
                          {leader.avatarTone === 'initials' ? (
                            <span className="text-white font-semibold text-[18px] tracking-wide">
                              {leader.initials}
                            </span>
                          ) : leader.avatarTone === 'photo-alexia' ? (
                            <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
                              <defs>
                                <linearGradient id="bgAlexia" x1="0%" y1="0%" x2="100%" y2="100%">
                                  <stop offset="0%" stopColor="#E5D5C5" />
                                  <stop offset="100%" stopColor="#B89B82" />
                                </linearGradient>
                              </defs>
                              <rect width="64" height="64" fill="url(#bgAlexia)" />
                              <circle cx="32" cy="24" r="11" fill="#F6D5C0" />
                              <path d="M18 58 C18 42 46 42 46 58 Z" fill="#F3E8DF" />
                              <path
                                d="M20 25 C20 13 44 13 44 25 C44 29 42 35 40 36 C40 28 38 22 32 22 C26 22 24 28 24 36 C22 35 20 29 20 25 Z"
                                fill="#8B5A3C"
                              />
                            </svg>
                          ) : (
                            <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
                              <defs>
                                <linearGradient id="bgAnnie" x1="0%" y1="0%" x2="100%" y2="100%">
                                  <stop offset="0%" stopColor="#4B3621" />
                                  <stop offset="100%" stopColor="#1F1610" />
                                </linearGradient>
                              </defs>
                              <rect width="64" height="64" fill="url(#bgAnnie)" />
                              <circle cx="48" cy="14" r="4" fill="#FDE68A" fillOpacity="0.6" />
                              <circle cx="16" cy="20" r="3" fill="#FDE68A" fillOpacity="0.45" />
                              <circle cx="32" cy="24" r="10.5" fill="#F4CBB2" />
                              <path d="M16 58 C17 42 47 42 48 58 Z" fill="#E6D5B8" />
                              <path
                                d="M21 24 C21 13 43 13 43 24 L43 32 C41 26 37 21 32 21 C27 21 23 26 21 32 Z"
                                fill="#2D1E17"
                              />
                            </svg>
                          )}
                        </div>

                        <svg
                          viewBox="0 0 96 24"
                          fill="none"
                          className={`${isFirst ? 'w-[88px]' : 'w-[76px]'} h-auto -mt-2`}
                          aria-hidden="true"
                        >
                          <ellipse
                            cx="48"
                            cy="12"
                            rx="42"
                            ry="8"
                            stroke="#86EFAC"
                            strokeWidth="2"
                            fill="#ECFDF5"
                            fillOpacity="0.8"
                          />
                          <ellipse
                            cx="48"
                            cy="12"
                            rx="28"
                            ry="5"
                            stroke="#22C55E"
                            strokeOpacity="0.5"
                            strokeWidth="1.5"
                          />
                        </svg>
                      </div>

                      <div className="text-[11px] font-medium text-[#169C4E] -mt-0.5">
                        Top. {leader.rank}
                      </div>
                      <div className="mt-1 text-[13.5px] font-medium text-[#181A1F]">
                        {leader.name}
                      </div>
                      <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#169C4E] tabular-nums">
                        <Gift className="w-3 h-3 text-amber-500" />
                        <span>
                          {leader.rewardBdt.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{' '}
                          BDT
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4 Quick Action Buttons */}
            <div className="mt-5 grid grid-cols-4 gap-2 text-center">
              {[
                { key: 'about' as const, label: 'About us', icon: Building2 },
                { key: 'download' as const, label: 'Download app', icon: Download },
                { key: 'support' as const, label: 'Online support', icon: Headphones },
                { key: 'rewards' as const, label: 'Rewards', icon: TrendingUp },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      if (item.key === 'download') {
                        void handleDownloadApk();
                      } else {
                        setInfoModal(item.key);
                      }
                    }}
                    className="group flex flex-col items-center cursor-pointer"
                  >
                    <div className="w-14 h-14 rounded-[14px] bg-[#F7F8FA] group-hover:bg-[#EEF7F1] flex items-center justify-center transition-colors">
                      <Icon className="w-6 h-6 text-[#1EB563]" strokeWidth={1.75} />
                    </div>
                    <span className="mt-1.5 text-[11.5px] text-[#7D8490] leading-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 8 Infrastructure Partner Logos */}
            <div className="mt-6 grid grid-cols-4 gap-x-2 gap-y-4 items-center text-center px-1 select-none">
              <div className="flex items-center justify-center gap-1 text-[12px] font-bold text-[#111827]">
                <span className="w-3.5 h-3.5 rounded-sm bg-[#34D399] inline-block rotate-45" />
                <span>oxylabs</span>
              </div>

              <div className="text-[12.5px] font-bold tracking-tight">
                <span className="text-[#2563EB]">bright</span>
                <span className="text-[#4B5563] font-normal ml-0.5">data</span>
              </div>

              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-[#1F2937] tracking-tight">
                <span className="inline-flex gap-0.5">
                  <span className="w-1 h-2.5 bg-[#34D399] rounded-full" />
                  <span className="w-1 h-2.5 bg-[#10B981] rounded-full" />
                  <span className="w-1 h-2.5 bg-[#059669] rounded-full" />
                </span>
                <span>WEBSHARE</span>
              </div>

              <div className="flex items-center justify-center gap-1 text-[8.5px] font-extrabold text-[#111827] tracking-tight">
                <span className="w-4 h-2.5 rounded-full bg-[#F97316] inline-block" />
                <span>CLOUDFLARE</span>
              </div>

              <div className="text-[14px] font-extrabold text-[#111827] tracking-tight leading-none">
                <span>aws</span>
                <div className="w-6 h-0.5 bg-[#F59E0B] mx-auto rounded-full mt-0.5" />
              </div>

              <div className="text-[9.5px] font-bold text-[#1F2937] tracking-wider leading-tight">
                <div className="text-[#DC2626] text-[10px]">|l|l|</div>
                <span>EQUINIX</span>
              </div>

              <div className="flex items-center justify-center gap-1 text-[11.5px] font-bold text-[#111827]">
                <span className="w-3.5 h-3.5 rounded-full bg-[#E11D48] text-white text-[8px] flex items-center justify-center">
                  M
                </span>
                <span>Megaport</span>
              </div>

              <div className="text-[11px] font-extrabold tracking-widest text-[#111827]">
                DECODO
              </div>
            </div>

            {/* Social Media Row */}
            <div className="mt-6 mb-4 flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={() => showToast('Opening GNS P2P Telegram Channel')}
                aria-label="Telegram"
                className="w-10 h-10 rounded-full bg-[#F6F7F9] hover:bg-[#EAF7EF] flex items-center justify-center text-[#1B9E58] cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current">
                  <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => showToast('Opening GNS P2P on X')}
                aria-label="X"
                className="w-10 h-10 rounded-full bg-[#F6F7F9] hover:bg-[#EAF7EF] flex items-center justify-center text-[#1B9E58] cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-[17px] h-[17px] fill-current">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => showToast('Opening GNS P2P Facebook')}
                aria-label="Facebook"
                className="w-10 h-10 rounded-full bg-[#F6F7F9] hover:bg-[#EAF7EF] flex items-center justify-center text-[#1B9E58] cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => showToast('Opening GNS P2P YouTube')}
                aria-label="YouTube"
                className="w-10 h-10 rounded-full bg-[#F6F7F9] hover:bg-[#EAF7EF] flex items-center justify-center text-[#1B9E58] cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] fill-current">
                  <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.75 2.75 0 0 0 2.42 7.19C1.96 8.91 1.96 12 1.96 12s0 3.09.46 4.81a2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95c.46-1.72.46-4.81.46-4.81s0-3.09-.46-4.81zM10 15.17V8.83L15.5 12 10 15.17z" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'packages' && (
          <section className="pt-2 pb-4">
            {/* GNS P2P Brand Header + Node capacity center title */}
            <div className="pt-1 pb-3">
              <GnsLogo size="sm" />
              <h1 className="mt-3 text-[25px] font-bold tracking-[-0.015em] text-[#181A1F]">
                Node capacity center
              </h1>
            </div>

            {/* Packages / Coming soon Tabs */}
            <div className="grid grid-cols-2 border-b border-[#E8EAEE] mb-3.5">
              <button
                type="button"
                onClick={() => setPackagesSubTab('packages')}
                className={`relative py-2.5 text-[14.5px] font-medium text-center cursor-pointer transition-colors ${
                  packagesSubTab === 'packages' ? 'text-[#22BA68]' : 'text-[#8C929C]'
                }`}
              >
                Packages
                {packagesSubTab === 'packages' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#22BA68] rounded-full" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setPackagesSubTab('soon')}
                className={`relative py-2.5 text-[14.5px] font-medium text-center cursor-pointer transition-colors ${
                  packagesSubTab === 'soon' ? 'text-[#22BA68]' : 'text-[#8C929C]'
                }`}
              >
                Coming soon
                {packagesSubTab === 'soon' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#22BA68] rounded-full" />
                )}
              </button>
            </div>

            {packagesSubTab === 'packages' ? (
              <div className="space-y-3">
                {NODE_PACKAGES.map((pkg) => {
                  const userLevel = user.level ?? 0;
                  const isLocked = userLevel < pkg.minLevel;
                  const isActive = pkg.id === nodeState.activePackageId;

                  return (
                    <div
                      key={pkg.id}
                      onClick={() => {
                        setPackageQty(1);
                        setSelectedPackageId(pkg.id);
                      }}
                      className="rounded-[14px] bg-gradient-to-r from-[#ECF9F1] via-[#F2FBF6] to-[#F7FCF9] border border-[#E2F2E8] p-2.5 flex items-center gap-3 cursor-pointer hover:border-[#BDE7CE] transition-colors"
                    >
                      <PackageArtwork code={pkg.code} variant="card" />

                      <div className="min-w-0 flex-1 py-0.5">
                        <div className="text-[15.5px] sm:text-[16.5px] font-semibold text-[#181A1F] truncate">
                          {pkg.name}
                        </div>
                        <div className="mt-1 space-y-0.5 text-[11px] text-[#6B7280] leading-[1.35]">
                          <div>
                            Task time <span className="text-[#374151]">{pkg.taskTime}</span>
                          </div>
                          <div>
                            {pkg.incomeLabel}:{' '}
                            <span className="font-medium text-[#181A1F] tabular-nums">
                              {pkg.displayIncomeBdt.toLocaleString(undefined, {
                                minimumFractionDigits: pkg.displayIncomeBdt % 1 === 0 ? 0 : 2,
                                maximumFractionDigits: 2,
                              })}{' '}
                              BDT
                            </span>
                          </div>
                          {pkg.profitText && (
                            <div>
                              Profit <span className="text-[#374151]">{pkg.profitText}</span>
                            </div>
                          )}
                          <div>
                            Validity: <span className="text-[#374151]">{pkg.validityText}</span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 flex flex-col items-center justify-between self-stretch py-1 gap-2">
                        <span className="text-[11px] font-medium text-[#F59E0B] tabular-nums">
                          {pkg.levelRange}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPackageQty(1);
                            setSelectedPackageId(pkg.id);
                          }}
                          className={`min-w-[90px] px-2.5 py-2 rounded-[8px] text-white text-center leading-tight transition-colors cursor-pointer ${
                            isLocked
                              ? 'bg-[#8C929C] hover:bg-[#7A808A]'
                              : 'bg-[#22BA68] hover:bg-[#1BA55B]'
                          }`}
                        >
                          <div className="text-[11.5px] font-semibold">
                            {isLocked
                              ? `Requires ${pkg.levelRange}`
                              : isActive && pkg.priceBdt === 0
                                ? 'Activate now'
                                : 'Activate now'}
                          </div>
                          <div className="mt-0.5 text-[10px] text-white/90 tabular-nums">
                            ({pkg.priceBdt.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{' '}
                            BDT)
                          </div>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center space-y-2 rounded-[14px] border border-[#E8EAEE] bg-[#FAFAFA] px-4">
                <Box className="w-10 h-10 text-[#22BA68] mx-auto" strokeWidth={1.6} />
                <div className="text-[16px] font-semibold text-[#181A1F]">
                  Next-Gen Cluster Nodes Coming Soon
                </div>
                <p className="text-[13px] text-[#7D8490] max-w-[280px] mx-auto">
                  High-capacity regional relay packages will unlock in upcoming network upgrades.
                </p>
              </div>
            )}
          </section>
        )}

        {activeTab === 'node' && (() => {
          const pkgQty = nodeState.activePackageQty ?? 1;
          const hourlyBdt =
            activePackage.incomeLabel === 'Hourly income'
              ? activePackage.displayIncomeBdt * pkgQty
              : (activePackage.displayIncomeBdt / 24) * pkgQty;
          const activeBars = nodeState.nodeRunning ? Math.round((nodeScore / 100) * 38) : 0;
          const detailRows = [
            {
              label: 'Peak speed',
              value: activePackage.code === 'BN-F' ? '100 Kbps' : activePackage.peakSpeed,
              type: 'text' as const,
            },
            { label: 'Node level', value: `LV.${user.level ?? 0}`, type: 'text' as const },
            { label: 'Max devices', value: activePackage.maxDevices, type: 'text' as const },
            {
              label: 'Supported systems',
              value: activePackage.code === 'BN-F' ? 'HTTP' : activePackage.supportedSystems,
              type: 'text' as const,
            },
            { label: 'Enterprise rating', value: '', type: 'stars' as const },
            { label: 'Overall score', value: `${nodeScore}%`, type: 'score' as const },
          ];

          return (
            <section className="pt-2 pb-5">
              {/* Top GNS P2P header + My node title */}
              <div className="pt-1 flex items-center justify-between">
                <GnsLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setInfoModal('language')}
                  aria-label="Language"
                  className="w-8 h-8 flex items-center justify-center rounded-full text-[#1C7C47] hover:bg-[#EEF8F2] cursor-pointer"
                >
                  <Globe className="w-[18px] h-[18px]" strokeWidth={1.75} />
                </button>
              </div>

              <h1 className="mt-3 text-[26px] font-bold text-[#181A1F] text-center tracking-[-0.01em]">
                My node
              </h1>

              {/* Top Node ID & Power Toggle Card */}
              <div
                className={`mt-4 relative rounded-[14px] bg-[#EBFBF0] border px-3 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                  nodeState.nodeRunning ? 'border-[#BEEBD0]' : 'border-[#DDE5E0]'
                }`}
              >
                {nodeState.nodeRunning && (
                  <svg
                    className="pointer-events-none absolute -inset-[1px] w-[calc(100%+2px)] h-[calc(100%+2px)]"
                    aria-hidden="true"
                  >
                    <rect
                      x="1"
                      y="1"
                      rx="13"
                      ry="13"
                      fill="none"
                      stroke="#24B766"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      pathLength={100}
                      strokeDasharray="11 89"
                      className="animate-gns-border-trace"
                      style={{ width: 'calc(100% - 2px)', height: 'calc(100% - 2px)' }}
                    />
                  </svg>
                )}

                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-[78px] h-[64px] rounded-[10px] overflow-hidden shrink-0 shadow-[0_1px_4px_rgba(24,163,88,0.08)]">
                    <PackageArtwork code={activePackage.code} variant="thumb" />
                  </div>
                  <span className="text-[17px] font-medium text-[#181A1F] tabular-nums truncate">
                    GNS-{user.uid || '9872723'}
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={nodeState.nodeRunning}
                  aria-label="Toggle node power"
                  onClick={toggleNode}
                  className={`relative w-[68px] h-[36px] rounded-full p-[3px] shrink-0 transition-colors cursor-pointer ${
                    nodeState.nodeRunning ? 'bg-[#33B96D]' : 'bg-[#D4D8DF]'
                  }`}
                >
                  <span
                    className={`w-[30px] h-[30px] rounded-full bg-white shadow-sm flex items-center justify-center transition-transform ${
                      nodeState.nodeRunning ? 'translate-x-[32px]' : 'translate-x-0'
                    }`}
                  >
                    <Power
                      className={`w-[16px] h-[16px] ${
                        nodeState.nodeRunning ? 'text-[#33B96D]' : 'text-[#9CA3AF]'
                      }`}
                      strokeWidth={2.2}
                    />
                  </span>
                </button>
              </div>

              {/* Node details list */}
              <div className="mt-5">
                <h2 className="text-[15.5px] font-semibold text-[#181A1F] mb-3">
                  Node details:
                </h2>

                <div className="space-y-3">
                  {detailRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between text-[13.5px]"
                    >
                      <div className="flex items-center gap-2.5 text-[#7D8490]">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
                            nodeState.nodeRunning ? 'bg-[#22BA68]' : 'bg-[#9CA3AF]'
                          }`}
                        />
                        <span>{row.label}</span>
                      </div>

                      {row.type === 'stars' ? (
                        <div className="flex items-center gap-1">
                          {[0, 1].map((idx) => (
                            <Star
                              key={idx}
                              className={`w-3.5 h-3.5 ${
                                nodeState.nodeRunning
                                  ? 'text-[#22BA68] fill-[#22BA68]'
                                  : 'text-[#B0B7C3] fill-[#B0B7C3]'
                              }`}
                            />
                          ))}
                        </div>
                      ) : row.type === 'score' ? (
                        <div className="flex items-center gap-1.5 text-[#181A1F] font-medium tabular-nums">
                          <span>{row.value}</span>
                          <span>{activePackage.tier}</span>
                          <span className="inline-flex items-center gap-[2px] ml-0.5">
                            <span className="w-1 h-1 rounded-full bg-[#374151]" />
                            <span className="w-1 h-1 rounded-full bg-[#9CA3AF]" />
                            <span className="w-1 h-1 rounded-full bg-[#9CA3AF]" />
                          </span>
                        </div>
                      ) : (
                        <span className="font-medium text-[#181A1F] tabular-nums">
                          {row.value}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {/* 38-bar Segmented Signal / Score Bar */}
                <div className="mt-3 flex items-center gap-[3px] h-[22px]">
                  {Array.from({ length: 38 }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`flex-1 h-full rounded-[2px] transition-colors ${
                        idx < activeBars ? 'bg-[#22BA68]' : 'bg-[#D9DCE2]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Running / Not running Status Card */}
              <div className="mt-4 rounded-[14px] bg-[#F7F8FA] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[18px] font-semibold text-[#181A1F]">
                    {nodeState.nodeRunning ? 'Running' : 'Not running'}
                  </span>
                  <span className="text-[15.5px] font-medium text-[#181A1F] tabular-nums">
                    {hourlyBdt.toFixed(2)} BDT / h
                  </span>
                </div>

                <p className="mt-2.5 text-[13px] text-[#7D8490] leading-relaxed">
                  Income accrues for actual runtime. Start or stop at any time.
                </p>

                <div className="mt-4 flex items-center justify-between text-[13px]">
                  <span className="text-[#7D8490]">Expires in</span>
                  <span className="font-medium text-[#181A1F]">
                    {activePackage.validityText}
                  </span>
                </div>
              </div>

              {/* Active Package Card */}
              <div className="mt-3.5 relative rounded-[14px] overflow-hidden bg-gradient-to-r from-[#D7F5E4] via-[#EBF9F1] to-[#F4FBF7] border border-[#D4EFE0] pr-3 flex items-center justify-between gap-3 min-h-[78px]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative w-[108px] h-[78px] shrink-0 overflow-hidden">
                    <PackageArtwork code={activePackage.code} variant="thumb" />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-r from-transparent to-[#E3F7EC]"
                    />
                  </div>
                  <div className="min-w-0 py-2">
                    <div className="text-[15px] font-semibold text-[#181A1F] tabular-nums">
                      {activePackage.code} × {pkgQty}
                    </div>
                    <div className="mt-1 text-[12px] text-[#6B7280] leading-tight">
                      Expires in
                    </div>
                    <div className="text-[13px] font-medium text-[#374151] leading-tight">
                      {activePackage.validityText}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleNode}
                  aria-label={nodeState.nodeRunning ? 'Stop node' : 'Start node'}
                  className="w-[42px] h-[42px] rounded-[10px] bg-white/85 border border-[#D5EAD9] flex items-center justify-center shrink-0 hover:bg-white transition-colors cursor-pointer"
                >
                  <Power
                    className={`w-[17px] h-[17px] ${
                      nodeState.nodeRunning ? 'text-[#22BA68]' : 'text-[#9CA3AF]'
                    }`}
                    strokeWidth={2.1}
                  />
                </button>
              </div>
            </section>
          );
        })()}

        {activeTab === 'team' && (
          <TeamView
            user={user}
            onCopyText={copyText}
            onOpenInvitePage={() => setProfileSubPage('invite')}
            onOpenCommissions={() => setProfileSubPage('commissions')}
          />
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <section className="pt-4">
            <div className="flex items-start gap-4">
              <div className="p-1.5 rounded-full bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-[#F1F3F5] shrink-0 mt-1">
                <div className="w-[54px] h-[54px] rounded-full bg-[#1C9855] text-white font-semibold text-[19px] flex items-center justify-center tracking-wide">
                  {displayInitials}
                </div>
              </div>

              <div className="min-w-0">
                <h1 className="text-[24px] font-semibold text-[#181A1F] leading-tight truncate">
                  {displayName}
                </h1>
                <div className="mt-1 flex items-center gap-1.5 text-[13px] text-[#8C929C]">
                  <span className="tabular-nums">UID: {user.uid || '9872723'}</span>
                  <button
                    type="button"
                    onClick={() => copyText(user.uid || '9872723', 'UID')}
                    aria-label="Copy UID"
                    className="p-0.5 text-[#1EB563] hover:text-[#169C4E] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>
                <div className="mt-1.5">
                  <span className="inline-block px-3 py-0.5 rounded-[7px] bg-[#E8F8EE] text-[#169C4E] text-[13px] font-medium">
                    LV.{user.level ?? 0}
                  </span>
                </div>
              </div>
            </div>

            {/* 3 Wallet Cards in BDT */}
            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-2.5">
              {[
                { label: 'Deposit wallet', amount: nodeState.depositWallet },
                { label: 'Pending wallet', amount: nodeState.pendingWallet },
                { label: 'Withdrawal wallet', amount: nodeState.withdrawalWallet },
              ].map((w) => (
                <div
                  key={w.label}
                  className="bg-white border border-[#E8EAEE] rounded-[12px] py-3.5 sm:py-4 px-1 sm:px-2 text-center shadow-[0_2px_8px_rgba(0,0,0,0.03)]"
                >
                  <Wallet className="w-[21px] h-[21px] text-[#19A95D] mx-auto" strokeWidth={1.9} />
                  <div className="mt-2 text-[11px] min-[380px]:text-[11.5px] sm:text-[13px] tracking-[-0.015em] text-[#23262D] leading-tight whitespace-nowrap">
                    {w.label}
                  </div>
                  <div className="mt-1.5 text-[18px] sm:text-[20px] font-bold text-[#111827] tabular-nums leading-tight">
                    {w.amount.toFixed(2)}
                  </div>
                  <div className="mt-1 text-[11px] font-normal text-[#8C929C]">BDT</div>
                </div>
              ))}
            </div>

            {/* 3 Circular Action Buttons */}
            <div className="mt-5 grid grid-cols-3 gap-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setWalletAction('deposit');
                  setWalletInput('');
                  setWalletError(null);
                  setInfoModal('wallet');
                }}
                className="flex flex-col items-center cursor-pointer group"
              >
                <div className="w-[50px] h-[50px] rounded-full bg-[#EAF8F0] group-hover:bg-[#DCF3E6] flex items-center justify-center text-[#169C4E] transition-colors">
                  <Plus className="w-[22px] h-[22px]" strokeWidth={1.9} />
                </div>
                <span className="mt-2 text-[13.5px] font-medium text-[#181A1F]">Deposit</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!nodeState.withdrawalAddress) {
                    setSettingsError(null);
                    setBindNetworkInput(nodeState.withdrawalNetwork ?? 'nagad');
                    setBindDropdownOpen(false);
                    setWithdrawAddrInput('');
                    setInfoModal('bindPrompt');
                    return;
                  }
                  setWithdrawNetwork(nodeState.withdrawalNetwork ?? 'nagad');
                  setWithdrawPageAddress(nodeState.withdrawalAddress);
                  setWithdrawAmount('');
                  setWithdrawFundPass('');
                  setWithdrawAuthCode('');
                  setWithdrawPageError(null);
                  setNetworkDropdownOpen(false);
                  setProfileSubPage('withdraw');
                }}
                className="flex flex-col items-center cursor-pointer group"
              >
                <div className="w-[50px] h-[50px] rounded-full bg-[#EAF8F0] group-hover:bg-[#DCF3E6] flex items-center justify-center text-[#169C4E] transition-colors">
                  <Minus className="w-[22px] h-[22px]" strokeWidth={1.9} />
                </div>
                <span className="mt-2 text-[13.5px] font-medium text-[#181A1F]">Withdraw</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setWalletAction('transfer');
                  setWalletInput('');
                  setWalletError(null);
                  setInfoModal('wallet');
                }}
                className="flex flex-col items-center cursor-pointer group"
              >
                <div className="w-[50px] h-[50px] rounded-full bg-[#EAF8F0] group-hover:bg-[#DCF3E6] flex items-center justify-center text-[#169C4E] transition-colors">
                  <Link2 className="w-[20px] h-[20px]" strokeWidth={1.9} />
                </div>
                <span className="mt-2 text-[13.5px] font-medium text-[#181A1F]">Transfer</span>
              </button>
            </div>

            {/* Menu List Rows */}
            <div className="mt-6 divide-y divide-[#F1F3F5] border-t border-b border-[#F1F3F5]">
              <button
                type="button"
                onClick={() => setProfileSubPage('transactions')}
                className="w-full py-3.5 px-1 flex items-center justify-between text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <Wallet className="w-[19px] h-[19px] text-[#6B7280]" strokeWidth={1.65} />
                  <span className="text-[15px] text-[#181A1F]">Transactions</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF]" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={() => setProfileSubPage('invite')}
                className="w-full py-3.5 px-1 flex items-center justify-between text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <Gift className="w-[19px] h-[19px] text-[#6B7280]" strokeWidth={1.65} />
                  <span className="text-[15px] text-[#181A1F]">Invite link</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF]" strokeWidth={1.75} />
              </button>

              {[
                { key: 'support' as const, label: 'Online support', icon: MessageSquare },
                { key: 'about' as const, label: 'About us', icon: HelpCircle },
                { key: 'language' as const, label: 'Language', icon: Globe },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setInfoModal(item.key)}
                    className="w-full py-3.5 px-1 flex items-center justify-between text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <Icon className="w-[19px] h-[19px] text-[#6B7280]" strokeWidth={1.65} />
                      <span className="text-[15px] text-[#181A1F]">{item.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#9CA3AF]" strokeWidth={1.75} />
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setKycError(null);
                  setProfileSubPage('kyc');
                }}
                className="w-full py-3.5 px-1 flex items-center justify-between text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <Contact className="w-[19px] h-[19px] text-[#6B7280]" strokeWidth={1.65} />
                  <span className="text-[15px] text-[#181A1F]">KYC verification</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF]" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={() => setProfileSubPage('settings')}
                className="w-full py-3.5 px-1 flex items-center justify-between text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <Settings className="w-[19px] h-[19px] text-[#6B7280]" strokeWidth={1.65} />
                  <span className="text-[15px] text-[#181A1F]">Account settings</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF]" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={onSignOut}
                className="w-full py-3.5 px-1 flex items-center justify-between text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <LogOut className="w-[19px] h-[19px] text-[#6B7280]" strokeWidth={1.65} />
                  <span className="text-[15px] text-[#181A1F]">Log out</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF]" strokeWidth={1.75} />
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Fixed Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#EBEDF0]">
        <div className="max-w-[560px] mx-auto grid grid-cols-5 h-[58px]">
          {(
            [
              { key: 'home', label: 'Home', icon: Home },
              { key: 'packages', label: 'Packages', icon: Box },
              { key: 'node', label: 'Node', icon: Link2 },
              { key: 'team', label: 'Team', icon: Users },
              { key: 'profile', label: 'Profile', icon: User },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setProfileSubPage(null);
                  setActiveTab(item.key);
                }}
                className={`relative flex flex-col items-center justify-center text-[11px] font-medium cursor-pointer transition-colors ${
                  active ? 'text-[#1EB563]' : 'text-[#8C929C] hover:text-[#3B4049]'
                }`}
              >
                {active && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] bg-[#1EB563] rounded-full" />
                )}
                <Icon className="w-[21px] h-[21px] mb-0.5" strokeWidth={active ? 2 : 1.7} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bind Withdrawal Address Gate Modal (centered card shown before first withdraw) */}
      {infoModal === 'bindPrompt' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-5"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[16px] w-full max-w-[360px] px-5 pt-6 pb-5 shadow-xl">
            <div className="w-12 h-12 rounded-full bg-[#22BA68] text-white mx-auto flex items-center justify-center">
              <Link2 className="w-6 h-6" strokeWidth={2} />
            </div>

            <h3 className="mt-4 text-[19px] font-bold text-[#181A1F] text-center">
              Bind withdrawal address
            </h3>
            <p className="mt-2 text-[12.5px] leading-[1.45] text-[#838A96] text-center">
              Please bind your withdrawal address first before submitting a withdrawal request.
            </p>

            <form onSubmit={handleBindFromWithdrawGate} className="mt-4 space-y-3.5">
              <div className="relative">
                <label className="block text-[13px] font-medium text-[#3B4049] mb-1.5">
                  Select network
                </label>
                <button
                  type="button"
                  onClick={() => setBindDropdownOpen((prev) => !prev)}
                  className="w-full h-[46px] px-3.5 bg-white border border-[#22BA68] rounded-[10px] flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <PaymentNetworkLogo network={bindNetworkInput} className="w-6 h-6" />
                    <span className="text-[14.5px] text-[#181A1F] truncate">
                      {PAYMENT_NETWORKS.find((n) => n.id === bindNetworkInput)?.label}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6B7280] shrink-0 transition-transform ${
                      bindDropdownOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.75}
                  />
                </button>

                {bindDropdownOpen && (
                  <div className="absolute left-0 right-0 mt-1.5 z-40 bg-white border border-[#E2E5EA] rounded-[12px] shadow-lg overflow-hidden divide-y divide-[#F3F4F6]">
                    {PAYMENT_NETWORKS.map((net) => {
                      const selected = bindNetworkInput === net.id;
                      return (
                        <button
                          key={net.id}
                          type="button"
                          onClick={() => {
                            setBindNetworkInput(net.id);
                            setBindDropdownOpen(false);
                          }}
                          className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                            selected ? 'bg-[#EFFAF3]' : 'hover:bg-[#F9FAFB]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <PaymentNetworkLogo network={net.id} className="w-6 h-6" />
                            <span className="text-[14px] font-medium text-[#181A1F]">
                              {net.label}
                            </span>
                          </span>
                          {selected && (
                            <Check className="w-4 h-4 text-[#1EB563]" strokeWidth={2.2} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#3B4049] mb-1.5">
                  Withdrawal address
                </label>
                <input
                  type="text"
                  value={withdrawAddrInput}
                  onChange={(e) => {
                    setWithdrawAddrInput(e.target.value);
                    setSettingsError(null);
                  }}
                  placeholder={
                    PAYMENT_NETWORKS.find((n) => n.id === bindNetworkInput)?.placeholder ??
                    '017XXXXXXXX'
                  }
                  className="w-full h-[46px] px-3.5 bg-white border border-[#D6DAE1] rounded-[10px] text-[15px] text-[#181A1F] placeholder:text-[#8C929C] focus:outline-none focus:border-[#22BA68]"
                />
              </div>

              {settingsError && <p className="text-[12.5px] text-red-600">{settingsError}</p>}

              <div className="pt-1.5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setBindDropdownOpen(false);
                    setInfoModal(null);
                  }}
                  className="h-[44px] rounded-[10px] bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#181A1F] text-[14.5px] font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[44px] rounded-[10px] bg-[#22BA68] hover:bg-[#1BA55B] text-white text-[14.5px] font-medium transition-colors cursor-pointer"
                >
                  Bind and continue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bottom Sheet Modals */}
      {infoModal && infoModal !== 'bindPrompt' && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-t-[20px] sm:rounded-[16px] w-full sm:max-w-[400px] p-5 shadow-xl max-h-[85dvh] overflow-y-auto">
            <div className="w-9 h-1 bg-[#E5E7EB] rounded-full mx-auto mb-3.5 sm:hidden" />
            <div className="flex items-center justify-between pb-3 border-b border-[#EBEDF0]">
              <h3 className="text-[16.5px] font-semibold text-[#181A1F]">
                {infoModal === 'announcement' && 'Platform Announcement'}
                {infoModal === 'notifications' && 'Notifications'}
                {infoModal === 'about' && 'About GNS P2P'}
                {infoModal === 'download' && 'Download App'}
                {infoModal === 'support' && 'Online Support'}
                {infoModal === 'rewards' && 'Daily & Leader Rewards'}
                {infoModal === 'language' && 'Select Language'}
                {infoModal === 'wallet' &&
                  (walletAction === 'deposit'
                    ? 'Deposit BDT'
                    : walletAction === 'withdraw'
                      ? 'Withdraw BDT'
                      : 'Transfer to Deposit Wallet')}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close"
                className="w-8 h-8 flex items-center justify-center text-[#6B7280] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {infoModal === 'wallet' ? (
              <form onSubmit={handleWalletSubmit} className="mt-4 space-y-4">
                {walletAction !== 'transfer' && (
                  <div>
                    <label className="block text-[13px] font-medium text-[#3B4049] mb-1.5">
                      Payment Method
                    </label>
                    <select
                      value={walletMethod}
                      onChange={(e) => setWalletMethod(e.target.value)}
                      className="w-full h-[46px] px-3.5 border border-[#E2E5EA] rounded-[10px] text-[14.5px] bg-white focus:outline-none focus:border-[#1EB563]"
                    >
                      <option value="bKash">bKash</option>
                      <option value="Nagad">Nagad</option>
                      <option value="Rocket">Rocket</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[13px] font-medium text-[#3B4049] mb-1.5">
                    Amount (BDT)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={walletInput}
                    onChange={(e) => {
                      setWalletInput(e.target.value);
                      setWalletError(null);
                    }}
                    placeholder={
                      walletAction === 'deposit'
                        ? `Current Deposit: ${nodeState.depositWallet.toFixed(2)} BDT`
                        : `Available Withdrawal: ${nodeState.withdrawalWallet.toFixed(2)} BDT`
                    }
                    className="w-full h-[46px] px-3.5 border border-[#E2E5EA] rounded-[10px] text-[15px] focus:outline-none focus:border-[#1EB563]"
                  />
                </div>
                {walletError && <p className="text-[13px] text-red-600">{walletError}</p>}
                <button
                  type="submit"
                  className="w-full h-[46px] rounded-[10px] bg-[#1EB563] text-white font-semibold text-[15px] cursor-pointer"
                >
                  Confirm{' '}
                  {walletAction === 'deposit'
                    ? 'Deposit'
                    : walletAction === 'withdraw'
                      ? 'Withdraw'
                      : 'Transfer'}
                </button>
              </form>
            ) : infoModal === 'language' ? (
              <div className="mt-4 space-y-2">
                {(['EN', 'BN'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setLang(code);
                      setInfoModal(null);
                    }}
                    className="w-full py-3 px-4 rounded-[10px] border border-[#EBEDF0] flex items-center justify-between text-[14.5px] font-medium text-[#181A1F] hover:bg-[#F9FAFB] cursor-pointer"
                  >
                    <span>{code === 'EN' ? 'English' : 'বাংলা'}</span>
                    {lang === code && <Check className="w-4 h-4 text-[#1EB563]" />}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-[14px] text-[#4B5563]">
                {infoModal === 'announcement' && (
                  <p>
                    Welcome to the GNS P2P Global Node Sharing Network. Keep your node active daily
                    to earn continuous BDT bandwidth rewards and climb the leader ranking table.
                  </p>
                )}
                {infoModal === 'notifications' && (
                  <p>
                    Your starter node is credited with 1.20 BDT today income. Tap &ldquo;Open
                    node&rdquo; on Home to begin your active session.
                  </p>
                )}
                {infoModal === 'about' && (
                  <p>
                    GNS P2P connects distributed global edge nodes with enterprise routing partners
                    to share unused bandwidth securely.
                  </p>
                )}
                {infoModal === 'download' && (
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#F5FBF7] border border-[#D4EFE0]">
                      <div className="w-12 h-12 rounded-[12px] bg-white border border-[#CBEBD7] flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 48 48" fill="none" className="w-8 h-8" aria-hidden="true">
                          <polygon points="24,3 42,13.5 42,34.5 24,45 6,34.5 6,13.5" fill="#1FB663" />
                          <polygon points="24,13 33,18.2 33,29.8 24,35 15,29.8 15,18.2" fill="#FFFFFF" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[15.5px] font-semibold text-[#181A1F]">
                          GNS P2P Android App
                        </div>
                        <div className="text-[12px] text-[#7D8490]">
                          Official APK · v1.0.0 · Android 7.0+
                        </div>
                      </div>
                    </div>

                    {apkReady ? (
                      <>
                        <p className="text-[13px] text-[#169C4E] font-medium">
                          GNS-P2P.apk download started. Open the downloaded file to install on your Android device.
                        </p>
                        <a
                          href="./GNS-P2P.apk"
                          download="GNS-P2P.apk"
                          className="w-full h-[46px] rounded-[10px] bg-[#1EB563] hover:bg-[#169C4E] text-white font-semibold text-[15px] flex items-center justify-center gap-2 transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download GNS-P2P.apk</span>
                        </a>
                      </>
                    ) : (
                      <>
                        <p className="text-[13px] text-[#4B5563]">
                          The signed Android package (<span className="font-medium text-[#181A1F]">GNS-P2P.apk</span>) is built automatically and served on your live GitHub Pages URL right after pushing to <span className="font-medium text-[#181A1F]">main</span>.
                        </p>
                        <button
                          type="button"
                          disabled={apkChecking}
                          onClick={() => void handleDownloadApk()}
                          className="w-full h-[46px] rounded-[10px] bg-[#1EB563] hover:bg-[#169C4E] disabled:opacity-60 text-white font-semibold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          <span>{apkChecking ? 'Checking...' : 'Download GNS-P2P.apk'}</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
                {infoModal === 'support' && (
                  <p>
                    24/7 support desk is available via our official Telegram community or ticket
                    portal for account and BDT withdrawal assistance.
                  </p>
                )}
                {infoModal === 'rewards' && (
                  <p>
                    Top weekly node contributors earn up to 12,000.00 BDT in ranking bonuses plus
                    multi-tier team referral commissions.
                  </p>
                )}
                {infoModal !== 'download' && (
                  <button
                    type="button"
                    onClick={() => setInfoModal(null)}
                    className="w-full h-[44px] mt-2 rounded-[10px] bg-[#1EB563] text-white font-semibold cursor-pointer"
                  >
                    OK
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
