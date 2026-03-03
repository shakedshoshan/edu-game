import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Only protect the /game route
  if (pathname.startsWith('/game')) {
    // Basic check: Ensure we have at least some identifier from LTI
    // In a real app, you would verify a signed JWT or session cookie here
    const userId = searchParams.get('user_id');

    if (!userId) {
      console.log('Unauthorized access attempt to /game');
      // Redirect back to a safe page or show error
      // return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

// Config to specify which routes to run middleware on
export const config = {
  matcher: ['/game/:path*'],
};
