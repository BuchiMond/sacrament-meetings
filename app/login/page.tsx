import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
    title: "Leader Login",
    description: "Sign in to manage the sacrament meeting schedule for your ward or branch.",
    robots: { index: false, follow: false },
};

async function LoginContent({
    searchParams,
}: {
    searchParams: PageProps<"/login">["searchParams"];
}) {
    const params = await searchParams;
    const raw = Array.isArray(params.callbackUrl) ? params.callbackUrl[0] : params.callbackUrl;
    const callbackUrl = raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/meetings";
    return <LoginForm callbackUrl={callbackUrl} />;
}

export default function LoginPage(props: PageProps<"/login">) {
    return (
        <main className="mx-auto w-full max-w-5xl px-6 py-8">
            <h1 className="text-3xl font-semibold">Leader Login</h1>
            <p className="mt-2 text-muted">
                Bishopric members can sign in here to create, edit, and delete meetings.
            </p>
            <Suspense fallback={<p className="mt-6 text-muted">Loading&hellip;</p>}>
                <LoginContent searchParams={props.searchParams} />
            </Suspense>
        </main>
    );
}