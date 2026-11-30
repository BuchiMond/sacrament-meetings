import { timingSafeEqual } from "node:crypto";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

function safeEqual(a: string, b: string): boolean {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return timingSafeEqual(bufA, bufB);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [
        Credentials({
            credentials: {
                username: { label: "Username" },
                password: { label: "Password", type: "password" },
            },
            authorize(credentials) {
                const expectedUser = process.env.BISHOPRIC_USERNAME;
                const expectedPassword = process.env.BISHOPRIC_PASSWORD;
                if (!expectedUser || !expectedPassword) return null;

                const username = typeof credentials?.username === "string" ? credentials.username : "";
                const password = typeof credentials?.password === "string" ? credentials.password : "";

                if (safeEqual(username, expectedUser) && safeEqual(password, expectedPassword)) {
                    return { id: "bishopric", name: "Bishopric" };
                }
                return null;
            },
        }),
    ],
    trustHost: true,
    session: { strategy: "jwt" },
    pages: { signIn: "/login" },
});