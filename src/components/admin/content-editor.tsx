"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { updateWebsiteContentAction } from "@/actions/content.actions";
import { updateSiteSettingsAction } from "@/actions/settings.actions";
import { ImageUploader } from "@/components/admin/image-uploader";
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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { SiteSettings, WebsiteContent } from "@/types/database";

interface ContentEditorProps {
  initialSettings: SiteSettings;
  initialSections: WebsiteContent[];
}

const SECTION_LABELS: Record<string, string> = {
  home: "Home / Hero",
  about: "About Us",
  services: "Services Intro",
  gallery: "Our Work Intro",
  contact: "Contact Section",
};

export function ContentEditor({
  initialSettings,
  initialSections,
}: ContentEditorProps) {
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [sections, setSections] = useState<WebsiteContent[]>(initialSections);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingSection, setSavingSection] = useState<string | null>(null);

  const handleSaveStudioDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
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
    });
    setSavingSettings(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to save studio details.");
      return;
    }

    setSettings(res.data);
    router.refresh();
    toast.success("Studio content and images saved.");
  };

  const handleSaveSection = async (section: WebsiteContent) => {
    setSavingSection(section.section_key);
    const res = await updateWebsiteContentAction({
      section_key: section.section_key,
      title: section.title ?? "",
      subtitle: section.subtitle ?? "",
      description: section.description ?? "",
      image_url: section.image_url ?? "",
      button_text: section.button_text ?? "",
      button_link: section.button_link ?? "",
      is_published: section.is_published,
    });
    setSavingSection(null);

    if (!res.success || !res.data) {
      toast.error(res.error || "Failed to save section.");
      return;
    }

    setSections((prev) =>
      prev.map((item) =>
        item.section_key === section.section_key ? res.data! : item
      )
    );
    router.refresh();
    toast.success(`${SECTION_LABELS[section.section_key]} updated.`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Content Editor</h1>
        <p className="mt-1 text-sm text-gray-500">
          Update studio photography, section copy, contact details, and footer text.
        </p>
      </div>

      <Tabs defaultValue="studio">
        <TabsList className="flex-wrap">
          <TabsTrigger value="studio">Studio Identity &amp; Media</TabsTrigger>
          <TabsTrigger value="sections">Website Sections</TabsTrigger>
        </TabsList>

        <TabsContent value="studio">
          <form onSubmit={handleSaveStudioDetails} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Hero &amp; About Images</CardTitle>
                <CardDescription>
                  Upload your primary wedding hero photograph and Mahesh Tone portrait.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <ImageUploader
                  bucket="website-media"
                  folder="hero"
                  label="Hero Wedding Photograph"
                  value={settings.hero_image_url ?? ""}
                  onUploaded={({ url }) =>
                    setSettings({ ...settings, hero_image_url: url })
                  }
                  onClear={() =>
                    setSettings({ ...settings, hero_image_url: null })
                  }
                />
                <ImageUploader
                  bucket="website-media"
                  folder="about"
                  label="Photographer Portrait (About Us)"
                  value={settings.about_image_url ?? ""}
                  onUploaded={({ url }) =>
                    setSettings({ ...settings, about_image_url: url })
                  }
                  onClear={() =>
                    setSettings({ ...settings, about_image_url: null })
                  }
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Business &amp; Contact Information</CardTitle>
                <CardDescription>
                  Shown across the header, hero, contact section, and footer.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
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
                    <Label>Photographer / Owner Name</Label>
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
                  <div className="space-y-1.5 md:col-span-2">
                    <Label>Tagline</Label>
                    <Input
                      value={settings.tagline}
                      onChange={(e) =>
                        setSettings({ ...settings, tagline: e.target.value })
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
                </div>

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
                    <Label>Email Address</Label>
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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Studio Address</Label>
                    <Textarea
                      placeholder="Full studio street address in Satara..."
                      value={settings.address ?? ""}
                      onChange={(e) =>
                        setSettings({ ...settings, address: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Footer Description</Label>
                    <Textarea
                      value={settings.footer_text ?? ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          footer_text: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Google Maps Share Link</Label>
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

                <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={savingSettings}>
                    {savingSettings ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>
        </TabsContent>

        <TabsContent value="sections" className="space-y-6">
          {sections.map((section) => (
            <Card key={section.section_key}>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>
                    {SECTION_LABELS[section.section_key] ??
                      section.section_key}
                  </CardTitle>
                  <CardDescription>
                    Section key: <code className="font-mono">{section.section_key}</code>
                  </CardDescription>
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <Switch
                    checked={section.is_published}
                    onCheckedChange={(checked) =>
                      setSections((prev) =>
                        prev.map((s) =>
                          s.section_key === section.section_key
                            ? { ...s, is_published: checked }
                            : s
                        )
                      )
                    }
                  />
                  Published
                </label>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Heading / Title</Label>
                    <Input
                      value={section.title ?? ""}
                      onChange={(e) =>
                        setSections((prev) =>
                          prev.map((s) =>
                            s.section_key === section.section_key
                              ? { ...s, title: e.target.value }
                              : s
                          )
                        )
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Subtitle / Tagline</Label>
                    <Input
                      value={section.subtitle ?? ""}
                      onChange={(e) =>
                        setSections((prev) =>
                          prev.map((s) =>
                            s.section_key === section.section_key
                              ? { ...s, subtitle: e.target.value }
                              : s
                          )
                        )
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Description</Label>
                  <Textarea
                    rows={4}
                    value={section.description ?? ""}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((s) =>
                          s.section_key === section.section_key
                            ? { ...s, description: e.target.value }
                            : s
                        )
                      )
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Primary Button Text (optional)</Label>
                    <Input
                      value={section.button_text ?? ""}
                      onChange={(e) =>
                        setSections((prev) =>
                          prev.map((s) =>
                            s.section_key === section.section_key
                              ? { ...s, button_text: e.target.value }
                              : s
                          )
                        )
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Primary Button Link (optional)</Label>
                    <Input
                      value={section.button_link ?? ""}
                      onChange={(e) =>
                        setSections((prev) =>
                          prev.map((s) =>
                            s.section_key === section.section_key
                              ? { ...s, button_link: e.target.value }
                              : s
                          )
                        )
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="button"
                    disabled={savingSection === section.section_key}
                    onClick={() => handleSaveSection(section)}
                  >
                    {savingSection === section.section_key ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Section
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
