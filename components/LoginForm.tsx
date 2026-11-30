"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/lib/auth-actions";

const initialState: LoginState = { error: null };

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
    const [state, formAction, pending] = useActionState(login, initialState);

    return (
        <form action={formAction} className="mt-6 grid max-w-sm gap-4">
            <input type="hidden" name="callbackUrl" value={callbackUrl} />

            <div className="grid gap-1">
                <label htmlFor="username" className="font-semibold">
                    Username
                </label>
                <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    required
                    className="rounded-md border border-border bg-surface px-3 py-2"
                />
            </div>

            <div className="grid gap-1">
                <label htmlFor="password" className="font-semibold">
                    Password
                </label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    className="rounded-md border border-border bg-surface px-3 py-2"
                />
            </div>

            {state.error && (
                <p role="alert" className="font-semibold text-red-800">
                    {state.error}
                </p>
            )}

            <button
                type="submit"
                disabled={pending}
                className="rounded-md bg-brand px-4 py-2 font-semibold text-brand-contrast hover:opacity-90 disabled:opacity-60"
            >
                {pending ? "Signing in..." : "Sign in"}
            </button>
        </form>
    );
}