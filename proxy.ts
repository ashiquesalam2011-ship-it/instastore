import { NextRequest, NextResponse } from 'next/server';

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * 1. /api routes
     * 2. /_next (Next.js internals)
     * 3. /_static (inside /public)
     * 4. all static files (e.g. favicon.ico, logo.svg, icon.svg, logo.png, robots.txt, sitemap.xml)
     */
    '/((?!api/|_next/|_static/|_next/image|favicon.ico|icon.svg|logo.svg|logo.png|instantstore logo.png|manifest.json|.*\\..*).*)',
  ],
};

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = request.headers.get('host') || '';
  
  // Remove port number for localhost / preview matching
  const hostName = host.split(':')[0].toLowerCase();
  
  // Define main domains
  const mainDomains = ['instant-store.in', 'localhost'];
  
  let mainDomain = '';
  for (const d of mainDomains) {
    if (hostName === d || hostName.endsWith('.' + d)) {
      mainDomain = d;
      break;
    }
  }

  // If hostName is exactly the root domain, www, or unmatched, pass through directly
  if (!mainDomain || hostName === mainDomain || hostName === `www.${mainDomain}`) {
    return NextResponse.next();
  }

  // Extract the subdomain
  // e.g. "glowwear.instant-store.in" -> "glowwear"
  // "glowwear.localhost" -> "glowwear"
  const subdomain = hostName.slice(0, hostName.length - mainDomain.length - 1);

  // Reserved subdomains shouldn't be parsed as stores
  const reservedSubdomains = ['www', 'admin', 'dashboard', 'api', 'login', 'signup', 'forgot-password'];
  if (reservedSubdomains.includes(subdomain)) {
    return NextResponse.next();
  }

  // Internal rewrite: Map subdomain to storefront page
  // If pathname already starts with /customerstore, do not double-prefix
  if (url.pathname.startsWith(`/customerstore/${subdomain}`)) {
    return NextResponse.rewrite(url);
  }
  if (url.pathname.startsWith('/customerstore/')) {
    return NextResponse.rewrite(url);
  }

  // e.g. host: glowwear.instant-store.in/ -> /customerstore/glowwear
  // e.g. host: glowwear.instant-store.in/product/123 -> /customerstore/glowwear/product/123
  const cleanPath = url.pathname === '/' ? '' : url.pathname;
  url.pathname = `/customerstore/${subdomain}${cleanPath}`;
  return NextResponse.rewrite(url);
}

export function proxy(request: NextRequest) {
  return middleware(request);
}

export default middleware;
