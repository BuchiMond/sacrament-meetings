import type { Metadata } from "next";
import Link from "next/link";
import MeetingForm from "@/components/MeetingForm";
import { createMeeting } from "@/lib/actions";

export const metadata: Metadata = {
    title: "Create Meeting",
    description: "Leaders can plan a new sacrament meeting program.",
    robots: { index: false, follow: false },
};

export default function NewMeetingPage() {
    return (
        <main className="py-6">
            <Link
                href="/meetings"
                className="font-semibold text-brand underline underline-offset-4"
            >
                &larr; Back to all meetings
            </Link>
            <h1 className="mt-4 text-3xl font-semibold">Create Meeting</h1>
            <MeetingForm action={createMeeting} submitLabel="Create meeting" />
        </main>
    );
}