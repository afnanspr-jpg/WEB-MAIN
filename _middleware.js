const CANONICAL_HOST = 'padukuhanputon.page';
const CANONICAL_ORIGIN = 'https://' + CANONICAL_HOST;

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname !== CANONICAL_HOST && url.hostname.endsWith('.pages.dev')) {
    return Response.redirect(CANONICAL_ORIGIN + url.pathname + url.search, 301);
  }
  return context.next();
}
