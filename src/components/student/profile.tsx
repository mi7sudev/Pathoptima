"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { User, School, GraduationCap, Calendar, Save, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuthStore, apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

export function StudentProfile() {
  const user = useAuthStore((s) => s.user);
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    school: "",
    track: "",
    gwa: "",
    gender: "",
    age: "",
    graduationYear: "",
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/api/profile");
        const p = res.profile;
        if (p) {
          setForm({
            school: p.school || "",
            track: p.track || "",
            gwa: p.gwa?.toString() || "",
            gender: p.gender || "",
            age: p.age?.toString() || "",
            graduationYear: p.graduationYear?.toString() || "",
          });
        }
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          school: form.school || undefined,
          track: form.track || undefined,
          gwa: form.gwa ? parseFloat(form.gwa) : undefined,
          gender: form.gender || undefined,
          age: form.age ? parseInt(form.age) : undefined,
          graduationYear: form.graduationYear ? parseInt(form.graduationYear) : undefined,
        }),
      });
      toast({ title: "Profile updated", description: "Your profile has been saved successfully." });
    } catch (err: any) {
      toast({ title: "Update failed", description: err.message, variant: "destructive" });
    } finally { setSaving(false); }
  }

  if (loading) return <div className="h-64 animate-pulse bg-muted/30 rounded-xl" />;

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass border-white/30 card-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-purple-500" /> Student Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input value={user?.fullname || ""} disabled className="bg-muted/30" />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={user?.email || ""} disabled className="bg-muted/30" />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="school">School</Label>
                  <div className="relative">
                    <School className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="school" placeholder="Manila Science High School" value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} className="pl-9" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="track">SHS Track</Label>
                  <Select value={form.track} onValueChange={(v) => setForm({ ...form, track: v })}>
                    <SelectTrigger><SelectValue placeholder="Select track" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="STEM">STEM - Science, Technology, Engineering, Mathematics</SelectItem>
                      <SelectItem value="ABM">ABM - Accountancy, Business, Management</SelectItem>
                      <SelectItem value="HUMSS">HUMSS - Humanities and Social Sciences</SelectItem>
                      <SelectItem value="TVL">TVL - Technical-Vocational Livelihood</SelectItem>
                      <SelectItem value="GAS">GAS - General Academic Strand</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gwa">GWA (General Weighted Average)</Label>
                  <Input id="gwa" type="number" step="0.01" min="60" max="100" placeholder="91.50" value={form.gwa} onChange={(e) => setForm({ ...form, gwa: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input id="age" type="number" min="15" max="60" placeholder="17" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="gradYear">Graduation Year</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input id="gradYear" type="number" min="2000" max="2030" placeholder="2024" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} className="pl-9" />
                </div>
              </div>

              <Button type="submit" disabled={saving} className="gradient-primary text-white hover:opacity-90">
                {saving ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Saving...</span>
                ) : (
                  <span className="flex items-center gap-2"><Save className="w-4 h-4" /> Save Profile</span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
