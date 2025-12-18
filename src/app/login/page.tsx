"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "../components/ui/Button";
import { Mail, Loader2, CheckCircle } from "lucide-react";
import { useState } from "react";
import { Card } from "../components/ui/Card";

export default function LoginPage() {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return;

        setLoading(true);
        setError("");
        const supabase = createClient();

        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                emailRedirectTo: `${location.origin}/auth/callback`,
            },
        });

        setLoading(false);

        if (error) {
            setError(error.message);
        } else {
            setSent(true);
        }
    };

    if (sent) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
                <Card className="w-full max-w-sm p-8 text-center space-y-4 border-2 border-green-500/20 bg-green-500/5">
                    <div className="flex justify-center">
                        <CheckCircle className="h-12 w-12 text-green-500" />
                    </div>
                    <h2 className="text-xl font-bold">Check your email</h2>
                    <p className="text-muted-foreground">
                        We sent a magic link to <strong>{email}</strong>. <br />
                        Click it to sign in.
                    </p>
                    <Button variant="outline" onClick={() => setSent(false)} className="w-full mt-4">
                        Try different email
                    </Button>
                </Card>
            </div>
        )
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
            <div className="w-full max-w-sm space-y-8 text-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Hours</h1>
                    <p className="mt-2 text-muted-foreground">hourly tracker</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2 text-left">
                        <input
                            type="email"
                            placeholder="name@example.com"
                            className="w-full rounded-xl border border-input bg-card px-4 py-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {error && <p className="text-sm text-red-500">{error}</p>}

                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 gap-3"
                        size="lg"
                    >
                        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Mail className="h-5 w-5" />}
                        {loading ? "Sending..." : "Send Magic Link"}
                    </Button>
                </form>
            </div>
        </div>
    );
}
