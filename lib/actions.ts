"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "./auth";
import {
    addMeeting,
    deleteMeeting as deleteMeetingInDb,
    updateMeeting as updateMeetingInDb,
} from "./meetings-db";
import type { SacramentMeeting, SpeakerItem } from "./types";

async function requireLeader(): Promise<void> {
    const session = await auth();
    if (!session) redirect("/login");
}

const FIELD_NAMES = [
    "date",
    "meetingType",
    "presiding",
    "conducting",
    "announcements",
    "openingHymnNumber",
    "openingHymnTitle",
    "openingPrayer",
    "wardBusiness",
    "stakeBusiness",
    "sacramentHymnNumber",
    "sacramentHymnTitle",
    "speakers",
    "closingHymnNumber",
    "closingHymnTitle",
    "closingPrayer",
] as const;

export type FieldName = (typeof FIELD_NAMES)[number];

export type State = {
    message: string | null;
    errors: Partial<Record<FieldName, string[]>>;
    values: Partial<Record<FieldName, string>>;
};

function toLines(text: string): string[] {
    return text
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
}

/** One line per item: "Name | Topic" or "Name | Topic | musical". Returns null if a line is invalid. */
function parseSpeakers(text: string): SpeakerItem[] | null {
    const items: SpeakerItem[] = [];
    for (const line of toLines(text)) {
        const [name = "", topic = "", kind = ""] = line.split("|").map((part) => part.trim());
        const lowerKind = kind.toLowerCase();
        if (!name) return null;
        if (lowerKind && lowerKind !== "speaker" && lowerKind !== "musical") return null;
        items.push({
            name,
            topic,
            type: lowerKind === "musical" ? "musical-number" : "speaker",
        });
    }
    return items;
}

const requiredText = (label: string) =>
    z.string().trim().min(1, `${label} is required.`).max(100, `${label} must be 100 characters or fewer.`);

const hymnNumber = z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a hymn number from 1 to 1000.")
    .transform(Number)
    .refine((n) => n >= 1 && n <= 1000, "Enter a hymn number from 1 to 1000.");

const MeetingFormSchema = z.object({
    date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.")
        .refine((value) => {
            const parsed = new Date(`${value}T00:00:00Z`);
            return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
        }, "Choose a valid date."),
    meetingType: z.enum(["regular", "testimony", "stake", "general", "special"], {
        message: "Choose a meeting type.",
    }),
    presiding: requiredText("Presiding"),
    conducting: requiredText("Conducting"),
    announcements: z.string().max(2000, "Announcements must be 2000 characters or fewer."),
    openingHymnNumber: hymnNumber,
    openingHymnTitle: requiredText("Opening hymn title"),
    openingPrayer: requiredText("Opening prayer"),
    wardBusiness: z.string().max(2000, "Ward business must be 2000 characters or fewer."),
    stakeBusiness: z.boolean(),
    sacramentHymnNumber: hymnNumber,
    sacramentHymnTitle: requiredText("Sacrament hymn title"),
    speakers: z
        .string()
        .max(2000, "Speakers must be 2000 characters or fewer.")
        .refine(
            (value) => parseSpeakers(value) !== null,
            "Use one line per item: Name | Topic, or Name | Topic | musical.",
        ),
    closingHymnNumber: hymnNumber,
    closingHymnTitle: requiredText("Closing hymn title"),
    closingPrayer: requiredText("Closing prayer"),
});

function readRawValues(formData: FormData): Partial<Record<FieldName, string>> {
    const values: Partial<Record<FieldName, string>> = {};
    for (const name of FIELD_NAMES) {
        const value = formData.get(name);
        values[name] = typeof value === "string" ? value : "";
    }
    return values;
}

type ParseResult =
    | { ok: true; data: Omit<SacramentMeeting, "id"> }
    | { ok: false; state: State };

function validate(formData: FormData): ParseResult {
    const values = readRawValues(formData);
    const result = MeetingFormSchema.safeParse({
        ...values,
        stakeBusiness: values.stakeBusiness === "on",
    });

    if (!result.success) {
        const errors: State["errors"] = {};
        for (const issue of result.error.issues) {
            const field = issue.path[0] as FieldName | undefined;
            if (!field) continue;
            (errors[field] ??= []).push(issue.message);
        }
        return {
            ok: false,
            state: { message: "Please fix the errors below and try again.", errors, values },
        };
    }

    const d = result.data;
    const announcements = toLines(d.announcements);
    return {
        ok: true,
        data: {
            date: d.date,
            meetingType: d.meetingType,
            presiding: d.presiding,
            conducting: d.conducting,
            ...(announcements.length > 0 ? { announcements } : {}),
            openingHymn: { number: d.openingHymnNumber, title: d.openingHymnTitle },
            openingPrayer: d.openingPrayer,
            wardBusiness: toLines(d.wardBusiness).map((description) => ({ description })),
            stakeBusiness: d.stakeBusiness,
            sacramentHymn: { number: d.sacramentHymnNumber, title: d.sacramentHymnTitle },
            speakers: parseSpeakers(d.speakers) ?? [],
            closingHymn: { number: d.closingHymnNumber, title: d.closingHymnTitle },
            closingPrayer: d.closingPrayer,
        },
    };
}

export async function createMeeting(_prevState: State, formData: FormData): Promise<State> {
    await requireLeader();
    const parsed = validate(formData);
    if (!parsed.ok) return parsed.state;

    try {
        await addMeeting(parsed.data);
    } catch (error) {
        console.error("createMeeting failed:", error);
        throw new Error("We could not create the meeting. Please try again.");
    }

    revalidatePath("/meetings");
    redirect("/meetings");
}

export async function updateMeeting(
    id: number,
    _prevState: State,
    formData: FormData,
): Promise<State> {
    await requireLeader();
    const parsed = validate(formData);
    if (!parsed.ok) return parsed.state;

    let found: boolean;
    try {
        found = await updateMeetingInDb(id, parsed.data);
    } catch (error) {
        console.error("updateMeeting failed:", error);
        throw new Error("We could not save your changes. Please try again.");
    }

    if (!found) {
        return {
            message: "This meeting no longer exists. It may have been deleted.",
            errors: {},
            values: readRawValues(formData),
        };
    }

    revalidatePath("/meetings");
    revalidatePath(`/meetings/${id}`);
    redirect("/meetings");
}

export async function deleteMeeting(id: number): Promise<void> {
    await requireLeader();
    try {
        await deleteMeetingInDb(id);
    } catch (error) {
        console.error("deleteMeeting failed:", error);
        throw new Error("We could not delete the meeting. Please try again.");
    }

    revalidatePath("/meetings");
    redirect("/meetings");
}