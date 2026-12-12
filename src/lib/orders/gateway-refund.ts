type ProcessGatewayRefundInput = {
  gatewayPaymentId: string | null;
  amountPaise: number;
};

/** Demo gateway stub — replace with Razorpay/Stripe in production. */
export async function processGatewayRefund(
  input: ProcessGatewayRefundInput,
): Promise<{ gatewayRefundId: string }> {
  const suffix = Math.random().toString(36).slice(2, 10);
  const base = input.gatewayPaymentId ?? "demo_pay";
  return { gatewayRefundId: `rfnd_${base}_${suffix}` };
}