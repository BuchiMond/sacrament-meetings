import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import MeetingForm from "@/components/MeetingForm";
import { updateMeeting } from "@/lib/actions";
import { getMeetingById, parseMeetingId } from "@/lib/meetings-db";

export const metadata: Metadata = {
    title: "Edit Meeting",
    description: "Leaders can update an existing sacrament meeting program.",
    robots: { index: false, follow: false },
};

async function EditMeetingForm({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const meetingId = parseMeetingId(id);
    const meeting = meetingId === null ? null : await getMeetingById(meetingId);

    if (!meeting) {
        notFound();
    }

    return (
        <MeetingForm
            action={updateMeeting.bind(null, meeting.id)}
            meeting={meeting}
            submitLabel="Save changes"
        />
    );
}

export default function EditMeetingPage({ params }: PageProps<"/meetings/[id]/edit">) {
    return (
        <main className="py-6">
            <Link
                href="/meetings"
                className="font-semibold text-brand underline underline-offset-4"
            >
                &larr; Back to all meetings
            </Link>
            <h1 className="mt-4 text-3xl font-semibold">Edit Meeting</h1>
            <Suspense fallback={<p className="mt-6 text-muted">Loading meeting&hellip;</p>}>
                <EditMeetingForm params={params} />
            </Suspense>
        </main>
    );
}