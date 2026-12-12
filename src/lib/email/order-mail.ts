import { formatAddressMultiline } from "@/lib/addresses/types";
import { getEmailFrom, getResend } from "@/lib/email/resend-client";
import { formatStoreDateTime } from "@/lib/format-date";
import { formatMoney } from "@/lib/money/format";
import { prisma } from "@/lib/db/prisma";
import { absoluteUrl, SITE_NAME } from "@/lib/seo/site";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function loadOrderMailPayload(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { orderBy: { createdAt: "asc" } },
      shippingAddress: true,
      user: { select: { id: true } },
    },
  });
  if (!order) {
    return null;
  }
  return order;
}

function renderLineItemsHtml(
  items: {
    productName: string;
    variantLabel: string | null;
    quantity: number;
    unitPriceCents: number;
  }[],
): string {
  const rows = items
    .map((item) => {
      const lineTotal = item.unitPriceCents * item.quantity;
      const variant = item.variantLabel
        ? `<br><span style="color:#6b655e;font-size:13px">${escapeHtml(item.variantLabel)}</span>`
        : "";
      return `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #e6dfd5">
          <strong>${escapeHtml(item.productName)}</strong>${variant}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #e6dfd5;text-align:center">${item.quantity}</td>
        <td style="padding:10px 0;border-bottom:1px solid #e6dfd5;text-align:right;white-space:nowrap">${formatMoney(lineTotal)}</td>
      </tr>`;
    })
    .join("");

  return `<table style="width:100%;border-collapse:collapse;font-size:14px">
    <thead>
      <tr style="color:#6b655e;font-size:12px;text-align:left">
        <th style="padding-bottom:8px">Item</th>
        <th style="padding-bottom:8px;text-align:center">Qty</th>
        <th style="padding-bottom:8px;text-align:right">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function layoutHtml(body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;background:#faf8f5;font-family:Georgia,'Times New Roman',serif;color:#1c1917">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf8f5;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border:1px solid #e6dfd5;border-radius:8px;padding:28px 24px">
        <tr><td>
          <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:#6b655e">${escapeHtml(SITE_NAME)}</p>
          ${body}
        </td></tr>
      </table>
      <p style="max-width:560px;margin:16px auto 0;font-size:12px;color:#6b655e;line-height:1.5">
        You received this email because you placed an order at ${escapeHtml(SITE_NAME)}.
      </p>
    </td></tr>
  </table>
</body>
</html>`;
}

async function sendToCustomer(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<boolean> {
  const resend = getResend();
  if (!resend) {
    return false;
  }

  const { error } = await resend.emails.send({
    from: getEmailFrom(),
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    text: opts.text,
  });

  return !error;
}

/** Order placed — do not throw; checkout must succeed even if mail fails. */
export async function sendOrderConfirmationEmail(orderId: string): Promise<void> {
  const order = await loadOrderMailPayload(orderId);
  if (!order) {
    return;
  }

  const placed = formatStoreDateTime(order.placedAt);
  const total = formatMoney(order.totalCents, order.currencyCode as "INR");
  const itemsHtml = renderLineItemsHtml(order.items);
  const addressBlock = order.shippingAddress
    ? formatAddressMultiline({
        firstName: order.shippingAddress.firstName,
        lastName: order.shippingAddress.lastName,
        phone: order.shippingAddress.phone,
        addressLine1: order.shippingAddress.addressLine1,
        addressLine2: order.shippingAddress.addressLine2 ?? undefined,
        city: order.shippingAddress.city,
        state: order.shippingAddress.state,
        postalCode: order.shippingAddress.postalCode,
        country: order.shippingAddress.country,
      })
        .map(escapeHtml)
        .join("<br>")
    : "—";

  const orderLink = order.userId
    ? absoluteUrl(`/account/orders/${order.id}`)
    : absoluteUrl("/login");

  const subject = `Order confirmed · ${order.orderNumber}`;
  const html = layoutHtml(`
    <h1 style="margin:0 0 12px;font-size:22px;font-weight:600">Thank you for your order</h1>
    <p style="margin:0 0 20px;font-size:15px;line-height:1.55;color:#6b655e">
      Hi${order.shippingAddress ? ` ${escapeHtml(order.shippingAddress.firstName)}` : ""}, we received your order on ${escapeHtml(placed)}.
    </p>
    <p style="margin:0 0 16px;font-size:14px"><strong>Order number:</strong> ${escapeHtml(order.orderNumber)}</p>
    ${itemsHtml}
    <p style="margin:20px 0 0;text-align:right;font-size:18px"><strong>Total: ${escapeHtml(total)}</strong></p>
    <h2 style="margin:28px 0 8px;font-size:15px">Shipping to</h2>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.55">${addressBlock}</p>
    <p style="margin:0;font-size:14px">
      <a href="${escapeHtml(orderLink)}" style="color:#b48a4e">View your order</a>
    </p>
  `);

  const itemsText = order.items
    .map(
      (item) =>
        `- ${item.productName}${item.variantLabel ? ` (${item.variantLabel})` : ""} × ${item.quantity} — ${formatMoney(item.unitPriceCents * item.quantity)}`,
    )
    .join("\n");

  const text = `Thank you for your order at ${SITE_NAME}

Order: ${order.orderNumber}
Placed: ${placed}
Total: ${total}

Items:
${itemsText}

View order: ${orderLink}`;

  await sendToCustomer({
    to: order.email,
    subject,
    html,
    text,
  });
}

/** Shipped notification when admin marks SHIPPED. */
export async function sendOrderFulfilledEmail(orderId: string): Promise<void> {
  const order = await loadOrderMailPayload(orderId);
  if (!order) {
    return;
  }

  const total = formatMoney(order.totalCents, order.currencyCode as "INR");
  const itemsHtml = renderLineItemsHtml(order.items);
  const orderLink = order.userId
    ? absoluteUrl(`/account/orders/${order.id}`)
    : absoluteUrl("/faq");

  const subject = `Your order has shipped · ${order.orderNumber}`;
  const html = layoutHtml(`
    <h1 style="margin:0 0 12px;font-size:22px;font-weight:600">Your order is on the way</h1>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#6b655e">
      Good news — <strong>${escapeHtml(order.orderNumber)}</strong> has been marked fulfilled and is headed to you.
    </p>
    ${itemsHtml}
    <p style="margin:20px 0 0;text-align:right;font-size:16px">Order total: <strong>${escapeHtml(total)}</strong></p>
    <p style="margin:24px 0 0;font-size:14px;line-height:1.55">
      Tracking details will follow when available. Questions? Reply to this email or visit our 
      <a href="${escapeHtml(absoluteUrl("/faq"))}" style="color:#b48a4e">help centre</a>.
    </p>
    <p style="margin:16px 0 0;font-size:14px">
      <a href="${escapeHtml(orderLink)}" style="color:#b48a4e">View order status</a>
    </p>
  `);

  const text = `Your order ${order.orderNumber} from ${SITE_NAME} has shipped.

Order total: ${total}

View order: ${orderLink}`;

  await sendToCustomer({
    to: order.email,
    subject,
    html,
    text,
  });
}