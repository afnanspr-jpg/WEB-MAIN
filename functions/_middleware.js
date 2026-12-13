const CANONICAL_HOST = 'padukuhanputon.page';
const CANONICAL_ORIGIN = 'https://' + CANONICAL_HOST;

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname !== CANONICAL_HOST && (url.hostname.endsWith('.pages.dev') || url.hostname === 'www.' + CANONICAL_HOST)) {
    return Response.redirect(CANONICAL_ORIGIN + url.pathname + url.search, 301);
  }
  const response = await context.next();
  if (context.request.method !== 'GET') return response;
  // Link headers (RFC 8288/RFC 9727) untuk penemuan sumber daya mesin di beranda.
  const withLinks = addDiscoveryLinks(response, url);
  // Markdown for Agents: Accept: text/markdown -> representasi markdown halaman HTML.
  if (!wantsMarkdown(context.request.headers.get('Accept') || '')) return withLinks;
  return asMarkdown(withLinks, url);
}

// Relasi terdaftar menuju sumber daya yang dapat dibaca mesin.
const DISCOVERY_LINKS = [
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  '</.well-known/openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"',
  '</llms.txt>; rel="service-doc"; type="text/plain"',
];

function addDiscoveryLinks(response, url) {
  if (url.pathname !== '/' || !response.ok) return response;
  const type = response.headers.get('Content-Type') || '';
  if (!type.includes('text/html') && !type.includes('text/markdown')) return response;
  const headers = new Headers(response.headers);
  headers.set('Link', DISCOVERY_LINKS.join(', '));
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

// text/markdown diminta eksplisit dan tidak kalah prioritas dari text/html.
export function wantsMarkdown(accept) {
  let md = -1;
  let html = -1;
  for (const part of accept.split(',')) {
    const [type, ...params] = part.trim().toLowerCase().split(';');
    let q = 1;
    for (const p of params) {
      const [k, v] = p.trim().split('=');
      if (k === 'q' && !Number.isNaN(parseFloat(v))) q = parseFloat(v);
    }
    if (type === 'text/markdown') md = Math.max(md, q);
    else if (type === 'text/html' || type === 'application/xhtml+xml') html = Math.max(html, q);
  }
  return md > 0 && md >= (html < 0 ? md : html);
}

async function asMarkdown(response, url) {
  const type = response.headers.get('Content-Type') || '';
  if (!response.ok || !type.includes('text/html')) return response;
  const markdown = htmlToMarkdown(await response.text(), url);
  const headers = new Headers();
  const cache = response.headers.get('Cache-Control');
  if (cache) headers.set('Cache-Control', cache);
  const link = response.headers.get('Link');
  if (link) headers.set('Link', link);
  headers.set('Content-Type', 'text/markdown; charset=utf-8');
  headers.set('Vary', 'Accept');
  headers.set('x-markdown-tokens', String(Math.ceil(markdown.length / 4)));
  return new Response(markdown, { status: 200, headers });
}

// Konversi HTML halaman menjadi markdown yang ringkas untuk agen.
export function htmlToMarkdown(html, url) {
  const title = decodeEntities(text(match(html, /<title[^>]*>([\s\S]*?)<\/title>/i)));
  const desc = decodeEntities(attr(match(html, /<meta[^>]+name="description"[^>]*>/i), 'content'));

  let body = html
    .replace(/<head\b[\s\S]*?<\/head>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|svg|noscript|dialog|iframe|video|template)\b[\s\S]*?<\/\1>/gi, ' ');

  const resolve = (href) => {
    if (!href || /^(mailto:|tel:|https?:\/\/|data:)/i.test(href)) return href;
    try {
      return new URL(href, url).toString();
    } catch {
      return href;
    }
  };

  body = body
    .replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, (tag) => {
      const href = resolve(attr(tag, 'href'));
      const label = stripTags(match(tag, /^<a\b[^>]*>([\s\S]*?)<\/a>$/i)).trim();
      return label ? `[${label}](${href})` : '';
    })
    .replace(/<img\b[^>]*>/gi, (tag) => {
      const src = resolve(attr(tag, 'src'));
      if (!src) return '';
      const alt = attr(tag, 'alt').replace(/\s+/g, ' ').trim();
      return `![${alt}](${src})`;
    })
    .replace(/<(b|strong)\b[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<em\b[^>]*>([\s\S]*?)<\/em>/gi, '*$1*')
    .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, (_, t) => heading(2, t))
    .replace(/<h([2-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, t) => heading(Number(n), t))
    .replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, t) => {
      const lines = plain(t).split('\n').filter(Boolean);
      return '\n\n' + lines.map((l) => '> ' + l).join('\n') + '\n\n';
    })
    .replace(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi, (_, t) => `\n\n### ${plain(t)}\n\n`)
    .replace(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/gi, (_, t) => `\n\n_${plain(t)}_\n\n`)
    .replace(/<dt\b[^>]*>([\s\S]*?)<\/dt>/gi, (_, t) => `\n\n**${plain(t)}**: `)
    .replace(/<dd\b[^>]*>([\s\S]*?)<\/dd>/gi, (_, t) => `${plain(t)}\n`)
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, t) => `\n- ${plain(t)}`)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|section|article|header|footer|nav|details|figure|form|label|button|option|select|textarea|main|body|ul|ol|dl)>/gi, '\n\n')
    .replace(/<[^>]+>/g, ' ');

  const lines = decodeEntities(body)
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  let out = `# ${title}\n\n`;
  if (desc) out += `> ${desc}\n\n`;
  return out + lines + '\n';
}

function heading(level, html) {
  return `\n\n${'#'.repeat(level)} ${plain(html)}\n\n`;
}

function plain(html) {
  return stripTags(html).replace(/\s+/g, ' ').trim();
}

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ');
}

function match(str, re) {
  const m = str.match(re);
  return m ? (m.length > 1 ? m[1] : m[0]) : '';
}

function text(html) {
  return html.replace(/\s+/g, ' ').trim();
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? m[2] ?? m[3] ?? m[4] ?? '' : '';
}

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ldquo: '\u201c', rdquo: '\u201d', lsquo: '\u2018', rsquo: '\u2019',
  ndash: '\u2013', mdash: '\u2014', hellip: '\u2026', middot: '\u00b7',
  larr: '\u2190', rarr: '\u2192', lsaquo: '\u2039', rsaquo: '\u203a',
  times: '\u00d7', laquo: '\u00ab', raquo: '\u00bb',
};

function decodeEntities(str) {
  return str.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}
