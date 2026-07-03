import { NextRequest, NextResponse } from 'next/server';

export const config = {
  matcher: [
    /*
     * Match all paths except for:
     * 1. /api routes
     * 2. /_next (Next.js internals)
     * 3. /_static (inside /public)
     * 4. all static files (e.g. favicon.ico, logo.png, robots.txt, sitemap.xml)
     */
    '/((?!api/|_next/|_static/|_next/image|favicon.ico|instantstore logo.png|logo.png|manifest.json).*)',
  ],
};

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = request.headers.get('host') || '';
  
  // Remove port number for localhost matching
  const hostName = host.split(':')[0].toLowerCase();
  
  // Define main domain list
  const mainDomains = ['instant-store.in', 'localhost'];
  
  let mainDomain = '';
  for (const d of mainDomains) {
    if (hostName.endsWith(d)) {
      mainDomain = d;
      break;
    }
  }

  // If hostName is exactly the root domain, or not matching, handle normal routes and legacy redirects
  if (!mainDomain || hostName === mainDomain || hostName === `www.${mainDomain}`) {
    const path = url.pathname;
    
    // List of reserved paths that should not be redirected as subdomains
    const reservedPaths = ['/login', '/signup', '/dashboard', '/forgot-password', '/api', '/_next'];
    const isReserved = reservedPaths.some(p => path.startsWith(p));

    if (!isReserved && path !== '/') {
      // Check legacy path-based storefront format
      // Format 1: /customerstore/store-name
      // Format 2: /store-name
      let slug = '';
      if (path.startsWith('/customerstore/')) {
        slug = path.split('/')[2];
      } else {
        slug = path.split('/')[1];
      }

      if (slug && slug !== 'favicon.ico') {
        const protocol = request.headers.get('x-forwarded-proto') || 'https';
        // Construct the new subdomain host
        const newHost = mainDomain === 'localhost' 
          ? `${slug}.localhost:3000` 
          : `${slug}.${mainDomain}`;
          
        return NextResponse.redirect(new URL(`${protocol}://${newHost}/`), 301);
      }
    }
    return NextResponse.next();
  }

  // Extract the subdomain
  // e.g. "ashique.instant-store.in" -> "ashique"
  // "ashique.localhost:3000" -> "ashique"
  const subdomain = hostName.slice(0, hostName.length - mainDomain.length - 1);

  // Reserved subdomains shouldn't be parsed as stores
  const reservedSubdomains = ['www', 'admin', 'dashboard', 'api', 'login', 'signup', 'forgot-password'];
  if (reservedSubdomains.includes(subdomain)) {
    return NextResponse.next();
  }

  // Internal rewrite: Map subdomain to storefront pages
  // e.g. host: ashique.instant-store.in/ -> /customerstore/ashique/
  // host: ashique.instant-store.in/checkout -> /customerstore/ashique/checkout (if exists)
  url.pathname = `/customerstore/${subdomain}${url.pathname}`;
  return NextResponse.rewrite(url);
}
export function proxy(request: NextRequest) {
  return middleware(request);
}
