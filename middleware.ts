import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { decrypt } from '@/lib/auth'

export async function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get('session')?.value
  let session = null

  if (sessionCookie) {
    session = await decrypt(sessionCookie)
  }

  const { pathname } = request.nextUrl
  const isAuthPage = pathname.startsWith('/login')

  // Se nao logado e nao esta no login, manda pro login
  if (!session && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Se ja logado e esta no login, manda pra home
  if (session && isAuthPage) {
    return NextResponse.redirect(new URL('/', request.url))
  }
  
  // Controle de rotas DRE por perfil - Operador nao acessa financeiro nem DRE principal
  if (session) {
      if (session.perfil === 'OPERADOR' && (pathname.startsWith('/financeiro') || pathname.startsWith('/tabelas') || pathname === '/')) {
          if (pathname === '/') return NextResponse.redirect(new URL('/pesagens', request.url))
          return NextResponse.redirect(new URL('/pesagens', request.url))
      }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
