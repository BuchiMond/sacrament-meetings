"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { FieldName, State } from "@/lib/actions";
import { meetingTypeLabels } from "@/lib/format";
import type { MeetingType, SacramentMeeting } from "@/lib/types";

interface MeetingFormProps {
    action: (prevState: State, formData: FormData) => Promise<State>;
    meeting?: SacramentMeeting;
    submitLabel: string;
}

const initialState: State = { message: null, errors: {}, values: {} };

const inputClass =
    "w-full rounded-md border border-border bg-surface px-3 py-2 text-base focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent aria-[invalid=true]:border-red-700";

function defaultsFrom(meeting?: SacramentMeeting): Partial<Record<FieldName, string>> {
    if (!meeting) return { meetingType: "regular" };
    return {
        date: meeting.date,
        meetingType: meeting.meetingType,
        presiding: meeting.presiding,
        conducting: meeting.conducting,
        announcements: (meeting.announcements ?? []).join("\n"),
        openingHymnNumber: String(meeting.openingHymn.number),
        openingHymnTitle: meeting.openingHymn.title,
        openingPrayer: meeting.openingPrayer,
        wardBusiness: meeting.wardBusiness.map((item) => item.description).join("\n"),
        stakeBusiness: meeting.stakeBusiness ? "on" : "",
        sacramentHymnNumber: String(meeting.sacramentHymn.number),
        sacramentHymnTitle: meeting.sacramentHymn.title,
        speakers: meeting.speakers
            .map((s) => `${s.name} | ${s.topic}${s.type === "musical-number" ? " | musical" : ""}`)
            .join("\n"),
        closingHymnNumber: String(meeting.closingHymn.number),
        closingHymnTitle: meeting.closingHymn.title,
        closingPrayer: meeting.closingPrayer,
    };
}

interface FieldProps {
    name: FieldName;
    label: string;
    hint?: string;
    errors?: string[];
    children: (aria: {
        id: string;
        name: FieldName;
        "aria-describedby": string;
        "aria-invalid": boolean;
    }) => React.ReactNode;
}

function Field({ name, label, hint, errors, children }: FieldProps) {
    const id = `field-${name}`;
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;
    const describedBy = hint ? `${hintId} ${errorId}` : errorId;

    return (
        <div>
            <label htmlFor={id} className="mb-1 block font-semibold">
                {label}
            </label>
            {children({
                id,
                name,
                "aria-describedby": describedBy,
                "aria-invalid": Boolean(errors && errors.length > 0),
            })}
            {hint && (
                <p id={hintId} className="mt-1 text-sm text-muted">
                    {hint}
                </p>
            )}
            <div id={errorId} aria-live="polite" className="mt-1 text-sm font-semibold text-red-800">
                {errors?.map((message) => <p key={message}>{message}</p>)}
            </div>
        </div>
    );
}

export default function MeetingForm({ action, meeting, submitLabel }: MeetingFormProps) {
    const [state, formAction, isPending] = useActionState(action, initialState);

    // After a failed submit React resets the form, so we refill it from the values the server sent back.
    const submitted = Object.keys(state.values).length > 0;
    const values = submitted ? state.values : defaultsFrom(meeting);
    const v = (name: FieldName) => values[name] ?? "";
    const e = state.errors;

    return (
        <form action={formAction} noValidate className="mt-6 space-y-5">
            <div aria-live="polite" className="font-semibold text-red-800">
                {state.message && <p>{state.message}</p>}
            </div>

            <Field name="date" label="Meeting date" errors={e.date}>
                {(aria) => <input {...aria} type="date" defaultValue={v("date")} className={inputClass} />}
            </Field>

            <Field name="meetingType" label="Meeting type" errors={e.meetingType}>
                {(aria) => (
                    <select {...aria} defaultValue={v("meetingType")} className={inputClass}>
                        {(Object.keys(meetingTypeLabels) as MeetingType[]).map((type) => (
                            <option key={type} value={type}>
                                {meetingTypeLabels[type]}
                            </option>
                        ))}
                    </select>
                )}
            </Field>

            <Field name="presiding" label="Presiding" errors={e.presiding}>
                {(aria) => <input {...aria} type="text" defaultValue={v("presiding")} className={inputClass} />}
            </Field>

            <Field name="conducting" label="Conducting" errors={e.conducting}>
                {(aria) => <input {...aria} type="text" defaultValue={v("conducting")} className={inputClass} />}
            </Field>

            <Field
                name="announcements"
                label="Announcements (optional)"
                hint="One announcement per line."
                errors={e.announcements}
            >
                {(aria) => (
                    <textarea {...aria} rows={3} defaultValue={v("announcements")} className={inputClass} />
                )}
            </Field>

            <fieldset className="space-y-5 rounded-md border border-border p-4">
                <legend className="px-2 font-semibold text-brand">Opening</legend>
                <Field name="openingHymnNumber" label="Opening hymn number" errors={e.openingHymnNumber}>
                    {(aria) => (
                        <input {...aria} type="text" inputMode="numeric" defaultValue={v("openingHymnNumber")} className={inputClass} />
                    )}
                </Field>
                <Field name="openingHymnTitle" label="Opening hymn title" errors={e.openingHymnTitle}>
                    {(aria) => <input {...aria} type="text" defaultValue={v("openingHymnTitle")} className={inputClass} />}
                </Field>
                <Field name="openingPrayer" label="Opening prayer" errors={e.openingPrayer}>
                    {(aria) => <input {...aria} type="text" defaultValue={v("openingPrayer")} className={inputClass} />}
                </Field>
            </fieldset>

            <Field
                name="wardBusiness"
                label="Ward business (optional)"
                hint="One item per line."
                errors={e.wardBusiness}
            >
                {(aria) => (
                    <textarea {...aria} rows={3} defaultValue={v("wardBusiness")} className={inputClass} />
                )}
            </Field>

            <div>
                <label className="flex items-center gap-3 font-semibold" htmlFor="field-stakeBusiness">
                    <input
                        id="field-stakeBusiness"
                        name="stakeBusiness"
                        type="checkbox"
                        defaultChecked={v("stakeBusiness") === "on"}
                        className="h-5 w-5 accent-[var(--brand)]"
                    />
                    Stake business this week
                </label>
            </div>

            <fieldset className="space-y-5 rounded-md border border-border p-4">
                <legend className="px-2 font-semibold text-brand">Sacrament</legend>
                <Field name="sacramentHymnNumber" label="Sacrament hymn number" errors={e.sacramentHymnNumber}>
                    {(aria) => (
                        <input {...aria} type="text" inputMode="numeric" defaultValue={v("sacramentHymnNumber")} className={inputClass} />
                    )}
                </Field>
                <Field name="sacramentHymnTitle" label="Sacrament hymn title" errors={e.sacramentHymnTitle}>
                    {(aria) => <input {...aria} type="text" defaultValue={v("sacramentHymnTitle")} className={inputClass} />}
                </Field>
            </fieldset>

            <Field
                name="speakers"
                label="Speakers and musical numbers (optional)"
                hint="One per line: Name | Topic. For a musical number add | musical at the end."
                errors={e.speakers}
            >
                {(aria) => (
                    <textarea {...aria} rows={5} defaultValue={v("speakers")} className={inputClass} />
                )}
            </Field>

            <fieldset className="space-y-5 rounded-md border border-border p-4">
                <legend className="px-2 font-semibold text-brand">Closing</legend>
                <Field name="closingHymnNumber" label="Closing hymn number" errors={e.closingHymnNumber}>
                    {(aria) => (
                        <input {...aria} type="text" inputMode="numeric" defaultValue={v("closingHymnNumber")} className={inputClass} />
                    )}
                </Field>
                <Field name="closingHymnTitle" label="Closing hymn title" errors={e.closingHymnTitle}>
                    {(aria) => <input {...aria} type="text" defaultValue={v("closingHymnTitle")} className={inputClass} />}
                </Field>
                <Field name="closingPrayer" label="Closing prayer" errors={e.closingPrayer}>
                    {(aria) => <input {...aria} type="text" defaultValue={v("closingPrayer")} className={inputClass} />}
                </Field>
            </fieldset>

            <div className="flex flex-wrap items-center gap-4">
                <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-md bg-brand px-5 py-2 font-semibold text-brand-contrast disabled:opacity-60"
                >
                    {isPending ? "Saving..." : submitLabel}
                </button>
                <Link href="/meetings" className="font-semibold text-brand underline underline-offset-4">
                    Cancel
                </Link>
            </div>
        </form>
    );
}