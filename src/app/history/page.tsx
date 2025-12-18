"use client";

import { createClient } from "@/lib/supabase/client";
import { BottomNav } from "@/app/components/layout/BottomNav";
import { useEffect, useState } from "react";
import { format, subDays, isSameDay } from "date-fns";
import { cn } from "@/lib/utils";
import { Entry, UserSettings } from "@/lib/types";

export default function HistoryPage() {
    const supabase = createClient();
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [entries, setEntries] = useState<Entry[]>([]);
    const [settings, setSettings] = useState<UserSettings | null>(null);

    const dates = Array.from({ length: 7 }, (_, i) => subDays(new Date(), i)).reverse();
    const dateStr = format(selectedDate, 'yyyy-MM-dd');

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Settings for bounds
            const { data: s } = await supabase.from('user_settings').select('*').eq('user_id', user.id).single();
            setSettings(s || { user_id: user.id, start_hour: 9, end_hour: 17 });

            // Entries
            const { data: e } = await supabase.from('entries').select('*').eq('user_id', user.id).eq('date', dateStr);
            setEntries(e || []);
        }
        load();
    }, [supabase, dateStr]);

    const start = settings?.start_hour ?? 9;
    const end = settings?.end_hour ?? 17;

    // Dynamic Range: Include all logged entries for the day, even if outside pref range
    let effectiveStart = start;
    let effectiveEnd = end;

    if (entries.length > 0) {
        const entryHours = entries.map(e => e.hour);
        effectiveStart = Math.min(start, ...entryHours);
        effectiveEnd = Math.max(end, ...entryHours);
    }

    const hours = Array.from({ length: (effectiveEnd - effectiveStart) + 1 }, (_, i) => effectiveStart + i).reverse();

    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="sticky top-0 z-10 bg-background/80 px-6 py-4 backdrop-blur-md">
                <h1 className="text-xl font-bold">History</h1>
            </header>

            <div className="container mx-auto max-w-md space-y-6 px-4">
                {/* Date Strip */}
                <div className="flex justify-between gap-1 overflow-x-auto pb-2 scrollbar-hide">
                    {dates.map((date) => {
                        const isSelected = isSameDay(date, selectedDate);
                        return (
                            <button
                                key={date.toString()}
                                onClick={() => setSelectedDate(date)}
                                className={cn(
                                    "flex flex-col items-center justify-center rounded-xl px-3 py-2 transition-colors min-w-[3.5rem]",
                                    isSelected
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-card hover:bg-muted text-muted-foreground"
                                )}
                            >
                                <span className="text-[10px] font-medium uppercase tracking-wider opacity-80">
                                    {format(date, "EEE")}
                                </span>
                                <span className="text-lg font-bold">
                                    {format(date, "d")}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Simple Grid Read-Only */}
                <div className="space-y-3">
                    {hours.map(hour => {
                        const entry = entries.find(e => e.hour === hour);
                        return (
                            <div key={hour} className="flex gap-4 p-3 rounded-xl bg-card/50 border border-border/50">
                                <div className="w-12 pt-1 text-right text-sm font-mono text-muted-foreground">
                                    {hour}:00
                                </div>
                                <div className="flex-1">
                                    <span className={entry ? "text-foreground" : "text-muted-foreground/30 italic"}>
                                        {entry?.activity || "-"}
                                    </span>
                                </div>
                            </div>
                        )
                    })}
                    {hours.length === 0 && (
                        <div className="text-center text-muted-foreground py-8">
                            No hours to show.
                        </div>
                    )}
                </div>

            </div>
            <BottomNav />
        </div>
    );
}
