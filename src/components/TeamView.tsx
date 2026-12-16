import { useState } from 'react';
import {
  Box,
  Check,
  Copy,
  Link2,
  TrendingUp,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import { GnsLogo } from './GnsLogo';
import { UserAccount } from '../types';

interface TeamViewProps {
  user: UserAccount;
  onCopyText: (text: string, label: string) => void;
  onOpenInvitePage: () => void;
  onOpenWalletTab: () => void;
}

interface LevelSpec {
  level: number;
  label: string;
  tag: string;
  cardBg: string;
  borderColor: string;
  hexLight: string;
  hexMid: string;
  hexDark: string;
  tagColor: string;
  requirements: Array<{ text: string; progress: string }>;
}

const LEVEL_SPECS: LevelSpec[] = [
  {
    level: 0,
    label: 'LV.0',
    tag: 'Current level',
    cardBg: 'from-[#F4F5F7] via-[#ECEEF1] to-[#E3E6EA]',
    borderColor: 'border-[#E2E4E9]',
    hexLight: '#D5D8DF',
    hexMid: '#B1B6C1',
    hexDark: '#8B919E',
    tagColor: 'text-[#8C929C]',
    requirements: [{ text: 'Create a GNS P2P account', progress: '1/1' }],
  },
  {
    level: 1,
    label: 'LV.1',
    tag: 'Starter node',
    cardBg: 'from-[#FDF8EA] via-[#FBF1D7] to-[#F7E9C4]',
    borderColor: 'border-[#F2E0B2]',
    hexLight: '#F6DB8D',
    hexMid: '#E3B44B',
    hexDark: '#C89226',
    tagColor: 'text-[#C89226]',
    requirements: [{ text: 'Activate any package', progress: '1/1' }],
  },
  {
    level: 2,
    label: 'LV.2',
    tag: 'Growth node',
    cardBg: 'from-[#EBF9F6] via-[#DFF4EF] to-[#D1ECE6]',
    borderColor: 'border-[#C4E7DF]',
    hexLight: '#85E2D7',
    hexMid: '#3ABDB0',
    hexDark: '#239488',
    tagColor: 'text-[#289D91]',
    requirements: [{ text: 'Active A-level members', progress: '0/3' }],
  },
  {
    level: 3,
    label: 'LV.3',
    tag: 'Advanced node',
    cardBg: 'from-[#F7F1FC] via-[#EFE5F9] to-[#E5D7F5]',
    borderColor: 'border-[#DFCDF2]',
    hexLight: '#D8ACF5',
    hexMid: '#AC67E0',
    hexDark: '#8642BE',
    tagColor: 'text-[#924CCC]',
    requirements: [
      { text: 'Active A-level members', progress: '0/5' },
      { text: 'Active B+C-level members', progress: '0/15' },
    ],
  },
  {
    level: 4,
    label: 'LV.4',
    tag: 'Regional node',
    cardBg: 'from-[#EEF5FD] via-[#E3EEFA] to-[#D6E6F7]',
    borderColor: 'border-[#C9DFF5]',
    hexLight: '#9AC6FA',
    hexMid: '#4C8FE6',
    hexDark: '#2B6CC4',
    tagColor: 'text-[#3577D2]',
    requirements: [
      { text: 'Active A-level members', progress: '0/10' },
      { text: 'Active B+C-level members', progress: '0/30' },
    ],
  },
  {
    level: 5,
    label: 'LV.5',
    tag: 'Professional node',
    cardBg: 'from-[#FDF2EB] via-[#FAE7DA] to-[#F7DAC6]',
    borderColor: 'border-[#F2CEB6]',
    hexLight: '#F9BD8E',
    hexMid: '#E3843B',
    hexDark: '#C2611C',
    tagColor: 'text-[#CE6D24]',
    requirements: [
      { text: 'Active A-level members', progress: '0/20' },
      { text: 'Active B+C-level members', progress: '0/60' },
    ],
  },
  {
    level: 6,
    label: 'LV.6',
    tag: 'Global node',
    cardBg: 'from-[#EAF8F0] via-[#DCF3E6] to-[#CDECD9]',
    borderColor: 'border-[#BCE3CB]',
    hexLight: '#85E8AF',
    hexMid: '#34B86D',
    hexDark: '#1A8D4B',
    tagColor: 'text-[#219C56]',
    requirements: [
      { text: 'Active A-level members', progress: '0/30' },
      { text: 'Active B+C-level members', progress: '0/120' },
    ],
  },
];

const PACKAGE_COLS = ['CP-T0', 'CP-T1', 'CP-T2', 'CP-T3', 'CP-T4', 'CP-T5', 'CP-T6'];

const BREAKDOWN_ROWS = [
  { key: 'a', label: 'A-level members', isTotal: false },
  { key: 'b', label: 'B-level members', isTotal: false },
  { key: 'c', label: 'C-level members', isTotal: false },
  { key: 'total', label: 'Total', isTotal: true },
];

export function TeamView({
  user,
  onCopyText,
  onOpenInvitePage,
  onOpenWalletTab,
}: TeamViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<number>(user.level ?? 0);
  const [copiedCodeInline, setCopiedCodeInline] = useState(false);

  const activeSpec = LEVEL_SPECS[selectedLevel] ?? LEVEL_SPECS[0];
  const isCurrentUserLevel = selectedLevel === (user.level ?? 0);
  const displayTag = isCurrentUserLevel ? 'Current level' : activeSpec.tag;
  const inviteLink = `https://gnsp2p.com/register?code=${user.referralCode}`;

  const handleCopyCode = () => {
    onCopyText(user.referralCode, 'Invite code');
    setCopiedCodeInline(true);
    window.setTimeout(() => setCopiedCodeInline(false), 1600);
  };

  return (
    <section className="pt-2 pb-6 space-y-4">
      {/* Top GNS P2P Header */}
      <div className="pt-1 flex items-center justify-between">
        <GnsLogo size="sm" />
        <button
          type="button"
          onClick={onOpenWalletTab}
          aria-label="Wallet overview"
          className="w-8 h-8 flex items-center justify-center rounded-[8px] border border-[#CBEBD7] bg-[#F5FCF8] text-[#1C9C54] hover:bg-[#E7F7EE] cursor-pointer transition-colors"
        >
          <Wallet className="w-[17px] h-[17px]" strokeWidth={1.85} />
        </button>
      </div>

      {/* Level Banner Card */}
      <div
        className={`relative rounded-[16px] border ${activeSpec.borderColor} bg-gradient-to-br ${activeSpec.cardBg} px-4 pt-4 pb-3.5 overflow-hidden transition-colors`}
      >
        {/* Subtle decorative light arc on right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/35 blur-sm"
        />

        {/* Top-right tag */}
        <div className={`text-right text-[12px] font-medium ${activeSpec.tagColor}`}>
          {displayTag}
        </div>

        {/* 3D Hexagon Badge + LV.X */}
        <div className="flex items-center gap-3.5 -mt-1">
          <svg
            viewBox="0 0 64 64"
            className="w-[54px] h-[54px] shrink-0 drop-shadow-[0_3px_6px_rgba(0,0,0,0.08)]"
            aria-hidden="true"
          >
            {/* Outer hexagon */}
            <polygon
              points="32,4 56,18 56,46 32,60 8,46 8,18"
              fill={activeSpec.hexLight}
            />
            {/* Bottom-right shaded facet */}
            <polygon
              points="32,32 56,18 56,46 32,60"
              fill={activeSpec.hexMid}
            />
            {/* Bottom facet */}
            <polygon
              points="8,46 32,32 56,46 32,60"
              fill={activeSpec.hexDark}
              fillOpacity="0.45"
            />
            {/* Inner bright jewel */}
            <polygon
              points="32,16 45,24 45,40 32,48 19,40 19,24"
              fill="#FFFFFF"
              fillOpacity="0.88"
            />
            <polygon
              points="32,20 41,25.5 41,38.5 32,44 23,38.5 23,25.5"
              fill={activeSpec.hexMid}
              fillOpacity="0.32"
            />
          </svg>

          <div>
            <div className="text-[28px] font-bold text-[#181A1F] leading-none tracking-tight tabular-nums">
              {activeSpec.label}
            </div>
          </div>
        </div>

        {/* Upgrade requirement rows */}
        <div className="mt-3.5 pt-2.5 border-t border-black/[0.05]">
          <div className="text-[11.5px] text-[#7D8490] mb-1">Upgrade requirement:</div>
          <div className="space-y-1">
            {activeSpec.requirements.map((req) => (
              <div
                key={req.text}
                className="flex items-center justify-between gap-2 text-[12.5px]"
              >
                <span className="font-medium text-[#181A1F]">{req.text}</span>
                <span className="font-semibold text-[#181A1F] tabular-nums">
                  {req.progress}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LV.0 - LV.6 Tab Selector */}
      <div className="grid grid-cols-7 gap-1 pt-0.5">
        {LEVEL_SPECS.map((spec) => {
          const isSelected = spec.level === selectedLevel;
          return (
            <button
              key={spec.level}
              type="button"
              onClick={() => setSelectedLevel(spec.level)}
              className={`h-[32px] rounded-[8px] text-[12px] tabular-nums transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#181A1F] text-white font-semibold shadow-sm'
                  : 'bg-transparent text-[#8C929C] font-medium hover:text-[#181A1F] hover:bg-[#F3F4F6]'
              }`}
            >
              {spec.label}
            </button>
          );
        })}
      </div>

      {/* My team Section */}
      <div>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-[46px] h-[46px] rounded-full bg-[#DCF7E6] text-[#28B76A] flex items-center justify-center shrink-0">
            <Users className="w-[22px] h-[22px]" strokeWidth={1.85} />
          </div>
          <div>
            <h2 className="text-[21px] font-bold text-[#181A1F] leading-tight">
              My team
            </h2>
            <p className="text-[12.5px] text-[#8C929C] leading-tight mt-0.5">
              Build your global node network
            </p>
          </div>
        </div>

        <div className="rounded-[14px] border-[1.2px] border-[#42BE78] bg-white overflow-hidden">
          {/* Upper KPI (left 66%) + World Map & MLM Network Nodes (right side) */}
          <div className="relative px-3.5 py-4 min-h-[168px] flex items-center overflow-hidden">
            {/* Right-side World Map + MLM Network Nodes */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-[46%] overflow-hidden">
              <svg
                viewBox="0 0 220 170"
                className="w-full h-full block"
                preserveAspectRatio="xMaxYMid slice"
                aria-hidden="true"
              >
                {/* Soft gray world continent silhouettes shifted right */}
                <g fill="#C8CED4" fillOpacity="0.88">
                  <path d="M52 10 L76 6 L82 18 L60 28 Z" />
                  <path d="M18 24 L42 16 L58 26 L60 42 L44 54 L36 68 L26 64 L20 50 Z" />
                  <path d="M44 78 L64 82 L74 104 L62 132 L48 154 L40 138 L44 106 Z" />
                  <path d="M104 18 L132 12 L150 20 L144 38 L124 44 L110 46 L100 34 Z" />
                  <path d="M98 52 L126 48 L150 62 L156 88 L142 120 L128 142 L116 128 L108 98 L94 78 Z" />
                  <path d="M150 22 L192 14 L218 22 L220 48 L206 74 L188 92 L170 82 L154 72 L146 48 Z" />
                  <path d="M184 98 L200 96 L204 108 L186 110 Z" />
                  <path d="M192 118 L216 116 L220 140 L202 148 L188 136 Z" />
                </g>

                {/* Subtle global mesh connections */}
                <g fill="none" stroke="#9EDFB9" strokeWidth="1" opacity="0.85">
                  <line x1="68" y1="32" x2="128" y2="54" />
                  <line x1="128" y1="54" x2="174" y2="22" />
                  <line x1="174" y1="22" x2="208" y2="44" />
                  <line x1="128" y1="54" x2="182" y2="62" />
                  <line x1="128" y1="54" x2="196" y2="102" />
                  <line x1="128" y1="54" x2="134" y2="122" />
                  <line x1="134" y1="122" x2="196" y2="102" />
                  <line x1="86" y1="98" x2="128" y2="54" />
                  <line x1="86" y1="98" x2="108" y2="146" />
                  <line x1="108" y1="146" x2="134" y2="122" />
                  <line x1="108" y1="146" x2="176" y2="148" />
                  <line x1="68" y1="32" x2="174" y2="22" />
                </g>

                {/* Green satellite dots */}
                <g fill="#2CC170">
                  <circle cx="96" cy="20" r="2.2" />
                  <circle cx="116" cy="36" r="2.2" />
                  <circle cx="158" cy="40" r="2.2" />
                  <circle cx="198" cy="32" r="2.5" />
                  <circle cx="166" cy="86" r="2.5" />
                  <circle cx="192" cy="126" r="2.2" />
                  <circle cx="156" cy="136" r="2.2" />
                </g>

                {/* Green User Avatar Nodes kept strictly on the right side */}
                {[
                  { x: 128, y: 54, r: 15 },
                  { x: 196, y: 102, r: 14 },
                  { x: 86, y: 98, r: 12 },
                  { x: 174, y: 22, r: 11.5 },
                  { x: 134, y: 122, r: 10.5 },
                  { x: 208, y: 44, r: 9.5 },
                  { x: 96, y: 32, r: 8 },
                  { x: 108, y: 146, r: 8 },
                  { x: 182, y: 62, r: 7 },
                  { x: 176, y: 148, r: 7 },
                  { x: 206, y: 132, r: 7 },
                  { x: 146, y: 150, r: 6.5 },
                ].map((pt, idx) => (
                  <g key={idx} transform={`translate(${pt.x}, ${pt.y})`}>
                    <circle
                      cx="0"
                      cy="0"
                      r={pt.r}
                      fill="#E9F9F0"
                      stroke="#9AE2B8"
                      strokeWidth="1.2"
                    />
                    <circle
                      cx="0"
                      cy={-pt.r * 0.22}
                      r={pt.r * 0.26}
                      fill="#2CC170"
                    />
                    <path
                      d={`M ${-pt.r * 0.45} ${pt.r * 0.48} C ${-pt.r * 0.45} ${pt.r * 0.08} ${pt.r * 0.45} ${pt.r * 0.08} ${pt.r * 0.45} ${pt.r * 0.48} Z`}
                      fill="#2CC170"
                    />
                  </g>
                ))}
              </svg>
              {/* Soft left fade so map never clashes with KPI text */}
              <div className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white via-white/75 to-transparent" />
            </div>

            {/* Left Side: Clean 2x2 KPI Grid (fully visible labels) */}
            <div className="relative z-10 w-[68%] min-w-[232px] max-w-[290px] grid grid-cols-2 gap-x-3 gap-y-4">
              <div className="flex items-start gap-2 min-w-0">
                <div className="w-[34px] h-[34px] rounded-full bg-[#E3F7EB] text-[#28B76A] flex items-center justify-center shrink-0 mt-0.5">
                  <Users className="w-[16px] h-[16px]" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#7D8490] leading-[1.2]">
                    Invited registration
                  </div>
                  <div className="mt-1 text-[17px] font-bold text-[#181A1F] leading-none tabular-nums">
                    0
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 min-w-0">
                <div className="w-[34px] h-[34px] rounded-full bg-[#E3F7EB] text-[#28B76A] flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-[16px] h-[16px]" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#7D8490] leading-[1.2]">
                    Active members
                  </div>
                  <div className="mt-1 text-[17px] font-bold text-[#181A1F] leading-none tabular-nums">
                    0
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 min-w-0">
                <div className="w-[34px] h-[34px] rounded-full bg-[#E3F7EB] text-[#28B76A] flex items-center justify-center shrink-0 mt-0.5">
                  <Wallet className="w-[16px] h-[16px]" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#7D8490] leading-[1.2]">
                    Total income
                  </div>
                  <div className="mt-1 text-[17px] font-bold text-[#181A1F] leading-none tabular-nums">
                    4.80
                  </div>
                  <div className="mt-0.5 text-[9.5px] font-semibold text-[#1E9E56] leading-none">
                    BDT
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 min-w-0">
                <div className="w-[34px] h-[34px] rounded-full bg-[#E3F7EB] text-[#28B76A] flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingUp className="w-[16px] h-[16px]" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#7D8490] leading-[1.2]">
                    Today&apos;s team commission
                  </div>
                  <div className="mt-1 text-[17px] font-bold text-[#181A1F] leading-none tabular-nums">
                    0.00
                  </div>
                  <div className="mt-0.5 text-[9.5px] font-semibold text-[#1E9E56] leading-none">
                    BDT
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Package Team Matrix Table */}
          <div className="overflow-x-auto border-t border-[#8CDCA9]">
            <table className="w-full min-w-[440px] border-collapse text-[11.5px]">
              <thead>
                <tr className="bg-[#D0F5DD] text-[#1E9E56] border-b border-[#63CB8D]">
                  <th className="py-2.5 pl-3 pr-2 text-left font-medium w-[132px]" />
                  {PACKAGE_COLS.map((col) => (
                    <th key={col} className="py-2.5 px-1.5 text-center font-medium tabular-nums">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#98DFB2]">
                {BREAKDOWN_ROWS.map((row) => (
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
                    {PACKAGE_COLS.map((col) => (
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

      {/* My leader Section */}
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-[26px] h-[26px] rounded-[7px] bg-[#E8F8EE] border border-[#CBEBD7] text-[#1EB563] flex items-center justify-center shrink-0">
            <Users className="w-3.5 h-3.5" strokeWidth={2} />
          </div>
          <h2 className="text-[15.5px] font-semibold text-[#181A1F]">My leader</h2>
        </div>

        <div className="rounded-[14px] border border-[#E5E7EB] bg-white px-4 py-3.5 grid grid-cols-3 gap-2">
          <div>
            <div className="flex items-center gap-1 text-[11px] text-[#7D8490]">
              <User className="w-3.5 h-3.5 text-[#22BA68] shrink-0" strokeWidth={1.9} />
              <span>Username</span>
            </div>
            <div className="mt-1.5 text-[14px] font-semibold text-[#181A1F] truncate">
              FinanceTV
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1 text-[11px] text-[#7D8490]">
              <Users className="w-3.5 h-3.5 text-[#22BA68] shrink-0" strokeWidth={1.9} />
              <span className="truncate">Active members</span>
            </div>
            <div className="mt-1.5 text-[14px] font-semibold text-[#181A1F] tabular-nums">
              3
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1 text-[11px] text-[#7D8490]">
              <span className="w-3.5 h-3.5 rounded-full bg-[#E8F8EE] text-[#22BA68] text-[9px] font-bold flex items-center justify-center shrink-0">
                ৳
              </span>
              <span className="truncate">Today&apos;s income</span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1">
              <span className="text-[14px] font-semibold text-[#181A1F] tabular-nums">
                200.40
              </span>
              <span className="text-[10px] font-medium text-[#7D8490]">BDT</span>
            </div>
          </div>
        </div>
      </div>

      {/* Invite friends Card */}
      <div className="relative rounded-[14px] border border-[#DDF0E4] bg-gradient-to-br from-[#F8FCFA] via-[#F2FBF5] to-[#E6F7ED] p-4 overflow-hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0 max-w-[235px]">
            <h2 className="text-[17px] font-semibold text-[#181A1F] leading-tight">
              Invite friends
            </h2>
            <p className="mt-0.5 text-[11.5px] text-[#7D8490] leading-snug">
              Share your invite code and grow your network
            </p>

            <div className="mt-3 text-[11.5px] text-[#7D8490]">Your invite code</div>
            <div className="mt-1 flex items-center justify-between gap-2 bg-white border border-[#E2E6E9] rounded-[9px] px-3 py-2">
              <span className="text-[16px] font-semibold text-[#181A1F] tabular-nums tracking-wide">
                {user.referralCode}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#4B5563] hover:text-[#169C4E] cursor-pointer shrink-0"
              >
                {copiedCodeInline ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#169C4E]" />
                    <span className="text-[#169C4E]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => onCopyText(inviteLink, 'Invite link')}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#22BA68] hover:bg-[#19A358] active:scale-[0.99] text-white text-[13px] font-medium shadow-[0_4px_12px_rgba(34,186,104,0.22)] transition-all cursor-pointer"
            >
              <Link2 className="w-4 h-4" strokeWidth={2.2} />
              <span>Copy invite link</span>
            </button>
          </div>

          {/* 3D Green Envelope Illustration */}
          <div className="w-[106px] h-[106px] shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
              <defs>
                <linearGradient id="envBody" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#94F1BE" />
                  <stop offset="55%" stopColor="#35C677" />
                  <stop offset="100%" stopColor="#1B9A54" />
                </linearGradient>
                <linearGradient id="envFlap" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#5BE299" />
                  <stop offset="100%" stopColor="#1EA85E" />
                </linearGradient>
                <linearGradient id="envPaper" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#DCF7E8" />
                </linearGradient>
              </defs>

              {/* Soft shadow */}
              <ellipse cx="62" cy="103" rx="38" ry="8" fill="#1A8C4D" fillOpacity="0.14" />

              {/* Sparkles */}
              <path d="M22 36 L24 41 L29 43 L24 45 L22 50 L20 45 L15 43 L20 41 Z" fill="#46D386" />
              <path d="M98 22 L100 26 L104 28 L100 30 L98 34 L96 30 L92 28 L96 26 Z" fill="#6AE3A1" />
              <circle cx="88" cy="18" r="2.2" fill="#8CF0BA" />

              {/* Open envelope back */}
              <g transform="rotate(-10 60 66)">
                <path
                  d="M22 46 L60 22 L98 46 L98 92 C98 95.5 95.5 98 92 98 L28 98 C24.5 98 22 95.5 22 92 Z"
                  fill="url(#envFlap)"
                />
                {/* Floating card emerging from envelope */}
                <rect
                  x="31"
                  y="32"
                  width="58"
                  height="46"
                  rx="6"
                  fill="url(#envPaper)"
                  stroke="#B8EDD0"
                  strokeWidth="1.2"
                />
                <circle cx="48" cy="48" r="6" fill="#29BD6D" fillOpacity="0.22" />
                <circle cx="48" cy="48" r="3" fill="#22BA68" />
                <rect x="59" y="45" width="21" height="3.5" rx="1.75" fill="#77DC9F" />
                <rect x="41" y="59" width="38" height="3" rx="1.5" fill="#BAEBD0" />

                {/* Front envelope fold */}
                <path
                  d="M22 50 L60 76 L98 50 L98 92 C98 95.5 95.5 98 92 98 L28 98 C24.5 98 22 95.5 22 92 Z"
                  fill="url(#envBody)"
                />
                <path
                  d="M22 50 L60 76 L98 50"
                  fill="none"
                  stroke="#A8F7CB"
                  strokeWidth="1.4"
                  strokeOpacity="0.7"
                />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Direct members Section */}
      <div className="rounded-[14px] border border-[#E5E7EB] bg-white px-4 pt-3.5 pb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-[15.5px] font-semibold text-[#181A1F]">Direct members</h2>
          <button
            type="button"
            onClick={onOpenInvitePage}
            className="text-[12.5px] text-[#8C929C] hover:text-[#169C4E] font-medium cursor-pointer"
          >
            Invite link
          </button>
        </div>
        <div className="pt-8 pb-3 text-center text-[13px] text-[#9CA3AF]">
          No direct members yet
        </div>
      </div>
    </section>
  );
}
