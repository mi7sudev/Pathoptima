"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Trash2, Pencil, Shield, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch } from "@/lib/stores/auth-store";
import { useToast } from "@/hooks/use-toast";

export function AdminUsers() {
  const { toast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("ALL");
  const [editing, setEditing] = useState<any>(null);
  const [editForm, setEditForm] = useState({ fullname: "", email: "", role: "STUDENT" });

  useEffect(() => { load(); }, [search, filterRole]);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (filterRole !== "ALL") params.set("role", filterRole);
      const res = await apiFetch(`/api/admin/users?${params}`);
      setUsers(res.users);
    } catch {} finally { setLoading(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this user? This cannot be undone.")) return;
    try {
      await apiFetch(`/api/admin/users/${id}`, { method: "DELETE" });
      toast({ title: "User deleted" });
      await load();
    } catch (err: any) {
      toast({ title: "Delete failed", description: err.message, variant: "destructive" });
    }
  }

  function openEdit(u: any) {
    setEditing(u);
    setEditForm({ fullname: u.fullname, email: u.email, role: u.role });
  }

  async function saveEdit() {
    try {
      await apiFetch(`/api/admin/users/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(editForm),
      });
      toast({ title: "User updated" });
      setEditing(null);
      await load();
    } catch (err: any) {
      toast({ title: "Update failed", description: err.message, variant: "destructive" });
    }
  }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <section aria-label="User management">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="border-b border-border bg-secondary/40 px-6 py-2.5 flex items-center justify-between">
            <span className="eyebrow-strong">Records · System Accounts</span>
            <span className="text-[0.6875rem] text-muted-foreground tracking-wide hidden sm:block">
              {users.length} accounts
            </span>
          </div>
          <div className="p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                  User Management
                </h2>
                <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
                  Manage all system accounts — students, administrators, and staff. Search by name or email, filter by role.
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Search name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 w-56" />
                </div>
                <Select value={filterRole} onValueChange={setFilterRole}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Roles</SelectItem>
                    <SelectItem value="STUDENT">Students</SelectItem>
                    <SelectItem value="ADMIN">Admins</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Users table */}
      <section aria-label="User directory">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="eyebrow">Directory</span>
            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground mt-0.5">All Users</h3>
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="max-h-[70vh] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-secondary/80 backdrop-blur border-b border-border">
                <tr>
                  <th className="text-left p-4 font-medium text-xs uppercase tracking-wide text-muted-foreground">User</th>
                  <th className="text-left p-4 font-medium text-xs uppercase tracking-wide text-muted-foreground hidden sm:table-cell">Role</th>
                  <th className="text-left p-4 font-medium text-xs uppercase tracking-wide text-muted-foreground hidden md:table-cell">Created</th>
                  <th className="text-left p-4 font-medium text-xs uppercase tracking-wide text-muted-foreground hidden lg:table-cell">Activity</th>
                  <th className="text-right p-4 font-medium text-xs uppercase tracking-wide text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} className="p-10 text-center text-muted-foreground">Loading...</td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={5} className="p-10 text-center text-muted-foreground">No users found</td></tr>
                ) : (
                  users.map((u, i) => (
                    <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="border-b border-border/50 last:border-0 hover:bg-secondary/40">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-9 h-9 rounded-md">
                            <AvatarFallback className={u.role === "ADMIN" ? "bg-primary text-primary-foreground rounded-md text-xs font-medium" : "bg-secondary text-secondary-foreground rounded-md text-xs font-medium"}>
                              {u.fullname?.charAt(0)?.toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="font-medium text-foreground truncate">{u.fullname}</div>
                            <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 hidden sm:table-cell">
                        <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[0.625rem] font-semibold ${u.role === "ADMIN" ? "bg-primary/10 text-primary" : "bg-secondary text-secondary-foreground"}`}>
                          {u.role === "ADMIN" ? <Shield className="w-3 h-3" /> : <GraduationCap className="w-3 h-3" />}
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 hidden md:table-cell text-muted-foreground text-xs">
                        {new Date(u.createdAt).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}
                      </td>
                      <td className="p-4 hidden lg:table-cell text-xs text-muted-foreground">
                        {u._count.recommendations} recs · {u._count.surveys} surveys
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(u)} aria-label="Edit user" className="h-8 w-8">
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(u.id)} className="text-destructive hover:text-destructive h-8 w-8" aria-label="Delete user">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Edit User</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input value={editForm.fullname} onChange={(e) => setEditForm({ ...editForm, fullname: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={editForm.role} onValueChange={(v) => setEditForm({ ...editForm, role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="STUDENT">STUDENT</SelectItem>
                  <SelectItem value="ADMIN">ADMIN</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={saveEdit} className="bg-primary text-primary-foreground hover:bg-primary/90">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
