import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, MapPin, Phone, Send, Youtube } from 'lucide-react';
import { usePublicSettings, useSubmitEnquiry } from '@/hooks/usePublicQueries';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useToast } from '@/context/ToastContext';
import { DEFAULT_SITE_SETTINGS, YOUTUBE_CHANNEL_URL } from '@/utils/siteDefaults';
import { getSafeExternalUrl } from '@/utils/formatters';
import PageBanner from '@/components/ui/PageBanner';
import Button from '@/components/ui/Button';

const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(100),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .max(20, 'Phone number is too long')
    .optional()
    .or(z.literal('')),
  subject: z.string().trim().min(3, 'Please enter a subject').max(150),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message cannot exceed 2000 characters'),
  website: z.string().max(0).optional(), // Honeypot spam trap
});

export default function ContactPage() {
  usePageMeta({
    title: 'Contact',
    description:
      'Send an enquiry or question to Shalini Shekhawat through the Earn With Shalini contact page.',
  });

  const { showToast } = useToast();
  const { data: settingsData } = usePublicSettings();
  const submitMutation = useSubmitEnquiry();
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const settings = settingsData || DEFAULT_SITE_SETTINGS;
  const contact = settings.contact || {};
  const youtubeUrl =
    getSafeExternalUrl(settings.socialLinks?.youtube) || YOUTUBE_CHANNEL_URL;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
      website: '',
    },
  });

  const onSubmit = async (values) => {
    try {
      await submitMutation.mutateAsync(values);
      setSubmittedSuccess(true);
      reset();
      showToast({
        type: 'success',
        title: 'Enquiry sent',
        message: 'Thank you for reaching out. Shalini will review your message soon.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Unable to send message',
        message: err?.message || 'Please check your input and try again.',
      });
    }
  };

  return (
    <>
      <PageBanner
        eyebrow="Get in Touch"
        title="Contact Shalini"
        description="Have a question about courses, educational videos, or learning resources? Send a message using the form below."
      />

      <section className="py-14 sm:py-18">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-cream-200 bg-white p-7 shadow-card">
              <h2 className="font-display text-xl font-bold text-charcoal-900">
                Connect with Earn With Shalini
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-500">
                Use this form for course questions, learning resource requests, or general
                educational enquiries.
              </p>

              {contact.showPublicContactInfo &&
                (contact.publicEmail || contact.publicPhone || contact.location) && (
                  <div className="mt-6 space-y-3 border-t border-cream-100 pt-5 text-sm text-charcoal-700">
                    {contact.publicEmail && (
                      <div className="flex items-center gap-3">
                        <Mail className="h-4 w-4 shrink-0 text-forest-700" />
                        <a href={`mailto:${contact.publicEmail}`} className="hover:underline">
                          {contact.publicEmail}
                        </a>
                      </div>
                    )}
                    {contact.publicPhone && (
                      <div className="flex items-center gap-3">
                        <Phone className="h-4 w-4 shrink-0 text-forest-700" />
                        <span>{contact.publicPhone}</span>
                      </div>
                    )}
                    {contact.location && (
                      <div className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 shrink-0 text-forest-700" />
                        <span>{contact.location}</span>
                      </div>
                    )}
                  </div>
                )}

              <div className="mt-6 border-t border-cream-100 pt-5">
                <Button href={youtubeUrl} external variant="outline" size="md" className="w-full">
                  <Youtube className="h-4 w-4 text-red-600" />
                  <span>Visit @EarnWithShalini on YouTube</span>
                </Button>
              </div>
            </div>

            <div className="rounded-3xl border border-forest-200 bg-forest-50/70 p-6 text-xs leading-relaxed text-charcoal-700">
              <strong className="font-semibold text-forest-900">Privacy Note: </strong>
              Your contact details are stored securely for enquiry responses only and are never
              displayed publicly.
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-card sm:p-8">
              {submittedSuccess ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest-50 text-forest-800">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold text-charcoal-900">
                    Message Received
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal-500">
                    Thank you for contacting Earn With Shalini. Your enquiry has been saved for
                    review.
                  </p>
                  <Button
                    onClick={() => setSubmittedSuccess(false)}
                    variant="forest"
                    className="mt-6"
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                  {/* Honeypot field hidden from human visitors */}
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                    {...register('website')}
                  />

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        placeholder="Your name"
                        className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50/50 px-4 py-3 text-sm text-charcoal-900 focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                        {...register('name')}
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50/50 px-4 py-3 text-sm text-charcoal-900 focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                        {...register('email')}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700"
                      >
                        Phone Number (Optional)
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        placeholder="+91 ..."
                        className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50/50 px-4 py-3 text-sm text-charcoal-900 focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                        {...register('phone')}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700"
                      >
                        Subject *
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        placeholder="Course / Topic / General enquiry"
                        className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50/50 px-4 py-3 text-sm text-charcoal-900 focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                        {...register('subject')}
                      />
                      {errors.subject && (
                        <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      placeholder="Write your question or message here..."
                      className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50/50 px-4 py-3 text-sm text-charcoal-900 focus:border-forest-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-700/15"
                      {...register('message')}
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    variant="gold"
                    size="lg"
                    disabled={isSubmitting || submitMutation.isPending}
                    className="w-full sm:w-auto"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {isSubmitting || submitMutation.isPending
                        ? 'Sending Message...'
                        : 'Send Message'}
                    </span>
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
