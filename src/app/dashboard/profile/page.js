"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/dashboard/Toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/dashboard/FormField";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: name.trim() };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Failed to update profile", "error");
        return;
      }
      showToast("Profile updated successfully", "success");
      setCurrentPassword("");
      setNewPassword("");
      refreshUser();
    } catch {
      showToast("Network error updating profile", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#121417]">My Admin Profile</h1>
        <p className="text-xs text-slate-500">Update your display name or rotate your login password.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Credentials</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <FormField label="Email">
              <Input value={user?.email || ""} disabled className="bg-slate-50" />
            </FormField>

            <FormField label="Full Name" required>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </FormField>

            <div className="border-t border-[#E2E4E8] pt-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Change Password (Optional)
              </p>
              <FormField label="Current Password">
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Required only when changing password"
                />
              </FormField>
              <FormField label="New Password (min 8 chars)">
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep existing password"
                />
              </FormField>
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
