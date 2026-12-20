import NextAuth from "next-auth"
import type { NextAuthConfig, Session, User } from "next-auth"
import type { NextRequest } from "next/server"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "@workspace/database"
import * as bcrypt from "bcryptjs"

type AuthUserWithRole = User & { role?: string }
type AuthToken = {
  id?: string
  sub?: string
  role?: string
  picture?: string | null
  [key: string]: unknown
}
type RouteHandler = (req: NextRequest) => Promise<Response>

export const authConfig = {
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const users = await prisma.user.findMany({
          where: { 
            email: credentials.email as string,
            role: { name: { in: ["ADMIN", "Admin"] } },
          },
          include: { role: true, UserImage: true },
        })

        if (!users || users.length === 0) return null

        for (const user of users) {
            const isValidPassword = await bcrypt.compare(
                credentials.password as string,
                user.password
            )
            if (isValidPassword) {
                return {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role.name,
                    image: user.UserImage?.imageUrl || null,
                }
            }
        }

        return null
      },
    }),
  ],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const userRole = (auth?.user as AuthUserWithRole | undefined)?.role?.toUpperCase()
      const isAdmin = userRole === "ADMIN"
      const isOnAdmin = nextUrl.pathname.startsWith("/admin")

      if (isOnAdmin) {
        if (isLoggedIn && isAdmin) return true
        return false // Redirects automatically to pages.signIn with callbackUrl
      }
      return true
    },
    async jwt({ token, user }) {
      if (user) {
        const authUser = user as AuthUserWithRole
        token.id = authUser.id
        token.role = authUser.role
        token.picture = authUser.image
      }
      return token
    },
    async session({ session, token }) {
      const authToken = token as AuthToken
      if (session.user) {
        const sessionUser = session.user as AuthUserWithRole
        sessionUser.id = authToken.id || authToken.sub
        sessionUser.role = authToken.role
        if (authToken.picture) {
          session.user.image = authToken.picture
        }
      }
      return session
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.AUTH_SECRET,
} satisfies NextAuthConfig

const nextAuth = NextAuth(authConfig)
export const handlers = nextAuth.handlers as unknown as {
  GET: RouteHandler
  POST: RouteHandler
}
export const auth = nextAuth.auth as unknown as () => Promise<(Session & { user?: AuthUserWithRole }) | null>
export const signIn = nextAuth.signIn
export const signOut = nextAuth.signOut
