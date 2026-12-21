"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  resetPasswordAction,
  updateAdminProfileAction,
} from "@/actions/auth.actions";
import { updateSiteSettingsAction } from "@/actions/settings.actions";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { AdminUser, SiteSettings } from "@/types/database";

interface SettingsManagerProps {
  initialSettings: SiteSettings;
  admin: AdminUser;
}

export function SettingsManager({
  initialSettings,
  admin,
}: SettingsManagerProps) {
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);

  const [adminFullName, setAdminFullName] = useState(admin.full_name ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const res = await updateSiteSettingsAction({
      business_name: settings.business_name,
      owner_name: settings.owner_name,
      tagline: settings.tagline,
      experience_years: settings.experience_years,
      location: settings.location,
      mobile_number: settings.mobile_number ?? "",
      whatsapp_number: settings.whatsapp_number ?? "",
      email: settings.email ?? "",
      address: settings.address ?? "",
      google_maps_url: settings.google_maps_url ?? "",
      google_maps_embed_url: settings.google_maps_embed_url ?? "",
      logo_url: settings.logo_url ?? "",
      hero_image_url: settings.hero_image_url ?? "",
      about_image_url: settings.about_image_url ?? "",
      instagram_url: settings.instagram_url ?? "",
      facebook_url: settings.facebook_url ?? "",
      youtube_url: settings.youtube_url ?? "",
      footer_text: settings.footer_text ?? "",
      seo_title: settings.seo_title ?? "",
      seo_description: settings.seo_description ?? "",
      seo_keywords: settings.seo_keywords ?? "",
      watermark_enabled: false,
      watermark_text: settings.watermark_text ?? settings.business_name,
    });
    setSaving(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to save settings.");
      return;
    }

    setSettings(res.data);
    router.refresh();
    toast.success("Settings saved.");
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    const res = await updateAdminProfileAction({ full_name: adminFullName });
    setSavingProfile(false);

    if (!res.success) {
      toast.error(res.error || "Could not update administrator profile.");
      return;
    }

    router.refresh();
    toast.success("Administrator profile updated.");
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingPassword(true);
    const res = await resetPasswordAction({ password, confirmPassword });
    setUpdatingPassword(false);

    if (!res.success) {
      toast.error(res.error || "Could not update password.");
      return;
    }

    setPassword("");
    setConfirmPassword("");
    toast.success("Administrator password updated.");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Configure business details, contact numbers, Google Maps, SEO, and admin security.
        </p>
      </div>

      <Tabs defaultValue="business">
        <TabsList className="flex-wrap">
          <TabsTrigger value="business">Business &amp; Branding</TabsTrigger>
          <TabsTrigger value="contact">Contact &amp; Maps</TabsTrigger>
          <TabsTrigger value="seo">Social &amp; SEO</TabsTrigger>
          <TabsTrigger value="account">Admin Account</TabsTrigger>
        </TabsList>

        <TabsContent value="business">
          <form onSubmit={handleSaveSettings}>
            <Card>
              <CardHeader>
                <CardTitle>Business Information &amp; Preferences</CardTitle>
                <CardDescription>
                  Core studio identity and footer copy displayed across the public site.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <ImageUploader
                  bucket="branding"
                  folder="logo"
                  label="Studio Logo (optional)"
                  value={settings.logo_url ?? ""}
                  onUploaded={({ url }) =>
                    setSettings({ ...settings, logo_url: url })
                  }
                  onClear={() => setSettings({ ...settings, logo_url: null })}
                />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Business Name</Label>
                    <Input
                      value={settings.business_name}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          business_name: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Owner Name</Label>
                    <Input
                      value={settings.owner_name}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          owner_name: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label>Location</Label>
                    <Input
                      value={settings.location}
                      onChange={(e) =>
                        setSettings({ ...settings, location: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Experience (Years)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={settings.experience_years}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          experience_years: Number(e.target.value) || 0,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Tagline</Label>
                    <Input
                      value={settings.tagline}
                      onChange={(e) =>
                        setSettings({ ...settings, tagline: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Footer Text</Label>
                  <Textarea
                    value={settings.footer_text ?? ""}
                    onChange={(e) =>
                      setSettings({ ...settings, footer_text: e.target.value })
                    }
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={saving}>
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Save Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>
        </TabsContent>

        <TabsContent value="contact">
          <form onSubmit={handleSaveSettings}>
            <Card>
              <CardHeader>
                <CardTitle>Contact &amp; Google Maps Location</CardTitle>
                <CardDescription>
                  Leave any unconfirmed field blank until ready; placeholders will show safely on the public site.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label>Mobile Number</Label>
                    <Input
                      placeholder="+91 98XXXXXXXX"
                      value={settings.mobile_number ?? ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          mobile_number: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>WhatsApp Number</Label>
                    <Input
                      placeholder="+91 98XXXXXXXX"
                      value={settings.whatsapp_number ?? ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          whatsapp_number: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Studio Email</Label>
                    <Input
                      type="email"
                      placeholder="studio@example.com"
                      value={settings.email ?? ""}
                      onChange={(e) =>
                        setSettings({ ...settings, email: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Studio Address</Label>
                  <Textarea
                    placeholder="Street address, Satara, Maharashtra, India"
                    value={settings.address ?? ""}
                    onChange={(e) =>
                      setSettings({ ...settings, address: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Google Maps Link</Label>
                    <Input
                      type="url"
                      placeholder="https://maps.google.com/..."
                      value={settings.google_maps_url ?? ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          google_maps_url: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Google Maps Embed URL</Label>
                    <Input
                      type="url"
                      placeholder="https://www.google.com/maps/embed?pb=..."
                      value={settings.google_maps_embed_url ?? ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          google_maps_embed_url: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={saving}>
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Save Contact Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>
        </TabsContent>

        <TabsContent value="seo">
          <form onSubmit={handleSaveSettings}>
            <Card>
              <CardHeader>
                <CardTitle>Social Media &amp; Website SEO</CardTitle>
                <CardDescription>
                  Configure social links and metadata used by search engines and social sharing.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label>Instagram URL</Label>
                    <Input
                      type="url"
                      placeholder="https://instagram.com/..."
                      value={settings.instagram_url ?? ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          instagram_url: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Facebook URL</Label>
                    <Input
                      type="url"
                      placeholder="https://facebook.com/..."
                      value={settings.facebook_url ?? ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          facebook_url: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>YouTube Channel URL</Label>
                    <Input
                      type="url"
                      placeholder="https://youtube.com/@..."
                      value={settings.youtube_url ?? ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          youtube_url: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>SEO Page Title</Label>
                  <Input
                    value={settings.seo_title ?? ""}
                    onChange={(e) =>
                      setSettings({ ...settings, seo_title: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>SEO Meta Description</Label>
                  <Textarea
                    value={settings.seo_description ?? ""}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        seo_description: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>SEO Keywords (comma-separated)</Label>
                  <Input
                    value={settings.seo_keywords ?? ""}
                    onChange={(e) =>
                      setSettings({ ...settings, seo_keywords: e.target.value })
                    }
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={saving}>
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Save SEO Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>
        </TabsContent>

        <TabsContent value="account" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#6038F5]" />
                Current Administrator
              </CardTitle>
              <CardDescription>
                Admin accounts are provisioned strictly through Supabase administrative controls.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {adminFullName || "Studio Administrator"}
                  </p>
                  <p className="text-xs text-gray-500">{admin.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="default" className="capitalize">
                    {admin.role.replace(/_/g, " ")}
                  </Badge>
                  <Badge variant="success">Active</Badge>
                </div>
              </div>

              <form
                onSubmit={handleProfileSave}
                className="flex max-w-md flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-end"
              >
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor="admin_full_name">Display Name</Label>
                  <Input
                    id="admin_full_name"
                    value={adminFullName}
                    onChange={(e) => setAdminFullName(e.target.value)}
                    minLength={2}
                    required
                  />
                </div>
                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? "Saving..." : "Update Name"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#6038F5]" />
                Change Password
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handlePasswordChange}
                className="max-w-md space-y-4"
              >
                <div className="space-y-1.5">
                  <Label>New Password</Label>
                  <Input
                    type="password"
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Confirm New Password</Label>
                  <Input
                    type="password"
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" disabled={updatingPassword}>
                  {updatingPassword ? "Updating..." : "Update Password"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
