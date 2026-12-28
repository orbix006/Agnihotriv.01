import { z } from 'zod';

export const consultationSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.string().min(1, 'Email is required.').email('Email is invalid.'),
  phone: z.string().trim().optional(),
  city: z.string().optional(),
  pinCode: z.string().optional(),
  instrument: z.string().optional(),
  projectType: z.string().min(1, 'Please select an event type.'),
  eventName: z.string().optional(),
  eventDate: z.string().optional(),
  budget: z.string().optional(),
  message: z.string().min(10, 'Message is too short (minimum 10 characters).'),
});

export type ConsultationFormData = z.infer<typeof consultationSchema>;
