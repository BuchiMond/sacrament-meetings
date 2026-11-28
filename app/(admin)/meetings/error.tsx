"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function MeetingsError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <main className="py-10" role="alert">
            <h1 className="text-3xl font-semibold">Something went wrong</h1>
            <p className="mt-2">
                {error.message || "We hit an unexpected problem while loading your meetings."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
                <button
                    type="button"
                    onClick={() => reset()}
                    className="rounded-md bg-brand px-5 py-2 font-semibold text-brand-contrast"
                >
                    Try Again
                </button>
                <Link href="/meetings" className="font-semibold text-brand underline underline-offset-4">
                    Back to all meetings
                </Link>
            </div>
        </main>
    );
}