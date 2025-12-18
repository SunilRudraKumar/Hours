"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "../components/ui/Button";
import { useEffect, useState } from "react";
import { BottomNav } from "../components/layout/BottomNav";

export default function SettingsPage() {
    const [startHour, setStartHour] = useState(9);
    const [endHour, setEndHour] = useState(17);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState("");
    const supabase = createClient();

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data } = await supabase
                .from('user_settings')
                .select('*')
                .eq('user_id', user.id)
                .single();

            if (data) {
                setStartHour(data.start_hour);
                setEndHour(data.end_hour);
            }
        }
        load();
    }, [supabase]);

    const handleSave = async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { error } = await supabase
            .from('user_settings')
            .upsert({
                user_id: user.id,
                start_hour: startHour,
                end_hour: endHour
            });

        setLoading(false);
        if (error) {
            setMsg("Error saving");
            console.error(error);
        } else {
            setMsg("Saved!");
            setTimeout(() => setMsg(""), 2000);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        location.reload();
    };

    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="sticky top-0 z-10 bg-background/80 px-6 py-4 backdrop-blur-md">
                <h1 className="text-xl font-bold">Settings</h1>
            </header>

            <div className="container mx-auto max-w-md space-y-8 px-4">

                <section className="space-y-4">
                    <h2 className="text-lg font-semibold">Work Hours</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-muted-foreground">Start</label>
                            <select
                                className="w-full mt-1 p-2 rounded-xl border bg-card"
                                value={startHour}
                                onChange={(e) => setStartHour(Number(e.target.value))}
                            >
                                {Array.from({ length: 24 }).map((_, i) => (
                                    <option key={i} value={i}>{i}:00</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm text-muted-foreground">End</label>
                            <select
                                className="w-full mt-1 p-2 rounded-xl border bg-card"
                                value={endHour}
                                onChange={(e) => setEndHour(Number(e.target.value))}
                            >
                                {Array.from({ length: 24 }).map((_, i) => (
                                    <option key={i} value={i}>{i}:00</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <Button onClick={handleSave} disabled={loading} className="w-full">
                        {loading ? "Saving..." : "Save Configuration"}
                    </Button>
                    {msg && <p className="text-center text-sm text-green-600">{msg}</p>}
                </section>

                <section>
                    <Button variant="destructive" className="w-full" onClick={handleLogout}>
                        Log Out
                    </Button>
                </section>

            </div>
            <BottomNav />
        </div>
    );
}
