import { useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_CONFIG } from '@/config/app.config';
import ApperIcon from '@/components/ApperIcon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export const route = { path: '/welcome', layout: 'public', access: 'public' };

const NAV_ITEMS = [
  { label: 'Home', href: '#top', current: true },
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

const FEATURES = [
  {
    icon: 'Compass',
    title: 'Career Explorer',
    description: 'Browse careers and see which ones fit your interests and self-reported assessment results.',
  },
  {
    icon: 'School',
    title: 'College Search',
    description: 'Find institutions and courses, and check whether each link shows an official source and verification date.',
  },
  {
    icon: 'Award',
    title: 'Scholarship Tracking',
    description: 'Track scholarship applications, document checklists and reminder dates, with stacking warnings for each provider.',
  },
  {
    icon: 'Calculator',
    title: 'Cost Planner',
    description: 'Enter your own expenses and course duration, save plans per institution, and compare up to three side by side.',
  },
];

const STEPS = [
  {
    title: 'Explore careers and assess yourself',
    description: 'Look at career options and complete a self-reported assessment to see what you want from a course.',
  },
  {
    title: 'Compare colleges and total costs',
    description: 'Save a cost plan for each institution with your expense categories and course duration.',
  },
  {
    title: 'Apply and track what is due',
    description: 'Record scholarship applications, check off required documents and set reminder dates.',
  },
  {
    title: 'Decide, then spend',
    description: 'Review your saved plans side by side before you commit to a course.',
  },
];

const FAQS = [
  {
    question: 'Does the app guarantee scholarship eligibility?',
    answer: 'No. The scholarship tracker shows provider-specific stacking warnings and document checklists, but it does not guarantee that you will be eligible or awarded any scholarship.',
  },
  {
    question: 'Are the cost totals exact?',
    answer: 'The Cost Planner totals are the figures you enter yourself. Fee averages shown in the planner are illustrative and do not include scholarships or fee concessions.',
  },
  {
    question: 'When is a government option or admission requirement shown as confirmed?',
    answer: 'Only when the institution-course link has an official source, a verified status and a verification date. Anything without all three is shown as unconfirmed.',
  },
  {
    question: 'Can I compare more than one plan?',
    answer: 'Yes. You can save a cost plan for each institution and compare up to three saved plans side by side.',
  },
  {
    question: 'Is my self-assessment mixed with counsellor tests?',
    answer: 'No. Self-reported assessments are kept separate from tests, questions, assignments and results that a counsellor manages.',
  },
];

const EMPTY_FORM = { name: '', email: '', message: '' };

function Header() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 pr-16 md:px-8 md:pr-20">
        <a href="#top" className="flex min-w-0 items-center gap-2 font-heading text-lg font-semibold text-foreground">
          <ApperIcon name={APP_CONFIG.icon} size={22} className="shrink-0 text-primary" />
          <span className="truncate">{APP_CONFIG.name}</span>
        </a>
        <nav aria-label="Main" className="hidden md:flex items-center gap-6 text-sm">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={item.current ? 'page' : undefined}
              className={`transition-colors hover:text-foreground ${item.current ? 'font-medium text-foreground' : 'text-muted-foreground'}`}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Button asChild className="hidden md:inline-flex">
            <Link to={APP_CONFIG.defaultLoginRoute}>Sign in</Link>
          </Button>
          <details className="group relative md:hidden">
            <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-md border border-border text-foreground hover:bg-accent [&::-webkit-details-marker]:hidden" aria-label="Open menu">
              <ApperIcon name="Menu" size={20} />
            </summary>
            <div className="absolute right-0 top-12 z-10 w-56 rounded-xl border border-border bg-popover p-2 shadow-(--shadow-md)">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={item.current ? 'page' : undefined}
                  className={`block rounded-md px-3 py-2 text-sm hover:bg-accent ${item.current ? 'font-medium text-foreground' : 'text-muted-foreground'}`}
                >
                  {item.label}
                </a>
              ))}
              <Button asChild className="mt-2 w-full">
                <Link to={APP_CONFIG.defaultLoginRoute}>Sign in</Link>
              </Button>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3 md:px-8">
        <div className="min-w-0">
          <p className="font-heading text-lg font-semibold text-foreground">{APP_CONFIG.name}</p>
          <p className="mt-2 text-sm text-muted-foreground">{APP_CONFIG.tagline}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm md:justify-center">
          {NAV_ITEMS.filter((item) => !item.current).map((item) => (
            <a key={item.href} href={item.href} className="text-muted-foreground transition-colors hover:text-foreground">
              {item.label}
            </a>
          ))}
        </nav>
        <p className="text-sm text-muted-foreground md:text-right">
          &copy; {new Date().getFullYear()} {APP_CONFIG.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

function ContactForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setForm(EMPTY_FORM);
  };

  if (submitted) {
    return (
      <div role="status" className="rounded-xl border border-success/20 bg-success/10 p-6">
        <p className="font-medium text-foreground">Thanks for your message.</p>
        <p className="mt-1 text-sm text-muted-foreground">We have received your note and will reply to the email address you gave.</p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => setSubmitted(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="contact-name">Name</Label>
        <Input id="contact-name" name="name" autoComplete="name" required value={form.name} onChange={update('name')} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-email">Email</Label>
        <Input id="contact-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={update('email')} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea id="contact-message" name="message" rows={5} required value={form.message} onChange={update('message')} />
      </div>
      <Button type="submit" className="w-full sm:w-auto">Send message</Button>
    </form>
  );
}

export default function Welcome() {
  return (
    <div id="top" className="flex min-h-svh flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-20 text-center md:px-8 md:py-28">
          <h1 className="font-heading text-4xl font-bold tracking-tight md:text-5xl">Decide first. Then spend.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Explore careers, compare colleges and scholarships, and see the full cost of each course before you commit.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button asChild size="lg">
              <Link to={APP_CONFIG.defaultLoginRoute}>Sign in</Link>
            </Button>
            <a href="#how-it-works" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
              See how it works
            </a>
          </div>
        </section>

        <section id="features" className="scroll-mt-20 border-t border-border bg-muted/40">
          <div className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-20">
            <h2 className="font-heading text-3xl font-bold tracking-tight">Features</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <div key={feature.title} className="rounded-xl border border-border bg-card p-6 shadow-(--shadow-sm)">
                  <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10">
                    <ApperIcon name={feature.icon} size={22} className="text-primary" />
                  </div>
                  <h3 className="mt-4 font-heading text-xl font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-20 border-t border-border">
          <div className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-20">
            <h2 className="font-heading text-3xl font-bold tracking-tight">How it works</h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => (
                <li key={step.title} className="rounded-xl border border-border bg-card p-6">
                  <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground tabular-nums">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 font-heading text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 border-t border-border bg-muted/40">
          <div className="mx-auto max-w-3xl px-4 py-16 md:px-8 md:py-20">
            <h2 className="font-heading text-3xl font-bold tracking-tight">Frequently asked questions</h2>
            <div className="mt-8 divide-y divide-border rounded-xl border border-border bg-card">
              {FAQS.map((faq) => (
                <details key={faq.question} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                    <span className="min-w-0">{faq.question}</span>
                    <ApperIcon name="ChevronDown" size={18} className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border">
          <div className="mx-auto max-w-3xl px-4 py-16 text-center md:px-8 md:py-20">
            <h2 className="font-heading text-3xl font-bold tracking-tight">Plan the full cost before you commit</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Compare your own estimates for every course and institution, then decide with the numbers in front of you.
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link to={APP_CONFIG.defaultLoginRoute}>Sign in</Link>
            </Button>
          </div>
        </section>

        <section id="contact" className="scroll-mt-20 border-t border-border bg-muted/40">
          <div className="mx-auto max-w-xl px-4 py-16 md:px-8 md:py-20">
            <h2 className="font-heading text-3xl font-bold tracking-tight">Contact us</h2>
            <p className="mt-3 text-sm text-muted-foreground">Send a question and include an email address where we can reply.</p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}