"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Phone, MapPin, Clock, CheckCircle, Loader2, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input }    from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button }   from "@/components/ui/button";
import { Label }    from "@/components/ui/label";
import { PageHeader } from "@/components/common/PageHeader";

const contactSchema = z.object({
  name:    z.string().trim().min(2, "Name is required"),
  email:   z.string().email("Invalid email"),
  subject: z.string().trim().min(3, "Subject is required"),
  message: z.string().trim().min(20, "Message must be at least 20 characters"),
});

const CONTACT_DETAILS = [
  { icon: Mail,  label: "Email",   value: "hello@pawpure.com",   href: "mailto:hello@pawpure.com" },
  { icon: Phone, label: "Phone",   value: "+91 98765 43210",     href: "tel:+919876543210" },
  { icon: MapPin,label: "Address", value: "12 Park Street, Kolkata, WB 700016", href: null },
  { icon: Clock, label: "Hours",   value: "Mon–Sat, 9am – 6pm IST", href: null },
];

export default function ContactClient() {
  const [sent, setSent] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data) => {
    await new Promise((r) => setTimeout(r, 1000)); // replace with real API call
    setSent(true);
    reset();
  };

  return (
    <>
      <PageHeader
        title="Contact Us"
        subtitle="We'd love to hear from you. Typical reply time: under 4 hours."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <div className="container mx-auto py-14 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Form */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-16 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                    <CheckCircle size={32} className="text-green-500" />
                  </div>
                  <h3 className="font-heading font-bold text-xl text-brand-primary mb-2">Message Sent!</h3>
                  <p className="text-gray-500 text-sm mb-6">We'll get back to you within 4 hours on business days.</p>
                  <Button variant="outline" onClick={() => setSent(false)} className="rounded-xl">Send Another</Button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-5"
                >
                  <h2 className="font-heading font-bold text-xl text-brand-primary mb-1">Send us a message</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Your Name *</Label>
                      <Input {...register("name")} placeholder="Rohit Sharma" className="rounded-xl h-11" />
                      {errors.name && <p className="form-error">{errors.name.message}</p>}
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Email *</Label>
                      <Input {...register("email")} type="email" placeholder="rohit@email.com" className="rounded-xl h-11" />
                      {errors.email && <p className="form-error">{errors.email.message}</p>}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Subject *</Label>
                    <Input {...register("subject")} placeholder="Order issue / Product question / General inquiry" className="rounded-xl h-11" />
                    {errors.subject && <p className="form-error">{errors.subject.message}</p>}
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Message *</Label>
                    <Textarea {...register("message")} placeholder="Tell us how we can help…" rows={5} className="rounded-xl resize-none" />
                    {errors.message && <p className="form-error">{errors.message.message}</p>}
                  </div>
                  <Button type="submit" disabled={isSubmitting} className="btn-accent rounded-xl h-12 gap-2 w-full sm:w-auto px-8">
                    {isSubmitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                    Send Message
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* Contact info */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-heading font-bold text-xl text-brand-primary mb-5">Other ways to reach us</h2>
            {CONTACT_DETAILS.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex gap-4 p-4 bg-brand-secondary rounded-xl border border-border">
                <div className="w-9 h-9 rounded-lg bg-brand-accent/10 flex items-center justify-center shrink-0">
                  <Icon size={16} className="text-brand-accent" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-0.5">{label}</p>
                  {href ? (
                    <a href={href} className="text-sm font-medium text-brand-primary hover:text-brand-accent transition-colors">{value}</a>
                  ) : (
                    <p className="text-sm font-medium text-brand-primary">{value}</p>
                  )}
                </div>
              </div>
            ))}

            <div className="bg-brand-primary text-white rounded-xl p-5 mt-6">
              <p className="font-heading font-semibold mb-1">🐾 Dog Emergency?</p>
              <p className="text-xs text-gray-400">If your order has a safety issue — wrong product, damaged item — please call us directly. We prioritise these calls.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
