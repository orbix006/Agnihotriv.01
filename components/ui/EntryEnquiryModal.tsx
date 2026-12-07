'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

const POPUP_SESSION_KEY = 'anubhuti_entry_enquiry_dismissed';

const ENTRY_EVENT_TYPE_OPTIONS = [
  { value: '', label: 'Select event type' },
  { value: 'Wedding', label: 'Wedding' },
  { value: 'Corporate Event', label: 'Corporate Event' },
  { value: 'Private Event', label: 'Private Event' },
  { value: 'Concert', label: 'Concert' },
  { value: 'Cultural Event', label: 'Cultural Event' },
  { value: 'Other', label: 'Other' },
];

const entryEnquirySchema = z.object({
  fullName: z.string().min(1, 'Full name is required.'),
  email: z.string().min(1, 'Email is required.').email('Email is invalid.'),
  phone: z
    .string()
    .min(1, 'Phone / WhatsApp number is required.')
    .regex(/^[+0-9\s-()]{8,}$/, 'Phone number is invalid.'),
  eventType: z.string().min(1, 'Please select an event type.'),
  eventDate: z.string().optional(),
  eventLocation: z.string().min(1, 'Event location is required.'),
  message: z.string().optional(),
});

type EntryEnquiryFormData = z.infer<typeof entryEnquirySchema>;

export function EntryEnquiryModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EntryEnquiryFormData>({
    resolver: zodResolver(entryEnquirySchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      eventType: '',
      eventDate: '',
      eventLocation: '',
      message: '',
    },
  });

  // Check session persistence & trigger 1.5s entrance delay
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const alreadyDismissed = sessionStorage.getItem(POPUP_SESSION_KEY);
      if (alreadyDismissed) {
        return;
      }
    } catch {
      // Ignore storage access restrictions if any
    }

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(POPUP_SESSION_KEY, 'true');
    } catch {
      // Ignore
    }
  };

  const onSubmit = async (data: EntryEnquiryFormData) => {
    setServerError('');
    try {
      // Formulate payload compatible with /api/consultation
      const payload = {
        name: data.fullName,
        email: data.email,
        phone: data.phone,
        projectType: data.eventType,
        eventName: `${data.eventType} in ${data.eventLocation}`,
        eventDate: data.eventDate || undefined,
        message: [
          `[Entry Popup Enquiry]`,
          `Location: ${data.eventLocation}`,
          data.eventDate ? `Date: ${data.eventDate}` : null,
          data.message ? `Requirements: ${data.message}` : null,
        ]
          .filter(Boolean)
          .join('\n'),
      };

      const res = await fetch('/api/consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setIsSubmitted(true);
        toast('Enquiry received. Anubhuti will connect with you shortly.', 'success');
        try {
          sessionStorage.setItem(POPUP_SESSION_KEY, 'true');
        } catch {
          // Ignore
        }
        setTimeout(() => {
          setIsOpen(false);
          reset();
        }, 2200);
      } else {
        const errMsg = json.message || json.error || 'Submission failed. Please try again.';
        setServerError(errMsg);
        toast(errMsg, 'error');
      }
    } catch {
      setServerError('Unable to transmit enquiry. Please try again or reach out directly.');
      toast('Network error. Please try again.', 'error');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          {/* Subtle Dimming Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl bg-warm-black border border-gold/30 shadow-[0_20px_60px_rgba(0,0,0,0.65)] overflow-hidden z-10 my-auto rounded-none"
            role="dialog"
            aria-modal="true"
            aria-labelledby="entry-enquiry-title"
          >
            {/* Subtle top gold accent bar */}
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-gold to-transparent" />

            {/* Close (X) Button */}
            <button
              onClick={handleClose}
              type="button"
              className="absolute top-4 right-4 z-20 p-2 text-muted hover:text-gold transition-colors duration-200 focus:outline-none"
              aria-label="Close enquiry modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 sm:p-9 md:p-10">
              {/* Header */}
              <div className="text-center max-w-md mx-auto mb-7">
                <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-gold/10 border border-gold/30 text-gold font-jost text-[9px] uppercase tracking-[0.25em] mb-2.5">
                  <Sparkles className="w-3 h-3 text-gold" />
                  <span>Performance Enquiries</span>
                </div>
                <h3
                  id="entry-enquiry-title"
                  className="font-cormorant text-2xl sm:text-3xl text-ivory font-light leading-snug"
                >
                  Bring Classical Artistry to Your Event
                </h3>
                <p className="font-jost text-xs text-muted leading-relaxed font-light mt-2">
                  Share your event details below to reserve a performance date with pianist Anubhuti Agnihotri.
                </p>
              </div>

              {/* Confirmation State */}
              {isSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-10 text-center space-y-3"
                >
                  <div className="w-12 h-12 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center mx-auto text-gold">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="font-cormorant text-2xl text-ivory font-light">
                    Thank You
                  </h4>
                  <p className="font-jost text-xs sm:text-sm text-muted font-light max-w-xs mx-auto">
                    Your enquiry has been received. You will be contacted shortly with repertoire details and availability.
                  </p>
                </motion.div>
              ) : (
                /* Form */
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-5">
                  {/* Row 1: Full Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Input
                        label="Full Name *"
                        placeholder="e.g. Maya Sharma"
                        {...register('fullName')}
                        error={errors.fullName?.message}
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Input
                        label="Phone / WhatsApp Number *"
                        placeholder="+91 98765 43210"
                        {...register('phone')}
                        error={errors.phone?.message}
                      />
                    </div>
                    <div>
                      <Select
                        label="Event Type *"
                        options={ENTRY_EVENT_TYPE_OPTIONS}
                        {...register('eventType')}
                        error={errors.eventType?.message}
                      />
                    </div>
                  </div>

                  {/* Row 3: Event Date (Optional) & Event Location */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Input
                        label="Event Date (Optional)"
                        type="date"
                        placeholder="DD/MM/YYYY"
                        {...register('eventDate')}
                        error={errors.eventDate?.message}
                      />
                    </div>
                    <div>
                      <Input
                        label="Event Location *"
                        placeholder="City / Venue name"
                        {...register('eventLocation')}
                        error={errors.eventLocation?.message}
                      />
                    </div>
                  </div>

                  {/* Row 4: Brief Message / Requirements (Optional) */}
                  <div>
                    <Textarea
                      label="Brief Message / Requirements (Optional)"
                      rows={2}
                      placeholder="Special requests, acoustic preferences, or timing..."
                      {...register('message')}
                      error={errors.message?.message}
                    />
                  </div>

                  {serverError && (
                    <div className="p-3 bg-red-950/40 border border-red-500/40 text-red-200 text-xs">
                      {serverError}
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-gold text-onyx font-jost text-xs tracking-[0.22em] uppercase font-medium hover:bg-gold-light transition-all duration-300 disabled:opacity-50 shadow-md shadow-gold/10"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Transmitting Enquiry...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Submit Enquiry</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="font-jost text-[10px] text-muted/65 text-center tracking-wider pt-1">
                    Direct enquiry &bull; Confidential &bull; Response within 24 hours
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
