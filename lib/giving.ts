// M-Pesa giving details. NOT CONFIRMED: every value is null until the church supplies
// and verifies it. A method is shown only when its number AND registered name are set.

export const GIVING_READY = false;

export const GIVING = {
  till: null as string | null,
  tillName: null as string | null,
  paybill: null as string | null,
  paybillName: null as string | null,
  paybillAccount: null as string | null,
  sendMoneyPhone: null as string | null,
  sendMoneyName: null as string | null,
} as const;

export interface ManualMethod {
  kind: 'till' | 'paybill' | 'send-money';
  label: string;
  number: string;
  registeredName: string;
  account?: string;
}

// Returns only the manual methods that have both their number and registered name set.
export function availableManualMethods(g: typeof GIVING = GIVING): ManualMethod[] {
  const methods: ManualMethod[] = [];
  if (g.till && g.tillName) {
    methods.push({ kind: 'till', label: 'Buy Goods (Till)', number: g.till, registeredName: g.tillName });
  }
  if (g.paybill && g.paybillName) {
    methods.push({
      kind: 'paybill',
      label: 'Paybill',
      number: g.paybill,
      registeredName: g.paybillName,
      account: g.paybillAccount ?? undefined,
    });
  }
  if (g.sendMoneyPhone && g.sendMoneyName) {
    methods.push({ kind: 'send-money', label: 'Send Money', number: g.sendMoneyPhone, registeredName: g.sendMoneyName });
  }
  return methods;
}
