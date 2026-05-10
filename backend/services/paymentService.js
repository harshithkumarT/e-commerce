import Stripe from 'stripe';
import { Prisma } from '@prisma/client';
import { env } from '../config/env.js';
import { prisma } from '../models/prisma.js';
import { ApiError } from '../utils/ApiError.js';

function getStripe() {
  if (!env.stripe.secretKey) {
    throw new ApiError(400, 'Stripe is not configured');
  }
  return new Stripe(env.stripe.secretKey);
}

export async function createStripeCheckoutSession(userId, orderId) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true, variant: true } } }
  });
  if (!order || order.userId !== userId) throw new ApiError(404, 'Order not found');
  if (order.paymentStatus === 'PAID') throw new ApiError(409, 'Order already paid');

  const stripe = getStripe();
  const frontend = env.frontendUrl;

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: order.items.map((i) => ({
      quantity: i.quantity,
      price_data: {
        currency: env.stripe.currency,
        unit_amount: Math.round(Number(i.unitPrice) * 100),
        product_data: {
          name: i.product.name,
          description: i.variantId ? `${i.variant?.size ?? ''} ${i.variant?.color ?? ''}`.trim() : undefined
        }
      }
    })),
    success_url: `${frontend}/orders/${order.id}?payment=success`,
    cancel_url: `${frontend}/orders/${order.id}?payment=cancel`,
    metadata: {
      orderId: order.id
    }
  });

  await prisma.payment.upsert({
    where: { orderId: order.id },
    update: {
      provider: 'STRIPE',
      providerPaymentId: session.id,
      status: 'UNPAID',
      amount: new Prisma.Decimal(order.total),
      currency: env.stripe.currency,
      raw: session
    },
    create: {
      orderId: order.id,
      provider: 'STRIPE',
      providerPaymentId: session.id,
      status: 'UNPAID',
      amount: new Prisma.Decimal(order.total),
      currency: env.stripe.currency,
      raw: session
    }
  });

  return { url: session.url, id: session.id };
}

export async function handleStripeWebhook(rawBody, signatureHeader) {
  if (!env.stripe.webhookSecret) {
    throw new ApiError(400, 'Stripe webhook secret not configured');
  }
  const stripe = getStripe();
  const event = stripe.webhooks.constructEvent(rawBody, signatureHeader, env.stripe.webhookSecret);

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    if (!orderId) return { received: true };

    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'PAID', paymentStatus: 'PAID' }
    });
    await prisma.payment.upsert({
      where: { orderId },
      update: {
        provider: 'STRIPE',
        providerPaymentId: session.id,
        status: 'PAID',
        raw: session
      },
      create: {
        orderId,
        provider: 'STRIPE',
        providerPaymentId: session.id,
        status: 'PAID',
        amount: new Prisma.Decimal(Number(session.amount_total ?? 0) / 100),
        currency: session.currency ?? env.stripe.currency,
        raw: session
      }
    });
  }

  return { received: true };
}
