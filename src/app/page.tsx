"use client";

import { createClient } from "@/lib/supabase/client";
import { BottomNav } from "./components/layout/BottomNav";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Button } from "./components/ui/Button";
import { Card } from "./components/ui/Card";
import { Plus, Edit2, Check } from "lucide-react";
import { UserSettings, Entry } from "@/lib/types";

export default function Home() {
  const supabase = createClient();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [currentActivity, setCurrentActivity] = useState("");
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  // Edit state
  const [editingHour, setEditingHour] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const currentHour = new Date().getHours();

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return; // Middleware should handle redirect
      setUserId(user.id);

      // Fetch settings
      const { data: settingsData } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (settingsData) setSettings(settingsData);
      else setSettings({ user_id: user.id, start_hour: 9, end_hour: 17 }); // Default

      // Fetch today's entries
      const { data: entriesData } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', todayStr);

      if (entriesData) setEntries(entriesData);
      setLoading(false);
    }
    init();
  }, [supabase, todayStr]);

  const handleLogNow = async () => {
    if (!userId || !currentActivity.trim()) return;

    const { data, error } = await supabase
      .from('entries')
      .upsert({
        user_id: userId,
        date: todayStr,
        hour: currentHour,
        activity: currentActivity.trim()
      })
      .select()
      .single();

    if (error) {
      console.error("Error logging:", error);
      alert(`Failed to save: ${error.message}`);
      return;
    }

    if (data) {
      setEntries(prev => [...prev.filter(e => e.hour !== currentHour), data]);
      setCurrentActivity("");
    }
  };

  const saveEdit = async (hour: number) => {
    if (!userId) return;
    const { data } = await supabase
      .from('entries')
      .upsert({
        user_id: userId,
        date: todayStr,
        hour: hour,
        activity: editValue.trim()
      })
      .select()
      .single();

    if (data) {
      setEntries(prev => [...prev.filter(e => e.hour !== hour), data]);
    }
    setEditingHour(null);
    setEditValue("");
  }

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading...</div>;

  const start = settings?.start_hour ?? 9;
  const end = settings?.end_hour ?? 17;

  // Ensure current hour is included in the range for visibility
  const effectiveStart = Math.min(start, currentHour);
  const effectiveEnd = Math.max(end, currentHour);

  const hours = Array.from({ length: (effectiveEnd - effectiveStart) + 1 }, (_, i) => effectiveStart + i).reverse();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 px-6 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <h1 className="text-xl font-bold">Today</h1>
        <p className="text-xs text-muted-foreground uppercase tracking-wide">
          {format(new Date(), "EEEE, MMM d")}
        </p>
      </header>

      <main className="container mx-auto max-w-md px-4 space-y-8">

        {/* Current Hour Prompter */}
        <Card className="p-4 border-2 border-primary/10 bg-card/50">
          <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground block mb-2">
            Now ({currentHour}:00 - {currentHour + 1}:00)
          </label>
          <div className="flex gap-2">
            <input
              className="flex-1 bg-transparent border-b border-border py-1 px-1 focus:outline-none focus:border-primary transition-colors text-lg"
              placeholder="What are you doing?"
              value={currentActivity}
              onChange={(e) => setCurrentActivity(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogNow()}
            />
            <Button size="icon" onClick={handleLogNow} disabled={!currentActivity.trim()}>
              <Plus className="h-5 w-5" />
            </Button>
          </div>
        </Card>

        {/* Hourly Grid */}
        <div className="space-y-4">
          {hours.map(hour => {
            const entry = entries.find(e => e.hour === hour);
            const isEditing = editingHour === hour;
            const isPast = hour < currentHour;
            const isCurrent = hour === currentHour;

            return (
              <div key={hour} className={`group flex items-start gap-4 p-3 rounded-xl transition-colors ${isCurrent ? 'bg-primary/5' : 'hover:bg-muted/50'}`}>
                <div className="w-12 pt-1 text-right text-sm font-mono text-muted-foreground">
                  {hour}:00
                </div>

                <div className="flex-1 min-h-[2rem] flex items-center">
                  {isEditing ? (
                    <div className="flex w-full gap-2">
                      <input
                        className="flex-1 bg-background border rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                        autoFocus
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && saveEdit(hour)}
                      />
                      <button onClick={() => saveEdit(hour)} className="text-green-600">
                        <Check className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div
                      className="flex w-full justify-between items-center cursor-pointer"
                      onClick={() => {
                        setEditingHour(hour);
                        setEditValue(entry?.activity || "");
                      }}
                    >
                      <span className={entry ? "text-foreground" : "text-muted-foreground/40 italic"}>
                        {entry?.activity || "Empty"}
                      </span>
                      {entry && (
                        <Edit2 className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </main>
      <BottomNav />
    </div>
  );
}
