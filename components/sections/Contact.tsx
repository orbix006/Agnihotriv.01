'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Sparkles } from 'lucide-react';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { consultationSchema, ConsultationFormData } from '@/lib/validations/consultation';
import { useToast } from '@/components/ui/Toast';
import { SectionHeading } from '@/components/ui/SectionHeading';

const EVENT_TYPE_OPTIONS = [
  { value: '', label: 'Select event type' },
  { value: 'Corporate Event / Summit', label: 'Corporate Event / Summit' },
  { value: 'Luxury Hotel / Resort Soirée', label: 'Luxury Hotel / Resort Soirée' },
  { value: 'Private Celebration / Salon', label: 'Private Celebration / Salon' },
  { value: 'Cultural Evening / Festival', label: 'Cultural Evening / Festival' },
  { value: 'Brand Launch / VIP Showcase', label: 'Brand Launch / VIP Showcase' },
  { value: 'Wedding Ceremony / Reception', label: 'Wedding Ceremony / Reception' },
  { value: 'Solo Classical Recital', label: 'Solo Classical Recital' },
  { value: 'Other Musical Collaboration', label: 'Other Musical Collaboration' },
];

export function Contact() {
  const [serverError, setServerError] = useState('');
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ConsultationFormData>({
    resolver: zodResolver(consultationSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      city: '',
      pinCode: '',
      instrument: '',
      projectType: '',
      eventName: '',
      eventDate: '',
      message: '',
    },
  });

  // Listen for custom event enquiry selection, hash changes, or initial URL parameters to pre-fill event inquiry
  React.useEffect(() => {
    const applyEventSelection = (eventName: string) => {
      if (!eventName) return;
      setValue('eventName', eventName);

      // Intelligently map event title to matching dropdown option if applicable
      const lower = eventName.toLowerCase();
      if (lower.includes('corporate') || lower.includes('summit')) {
        setValue('projectType', 'Corporate Event / Summit');
      } else if (lower.includes('hotel') || lower.includes('resort')) {
        setValue('projectType', 'Luxury Hotel / Resort Soirée');
      } else if (lower.includes('private') || lower.includes('celebration') || lower.includes('salon')) {
        setValue('projectType', 'Private Celebration / Salon');
      } else if (lower.includes('cultural') || lower.includes('festival')) {
        setValue('projectType', 'Cultural Evening / Festival');
      } else if (lower.includes('brand') || lower.includes('launch') || lower.includes('vip')) {
        setValue('projectType', 'Brand Launch / VIP Showcase');
      } else if (lower.includes('wedding')) {
        setValue('projectType', 'Wedding Ceremony / Reception');
      } else if (lower.includes('recital') || lower.includes('classical')) {
        setValue('projectType', 'Solo Classical Recital');
      } else {
        setValue('projectType', 'Other Musical Collaboration');
      }

      setValue('message', `Inquiry regarding performance booking for "${eventName}".`);
    };

    const handleUrlCheck = () => {
      if (typeof window === 'undefined') return;
      const hash = window.location.hash;
      let eventParam = '';

      if (hash.includes('?')) {
        const queryPart = hash.split('?')[1];
        const params = new URLSearchParams(queryPart);
        eventParam = params.get('event') || '';
      } else {
        const urlParams = new URLSearchParams(window.location.search);
        eventParam = urlParams.get('event') || '';
      }

      if (eventParam) {
        applyEventSelection(eventParam);
      }

      // If page opened with #contact in hash, smoothly scroll to contact section
      if (window.location.hash.startsWith('#contact')) {
        setTimeout(() => {
          const el = document.getElementById('contact');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 150);
      }
    };

    const handleCustomEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ eventName: string }>;
      if (customEvent.detail?.eventName) {
        applyEventSelection(customEvent.detail.eventName);
      }
    };

    handleUrlCheck();
    window.addEventListener('hashchange', handleUrlCheck);
    window.addEventListener('select-event-enquiry', handleCustomEvent);

    return () => {
      window.removeEventListener('hashchange', handleUrlCheck);
      window.removeEventListener('select-event-enquiry', handleCustomEvent);
    };
  }, [setValue]);

  const onSubmit = async (data: ConsultationFormData) => {
    setServerError('');
    toast('Transmitting your performance enquiry...', 'loading');
    try {
      const res = await fetch('/api/consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        toast('Enquiry received. Anubhuti will get back to you shortly.', 'success');
        reset();
      } else {
        const errMsg = result.message || result.error || 'Submission failed. Please reach out via WhatsApp.';
        setServerError(errMsg);
        toast(errMsg, 'error');
      }
    } catch (_err: any) {
      toast('Network error. Please try again or reach out directly.', 'error');
      setServerError('Unable to reach server. Please connect directly or try again.');
    }
  };

  return (
    <section id="contact" className="section-pad bg-onyx relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute left-1/4 top-1/4 w-[600px] h-[600px] rounded-full bg-gold/[0.015] blur-[160px] pointer-events-none" />
      <div className="absolute right-1/4 bottom-1/4 w-[500px] h-[500px] rounded-full bg-gold/[0.01] blur-[140px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-5xl">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <SectionHeading
            eyebrow="Booking Enquiry"
            heading="Let's Create Something Memorable."
            center
          />
          <p className="font-jost text-muted text-base md:text-lg leading-relaxed font-light mt-4">
            Whether you are planning a corporate gathering, cultural evening, private celebration, or a special event, I would love to explore how music can make the occasion more memorable.
          </p>
        </div>

        {/* ── EXPANDED FULL-WIDTH BOOKING ENQUIRY FORM CONTAINER ── */}
        <div className="bg-warm-black p-8 sm:p-12 md:p-16 border border-gold/25 shadow-2xl relative overflow-hidden">
          {/* Subtle decorative gold corner accent */}
          <div className="absolute top-0 right-0 w-36 h-36 bg-gold/[0.03] rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-36 h-36 bg-gold/[0.02] rounded-full blur-2xl pointer-events-none" />

          {/* Form Header inside Container */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 mb-10 border-b border-gold/15">
            <div>
              <span className="font-jost text-[10px] uppercase tracking-[0.25em] text-gold block mb-1">
                Performance Reservation
              </span>
              <h3 className="font-cormorant text-2xl sm:text-3xl text-ivory font-light">
                Reserve a Performance Date
              </h3>
            </div>
            <div className="flex items-center gap-2 text-muted font-jost text-xs">
              <Sparkles className="w-4 h-4 text-gold/80" />
              <span>Personalized repertoire &amp; staging</span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Row 1: Name & Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
              <div>
                <Input
                  label="Your Name *"
                  placeholder="e.g. Maya Sharma"
                  {...register('name')}
                  error={errors.name?.message}
                />
              </div>
              <div>
                <Input
                  label="Email Address *"
                  type="email"
                  placeholder="e.g. maya@example.com"
                  {...register('email')}
                  error={errors.email?.message}
                />
              </div>
            </div>

            {/* Row 2: Phone & Event Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
              <div>
                <Input
                  label="Phone Number *"
                  placeholder="+91 98765 43210"
                  {...register('phone')}
                  error={errors.phone?.message}
                />
              </div>
              <div>
                <Select
                  label="Event Type *"
                  options={EVENT_TYPE_OPTIONS}
                  {...register('projectType')}
                  error={errors.projectType?.message}
                />
              </div>
            </div>

            {/* Row 3: Event Name & Event Date (Where relevant / optional) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
              <div>
                <Input
                  label="Event Name (Optional)"
                  placeholder="e.g. Annual Leadership Summit"
                  {...register('eventName')}
                  error={errors.eventName?.message}
                />
              </div>
              <div>
                <Input
                  label="Event Date (Optional)"
                  type="date"
                  placeholder="DD/MM/YYYY"
                  {...register('eventDate')}
                  error={errors.eventDate?.message}
                />
              </div>
            </div>

            {/* Row 4: Message / Enquiry Details */}
            <div>
              <Textarea
                label="Message / Enquiry Details *"
                rows={5}
                placeholder="Please share event venue, acoustic preferences, timing, expected audience, or any specific musical or repertoire requests..."
                {...register('message')}
                error={errors.message?.message}
              />
            </div>

            {serverError && (
              <div className="p-4 bg-red-950/40 border border-red-500/40 text-red-200 text-xs">
                {serverError}
              </div>
            )}

            {/* Submit Action */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-gold/15">
              <p className="font-jost text-xs text-muted leading-relaxed font-light text-center sm:text-left">
                Inquiries are answered personally within 24 hours. A digital grand piano setup can be provided upon request.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto flex-shrink-0 inline-flex items-center justify-center gap-3 px-10 py-4 bg-gold text-onyx font-jost text-xs tracking-[0.25em] uppercase font-medium hover:bg-gold-light transition-all duration-300 disabled:opacity-50 shadow-lg shadow-gold/10"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Transmitting Enquiry...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Submit Performance Enquiry</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

      </div>
    </section>
  );
}
