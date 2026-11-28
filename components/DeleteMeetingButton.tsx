"use client";

import { deleteMeeting } from "@/lib/actions";

interface DeleteMeetingButtonProps {
    id: number;
    dateLabel: string;
}

export default function DeleteMeetingButton({ id, dateLabel }: DeleteMeetingButtonProps) {
    return (
        <form
            action={deleteMeeting.bind(null, id)}
            onSubmit={(event) => {
                if (!window.confirm(`Delete the meeting for ${dateLabel}? This cannot be undone.`)) {
                    event.preventDefault();
                }
            }}
        >
            <button
                type="submit"
                aria-label={`Delete meeting for ${dateLabel}`}
                className="text-sm font-semibold text-red-800 underline underline-offset-4"
            >
                Delete
            </button>
        </form>
    );
}