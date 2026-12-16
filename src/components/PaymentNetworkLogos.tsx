export type PaymentNetworkId = 'nagad' | 'bkash' | 'rocket' | 'bank';

export interface PaymentNetworkOption {
  id: PaymentNetworkId;
  label: string;
  shortName: string;
  placeholder: string;
}

export const PAYMENT_NETWORKS: PaymentNetworkOption[] = [
  {
    id: 'nagad',
    label: 'নগদ (Nagad)',
    shortName: 'নগদ',
    placeholder: '017XXXXXXXX',
  },
  {
    id: 'bkash',
    label: 'বিকাশ (bKash)',
    shortName: 'বিকাশ',
    placeholder: '017XXXXXXXX',
  },
  {
    id: 'rocket',
    label: 'রকেট (Rocket)',
    shortName: 'রকেট',
    placeholder: '017XXXXXXXX9',
  },
  {
    id: 'bank',
    label: 'ব্যাংক (Bank)',
    shortName: 'ব্যাংক',
    placeholder: 'Bank Name & Account No.',
  },
];

export function PaymentNetworkLogo({
  network,
  className = 'w-7 h-7',
}: {
  network: PaymentNetworkId;
  className?: string;
}) {
  if (network === 'nagad') {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="nagadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="9" fill="#FFF3ED" />
        <circle cx="18" cy="18" r="12" fill="url(#nagadGrad)" />
        <path
          d="M18 9c3.4 2 5.2 5.2 4.3 8.7-.6 2.5-2.6 4.4-4.3 8.3-1.7-3.9-3.7-5.8-4.3-8.3-.9-3.5.9-6.7 4.3-8.7Z"
          fill="#FFFFFF"
        />
        <circle cx="18" cy="16.5" r="2.5" fill="#EA580C" />
      </svg>
    );
  }

  if (network === 'bkash') {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <rect width="36" height="36" rx="9" fill="#FDF2F8" />
        <polygon points="8,11.5 19.5,14.5 14,20" fill="#E2136E" />
        <polygon points="19.5,14.5 28,11 22,20.5" fill="#BE185D" />
        <polygon points="14,20 22,20.5 16.8,28" fill="#E2136E" />
        <polygon points="10.5,22.5 14,20 16.8,28" fill="#F472B6" />
        <polygon points="22,20.5 26.5,18.5 24,23.5" fill="#9D174D" />
      </svg>
    );
  }

  if (network === 'rocket') {
    return (
      <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="rocketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9333EA" />
            <stop offset="100%" stopColor="#6B21A8" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="9" fill="#F5EEFB" />
        <circle cx="18" cy="18" r="12" fill="url(#rocketGrad)" />
        <path
          d="M22.5 11.5c-3 .5-5.7 2.2-7.4 4.9l-3 .6-1.5 2.6 2.8.9 1.8 1.8.9 2.8 2.6-1.5.6-3c2.7-1.7 4.4-4.4 4.9-7.4.1-.9-.8-1.8-1.7-1.7Z"
          fill="#FFFFFF"
        />
        <circle cx="19.5" cy="16.5" r="1.6" fill="#7E22CE" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 36" className={`${className} shrink-0`} aria-hidden="true">
      <rect width="36" height="36" rx="9" fill="#ECFDF5" />
      <polygon points="18,8 8,13.5 28,13.5" fill="#15803D" />
      <rect x="10.2" y="15.2" width="2.8" height="9" rx="0.6" fill="#16A34A" />
      <rect x="16.6" y="15.2" width="2.8" height="9" rx="0.6" fill="#16A34A" />
      <rect x="23" y="15.2" width="2.8" height="9" rx="0.6" fill="#16A34A" />
      <rect x="8" y="25.2" width="20" height="2.6" rx="1.1" fill="#14532D" />
    </svg>
  );
}
