import React from 'react';
import { Mail, Phone, Building2 } from 'lucide-react';
import { CONTACT_EMAIL, PHONE, LANDING_CONTENT } from './config';
import { ContactForm } from './ContactForm';

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-16 sm:py-24 border-t border-border/50 relative scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Contact Details & Copy */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-secondary/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary mb-3">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Inquiries</span>
              </div>
              <h2
                id="contact-heading"
                className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground"
              >
                {LANDING_CONTENT.contact.heading}
              </h2>
              <p className="mt-4 text-base text-muted-foreground leading-relaxed">
                {LANDING_CONTENT.contact.subheading}
              </p>
            </div>

            <div className="space-y-3.5 pt-4 border-t border-border/60">
              {/* Email Card */}
              <div className="group flex items-center gap-3.5 p-3.5 rounded-xl border border-border/80 bg-card/60 backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary transition-transform duration-300 group-hover:scale-105 group-hover:bg-primary/15">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Direct Email
                  </span>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-sm sm:text-base font-semibold text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </div>
              </div>

              {/* Phone Card */}
              {PHONE && (
                <div className="group flex items-center gap-3.5 p-3.5 rounded-xl border border-border/80 bg-card/60 backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary transition-transform duration-300 group-hover:scale-105 group-hover:bg-primary/15">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Phone
                    </span>
                    <a
                      href={`tel:${PHONE.replace(/[^\d+]/g, '')}`}
                      className="text-sm sm:text-base font-semibold text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                    >
                      {PHONE}
                    </a>
                  </div>
                </div>
              )}

              {/* Site Compatibility Card */}
              <div className="group flex items-center gap-3.5 p-3.5 rounded-xl border border-border/80 bg-card/60 backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary transition-transform duration-300 group-hover:scale-105 group-hover:bg-primary/15">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Deployment
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    Compatible with any standard RTSP or CCTV stream
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
