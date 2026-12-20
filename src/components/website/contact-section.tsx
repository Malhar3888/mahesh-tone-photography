"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { submitInquiryAction } from "@/actions/inquiry.actions";
import { trackEvent } from "@/lib/analytics";
import {
  formatPhoneForTel,
  formatPhoneForWhatsApp,
} from "@/lib/utils";
import type { SiteSettings, WebsiteContent } from "@/types/database";
import { inquirySchema, type InquiryInput } from "@/validations/inquiry.schema";

interface ContactSectionProps {
  settings: SiteSettings;
  content: WebsiteContent;
}

const EVENT_TYPE_OPTIONS = [
  "Wedding",
  "Engagement",
  "Family Occasion",
  "Other Ceremony",
] as const;

export function ContactSection({ settings, content }: ContactSectionProps) {
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const telHref = formatPhoneForTel(settings.mobile_number);
  const whatsappDigits = formatPhoneForWhatsApp(settings.whatsapp_number);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryInput>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      full_name: "",
      mobile_number: "",
      email: "",
      event_type: "Wedding",
      event_date: "",
      event_venue: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: InquiryInput) => {
    setSubmittedSuccess(false);
    const result = await submitInquiryAction(values);

    if (!result.success) {
      toast.error(result.error || "Could not submit your inquiry.");
      return;
    }

    setSubmittedSuccess(true);
    trackEvent("inquiry_submit", {
      event_type: values.event_type || "Unspecified",
    });
    toast.success("Thank you! Your inquiry has been received.");
    reset();
  };

  return (
    <section id="contact" className="bg-[#F1ECE5] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-accent text-base tracking-[0.22em] text-[#A58B70] uppercase">
            {content.subtitle || "Let's Talk About Your Celebration"}
          </p>
          <h2 className="font-heading mt-3 text-3xl font-normal text-[#262626] sm:text-5xl">
            {content.title === "Contact"
              ? "Contact Mahesh Tone Photography"
              : content.title || "Contact Mahesh Tone Photography"}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#77716A] sm:text-base">
            {content.description ||
              "Tell us the date and venue of your event, and let's have a relaxed conversation."}
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Contact Information & Map */}
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-[#E8E2DA] bg-[#FAF9F6] p-8">
              <h3 className="font-heading text-2xl text-[#262626]">
                Studio Details
              </h3>
              <p className="mt-2 text-sm text-[#77716A]">
                {settings.business_name} · {settings.location}
              </p>
              {(settings.google_rating ?? 0) > 0 &&
              (settings.google_reviews_count ?? 0) > 0 ? (
                <div className="mt-3 inline-flex items-center gap-1.5 border border-[#E8E2DA] bg-white px-3 py-1 text-xs text-[#262626]">
                  <Star className="h-3.5 w-3.5 fill-[#A58B70] text-[#A58B70]" />
                  <span className="font-medium">
                    {(settings.google_rating ?? 5.0).toFixed(1)}
                  </span>
                  <span className="text-[#77716A]">
                    ({settings.google_reviews_count ?? 54} Google Reviews)
                  </span>
                </div>
              ) : null}

              <div className="mt-8 space-y-6">
                {/* Mobile / Click-to-call */}
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#E8E2DA] bg-white text-[#A58B70]">
                    <Phone className="h-4 w-4 stroke-[1.5]" />
                  </div>
                  <div>
                    <p className="text-xs tracking-[0.16em] text-[#77716A] uppercase">
                      Mobile
                    </p>
                    {telHref && settings.mobile_number ? (
                      <a
                        href={`tel:${telHref}`}
                        onClick={() => trackEvent("phone_click", { source: "contact_section" })}
                        className="mt-1 inline-block text-base font-medium text-[#262626] transition-colors hover:text-[#A58B70]"
                      >
                        {settings.mobile_number}
                      </a>
                    ) : (
                      <p className="mt-1 text-sm text-[#77716A]">
                        Will be updated shortly — please use the inquiry form.
                      </p>
                    )}
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#E8E2DA] bg-white text-[#A58B70]">
                    <MessageCircle className="h-4 w-4 stroke-[1.5]" />
                  </div>
                  <div>
                    <p className="text-xs tracking-[0.16em] text-[#77716A] uppercase">
                      WhatsApp
                    </p>
                    {whatsappDigits && settings.whatsapp_number ? (
                      <a
                        href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                          `Hello ${settings.owner_name}, I would like to inquire about photography & videography for our upcoming event.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent("whatsapp_click", { source: "contact_section" })}
                        className="mt-1 inline-block text-base font-medium text-[#262626] transition-colors hover:text-[#A58B70]"
                      >
                        Chat on WhatsApp ({settings.whatsapp_number})
                      </a>
                    ) : (
                      <p className="mt-1 text-sm text-[#77716A]">
                        WhatsApp number will be updated shortly.
                      </p>
                    )}
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#E8E2DA] bg-white text-[#A58B70]">
                    <Mail className="h-4 w-4 stroke-[1.5]" />
                  </div>
                  <div>
                    <p className="text-xs tracking-[0.16em] text-[#77716A] uppercase">
                      Email
                    </p>
                    {settings.email ? (
                      <a
                        href={`mailto:${settings.email}`}
                        className="mt-1 inline-block break-all text-base font-medium text-[#262626] transition-colors hover:text-[#A58B70]"
                      >
                        {settings.email}
                      </a>
                    ) : (
                      <p className="mt-1 text-sm text-[#77716A]">
                        Email address will be updated shortly.
                      </p>
                    )}
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#E8E2DA] bg-white text-[#A58B70]">
                    <MapPin className="h-4 w-4 stroke-[1.5]" />
                  </div>
                  <div>
                    <p className="text-xs tracking-[0.16em] text-[#77716A] uppercase">
                      Studio Address
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#262626]">
                      {settings.address || settings.location}
                    </p>
                    {settings.google_maps_url ? (
                      <a
                        href={settings.google_maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-xs tracking-[0.14em] text-[#A58B70] uppercase underline underline-offset-4 hover:text-[#262626]"
                      >
                        Open in Google Maps
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            {/* Google Maps Embed */}
            {settings.google_maps_embed_url ? (
              <div className="overflow-hidden border border-[#E8E2DA] bg-white">
                <iframe
                  src={settings.google_maps_embed_url}
                  title={`${settings.business_name} Location Map`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 w-full border-0"
                />
              </div>
            ) : (
              <div className="border border-[#E8E2DA] bg-[#FAF9F6] p-6 text-center">
                <MapPin className="mx-auto h-5 w-5 text-[#A58B70] stroke-[1.5]" />
                <p className="mt-2 text-xs tracking-[0.16em] text-[#77716A] uppercase">
                  Serving {settings.location} &amp; Surrounding Regions
                </p>
              </div>
            )}
          </div>

          {/* Contact Inquiry Form */}
          <div className="border border-[#E8E2DA] bg-[#FAF9F6] p-8 sm:p-10 lg:col-span-7">
            <h3 className="font-heading text-2xl text-[#262626]">
              Send an Inquiry
            </h3>
            <p className="mt-2 text-sm text-[#77716A]">
              Share a few details about your upcoming occasion and we will get
              back to you promptly.
            </p>

            {submittedSuccess && (
              <div
                role="status"
                className="mt-6 flex items-start gap-3 border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-medium">
                    Inquiry received successfully.
                  </p>
                  <p className="mt-1 text-emerald-800">
                    Thank you for reaching out to {settings.business_name}. We
                    will contact you shortly.
                  </p>
                </div>
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-8 space-y-5"
              noValidate
            >
              {/* Anti-spam honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                {...register("website")}
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="full_name"
                    className="block text-xs font-medium tracking-[0.14em] text-[#262626] uppercase"
                  >
                    Full Name *
                  </label>
                  <input
                    id="full_name"
                    type="text"
                    placeholder="Your full name"
                    {...register("full_name")}
                    className="mt-2 h-11 w-full border border-[#E8E2DA] bg-white px-3.5 text-sm text-[#262626] placeholder:text-[#77716A]/60 focus:border-[#A58B70] focus:outline-none"
                  />
                  {errors.full_name && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.full_name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="mobile_number"
                    className="block text-xs font-medium tracking-[0.14em] text-[#262626] uppercase"
                  >
                    Mobile Number *
                  </label>
                  <input
                    id="mobile_number"
                    type="tel"
                    placeholder="+91 98XXXXXXXX"
                    {...register("mobile_number")}
                    className="mt-2 h-11 w-full border border-[#E8E2DA] bg-white px-3.5 text-sm text-[#262626] placeholder:text-[#77716A]/60 focus:border-[#A58B70] focus:outline-none"
                  />
                  {errors.mobile_number && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.mobile_number.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-medium tracking-[0.14em] text-[#262626] uppercase"
                  >
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    {...register("email")}
                    className="mt-2 h-11 w-full border border-[#E8E2DA] bg-white px-3.5 text-sm text-[#262626] placeholder:text-[#77716A]/60 focus:border-[#A58B70] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="event_type"
                    className="block text-xs font-medium tracking-[0.14em] text-[#262626] uppercase"
                  >
                    Event Type
                  </label>
                  <select
                    id="event_type"
                    {...register("event_type")}
                    className="mt-2 h-11 w-full border border-[#E8E2DA] bg-white px-3.5 text-sm text-[#262626] focus:border-[#A58B70] focus:outline-none"
                  >
                    {EVENT_TYPE_OPTIONS.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="event_date"
                    className="block text-xs font-medium tracking-[0.14em] text-[#262626] uppercase"
                  >
                    Event Date
                  </label>
                  <input
                    id="event_date"
                    type="date"
                    {...register("event_date")}
                    className="mt-2 h-11 w-full border border-[#E8E2DA] bg-white px-3.5 text-sm text-[#262626] focus:border-[#A58B70] focus:outline-none"
                  />
                  {errors.event_date && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.event_date.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="event_venue"
                    className="block text-xs font-medium tracking-[0.14em] text-[#262626] uppercase"
                  >
                    Event Venue
                  </label>
                  <input
                    id="event_venue"
                    type="text"
                    placeholder="City or venue name"
                    {...register("event_venue")}
                    className="mt-2 h-11 w-full border border-[#E8E2DA] bg-white px-3.5 text-sm text-[#262626] placeholder:text-[#77716A]/60 focus:border-[#A58B70] focus:outline-none"
                  />
                  {errors.event_venue && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.event_venue.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-xs font-medium tracking-[0.14em] text-[#262626] uppercase"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  rows={4}
                  placeholder="Tell us about your ceremony schedule, rituals, or any questions you have..."
                  {...register("message")}
                  className="mt-2 w-full border border-[#E8E2DA] bg-white px-3.5 py-3 text-sm text-[#262626] placeholder:text-[#77716A]/60 focus:border-[#A58B70] focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-red-600">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-[#262626] px-8 text-xs font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-[#A58B70] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? "Sending..." : content.button_text || "Send Inquiry"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
