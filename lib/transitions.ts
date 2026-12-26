export const transitions = {
  stockIn: { from: "MANUFACTURED", to: "IN_WAREHOUSE", label: "Stock into warehouse" },
  dispatch: { from: "IN_WAREHOUSE", to: "IN_TRANSIT", label: "Dispatch to dealer" },
  receive: { from: "IN_TRANSIT", to: "AT_DEALER", label: "Mark received" },
  sell: { from: "AT_DEALER", to: "SOLD", label: "Sell and start warranty" },
} as const;

export type Action = keyof typeof transitions;

export const actionFor = (status: string) =>
  (Object.keys(transitions) as Action[]).find((a) => transitions[a].from === status);

export function warrantyEnd(soldAt: Date, months: number) {
  const end = new Date(soldAt);
  end.setUTCMonth(end.getUTCMonth() + months);
  // 31 Jan + 1 month should be the end of February, not March
  if (end.getUTCDate() !== soldAt.getUTCDate()) end.setUTCDate(0);
  return end;
}