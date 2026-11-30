"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth";

export type LoginState = { error: string | null };

function safeRedirectPath(value: FormDataEntryValue | null): string {
    if (typeof value === "string" && value.startsWith("/") && !value.startsWith("//")) {
        return value;
    }
    return "/meetings";
}

export async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
    try {
        await signIn("credentials", {
            username: formData.get("username"),
            password: formData.get("password"),
            redirectTo: safeRedirectPath(formData.get("callbackUrl")),
        });
    } catch (error) {
        if (error instanceof AuthError) {
            return { error: "Incorrect username or password." };
        }
        // A successful sign in throws a redirect, which must be re-thrown.
        throw error;
    }
    return { error: null };
}

export async function logout(): Promise<void> {
    await signOut({ redirectTo: "/" });
}