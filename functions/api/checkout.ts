import { normalizeChildren, normalizeEmail, normalizeName, normalizePhone, normalizeSwimmerCount, packageRegistrationWaived, priceClientLines, registrationPriceCents, validateClientItems } from '../_lib/prices';
import { buildCreatePaymentLinkBody } from '../_lib/payment-link';
import { allowCheckout } from '../_lib/rate-limit';
import { decideRegistration } from '../_lib/registration';
import { buyerFieldRejection, checkoutConfigured, createSquareLookup, squarePost, SquareRequestError, type SquareEnv } from '../_lib/square';
import { lookupTrialCredit, TRIAL_CREDIT_CENTS, TRIAL_CREDIT_METADATA_KEY, TRIAL_CREDIT_NAME } from '../_lib/trial-credit';

type PagesContext = { request: Request; env: SquareEnv };

function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  try {
    return await handleCheckoutPost(context);
  } catch {
    return json({ error: 'checkout-failed' }, 502);
  }
}

async function handleCheckoutPost({ request, env }: PagesContext): Promise<Response> {
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  if (!allowCheckout(ip)) return json({ error: 'too-many-requests' }, 429);
  if (!checkoutConfigured(env)) return json({ error: 'checkout-unavailable' }, 503);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'invalid-json' }, 400);
  }
  if (!payload || typeof payload !== 'object') return json({ error: 'invalid-json' }, 400);
  const body = payload as { items?: unknown; swimmers?: unknown; children?: unknown; buyer?: { name?: unknown; email?: unknown; phone?: unknown } };
  const items = validateClientItems(body.items);
  if (!items.ok) return json({ error: 'invalid-cart' }, 400);
  const parsedChildren = normalizeChildren(body.children);
  if (!parsedChildren.ok) return json({ error: 'invalid-children' }, 400);
  const swimmers = parsedChildren.children ? parsedChildren.children.length : normalizeSwimmerCount(body.swimmers);
  if (swimmers == null) return json({ error: 'invalid-cart' }, 400);
  const name = normalizeName(body.buyer?.name);
  const email = normalizeEmail(body.buyer?.email);
  const phone = normalizePhone(body.buyer?.phone);
  if (!name || !email || phone === null) return json({ error: 'invalid-buyer' }, 400);

  const lookup = createSquareLookup(env);
  const decision = await decideRegistration(email, lookup);
  const waiveRegistration = packageRegistrationWaived(items.lines.map((line) => line.id), new Date());
  const addRegistration = decision.add && !waiveRegistration;
  const lines = priceClientLines(items.lines, addRegistration, swimmers);
  const registrationCents = addRegistration ? registrationPriceCents(swimmers) : undefined;
  const buyingPackage = items.lines.some((line) => line.id === 'pkg-8' || line.id === 'pkg-12' || line.id === 'pkg-20');
  const credit = await lookupTrialCredit(email, lookup, buyingPackage);
  const origin = new URL(request.url).origin;
  const paymentBody = buildCreatePaymentLinkBody({
    locationId: env.SQUARE_LOCATION_ID || '',
    idempotencyKey: crypto.randomUUID(),
    redirectUrl: `${origin}/checkout/thanks/`,
    buyerEmail: email,
    buyerName: name,
    buyerPhone: phone,
    customerId: decision.customerId,
    children: parsedChildren.children,
    lines,
    ...(credit.apply && credit.paymentId
      ? { discount: { name: TRIAL_CREDIT_NAME, amountCents: credit.amountCents ?? TRIAL_CREDIT_CENTS, metadata: { [TRIAL_CREDIT_METADATA_KEY]: credit.paymentId } } }
      : {}),
  });

  let created: unknown;
  try {
    created = await squarePost(env, '/v2/online-checkout/payment-links', paymentBody);
  } catch (error) {
    const friendly = error instanceof SquareRequestError ? buyerFieldRejection(error.status, error.errors) : null;
    if (friendly) return json(friendly, 400);
    return json({ error: 'checkout-failed' }, 502);
  }
  const url = (created as { payment_link?: { url?: unknown } })?.payment_link?.url;
  if (typeof url !== 'string' || !url.startsWith('https://')) {
    console.log(JSON.stringify({ checkout: 'payment-link-missing-url' }));
    return json({ error: 'checkout-failed' }, 502);
  }
  return json({
    url,
    registrationAdded: addRegistration,
    registrationReason: decision.reason,
    ...(registrationCents != null ? { registrationCents } : {}),
  }, 200);
}

export async function onRequest(context: PagesContext): Promise<Response> {
  if (context.request.method === 'POST') return onRequestPost(context);
  return json({ error: 'method-not-allowed' }, 405);
}
