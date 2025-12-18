
export interface UserSettings {
    user_id: string;
    start_hour: number;
    end_hour: number;
}

export interface Entry {
    id: string;
    user_id: string;
    date: string; // YYYY-MM-DD
    hour: number;
    activity: string;
    created_at: string;
}

// In a real app, these would wrap Supabase calls. 
// For now, we will call Supabase directly in components or Server Actions.
// Standardizing types here is good.
