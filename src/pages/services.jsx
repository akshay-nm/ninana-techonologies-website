import Head from 'next/head'
import { motion } from 'framer-motion'

import Navbar from '@/components/Navbar'
import NewFooter from '@/components/NewFooter'

const WHATSAPP = 'https://wa.me/918447981258?text=' + encodeURIComponent('Hi Ninana, I have a tender to discuss.')
const TENDER_MAIL = 'mailto:contact@ninana.in?subject=Tender'

const fadeUp = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] },
}

const SERVICES = [
  {
    name: 'Estimation',
    body: 'Item-wise estimates built from the tender documents, checked line by line. You bid knowing your numbers.',
    price: 'Price depends on the tender',
  },
  {
    name: 'CPM charts',
    body: 'Critical-path schedules ready to submit, built on real activity durations and dependencies, not filled in to look complete.',
    price: '₹4,500 per chart',
  },
  {
    name: 'Site tracking',
    body: (
      <>
        Daily progress, materials and labour tracked in{' '}
        <a href="https://pragati.ninana.in/" target="_blank" rel="noopener noreferrer" className="font-medium text-orange-600 hover:underline dark:text-orange-400">
          Pragati
        </a>
        . You know where the site stands without making phone calls.
      </>
    ),
  },
  {
    name: 'Site context and 3D visualization',
    body: "Renders and 3D site models that show the client or department the finished work before it's built.",
  },
]

const STEPS = [
  "Send the tender documents by email or WhatsApp. You don't need to sort them.",
  'We confirm the scope, the price and the turnaround.',
  "You get the estimate or CPM chart you ordered, and we revise it until it's right.",
]

const eyebrow = 'mb-4 font-mono text-xs uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400'
const h2 = 'mb-6 text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-slate-900 dark:text-white sm:text-5xl'
const section = 'relative scroll-mt-14 border-t border-slate-900/10 py-24 dark:border-white/5 lg:py-32'
const primaryBtn = 'inline-flex items-center gap-2 rounded-full bg-cyan-500 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-cyan-400 dark:bg-cyan-400 dark:text-ink dark:hover:bg-cyan-300'
const secondaryBtn = 'inline-flex items-center gap-2 rounded-full border border-slate-900/15 px-7 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-900/30 hover:bg-slate-900/5 dark:border-white/15 dark:text-slate-200 dark:hover:border-white/30 dark:hover:bg-white/5'

function Ctas() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <a href={TENDER_MAIL} className={primaryBtn}>Send us your tender</a>
      <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>WhatsApp us</a>
    </div>
  )
}

export default function Services() {
  return (
    <>
      <Head>
        <title>MES Estimation and CPM Charts for Contractors Across India · Ninana</title>
        <meta name="description" content="Tender estimates and CPM charts for MES contractors anywhere in India. CPM charts at ₹4,500, estimates priced per tender. Send your tender by email or WhatsApp." />
        <link rel="canonical" href="https://ninana.in/services" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Ninana Technologies" />
        <meta property="og:title" content="MES Estimation and CPM Charts for Contractors Across India · Ninana" />
        <meta property="og:description" content="Tender estimates and CPM charts for MES contractors anywhere in India. CPM charts at ₹4,500, estimates priced per tender. Send your tender by email or WhatsApp." />
        <meta property="og:url" content="https://ninana.in/services" />
        <meta property="og:image" content="https://ninana.in/og.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({"@context": "https://schema.org", "@type": "ProfessionalService", "name": "Ninana Technologies", "url": "https://ninana.in/services", "provider": {"@id": "https://ninana.in/#org"}, "areaServed": {"@type": "Country", "name": "India"}, "telephone": "+91-8447981258", "email": "contact@ninana.in", "image": "https://ninana.in/og.png", "address": {"@type": "PostalAddress", "streetAddress": "Plot No. 660/1, Sector No 30", "addressLocality": "Gandhinagar", "postalCode": "382030", "addressRegion": "Gujarat", "addressCountry": "IN"}, "hasOfferCatalog": {"@type": "OfferCatalog", "name": "Services", "itemListElement": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Tender estimation for MES contractors"}}, {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "CPM chart preparation"}, "price": "4500", "priceCurrency": "INR"}, {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Site tracking"}}, {"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Site context and 3D visualization"}}]}}) }}
        />
      </Head>
      <Navbar />
      <main>
        <section className="relative pb-24 pt-36 lg:pb-32 lg:pt-44">
          <div className="container mx-auto px-4">
            <motion.div className="max-w-3xl" {...fadeUp}>
              <p className="mb-6 font-mono text-xs uppercase tracking-[0.25em] text-cyan-600 dark:text-cyan-400/90">
                Services · For MES contractors
              </p>
              <h1 className="mb-8 text-5xl font-medium leading-[1.08] tracking-[-0.02em] text-slate-900 dark:text-white sm:text-6xl lg:text-7xl">
                Estimates that hold up.{' '}
                <span className="text-slate-500 dark:text-slate-400">Schedules that reflect reality.</span>
              </h1>
              <p className="mb-10 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-400 sm:text-xl">
                Estimation, CPM charts and site tracking for MES contractors anywhere in India.
              </p>
              <Ctas />
            </motion.div>
          </div>
        </section>

        <section id="what-we-do" className={section}>
          <div className="container mx-auto px-4">
            <motion.div className="mb-14 max-w-2xl" {...fadeUp}>
              <p className={eyebrow}>What we do</p>
              <h2 className={h2}>Four services, one discipline.</h2>
            </motion.div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
              {SERVICES.map((s) => (
                <motion.div
                  key={s.name}
                  className="rounded-3xl border border-slate-900/10 bg-paper-raise p-8 shadow-sm dark:border-white/5 dark:bg-ink-soft dark:shadow-none"
                  {...fadeUp}
                >
                  <h3 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">{s.name}</h3>
                  <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">{s.body}</p>
                  {s.price && (
                    <p className="mt-5 font-mono text-sm text-cyan-700 dark:text-cyan-400">{s.price}</p>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className={section}>
          <div className="container mx-auto px-4">
            <motion.div className="max-w-2xl" {...fadeUp}>
              <p className={eyebrow}>How it works</p>
              <ol className="space-y-6">
                {STEPS.map((step, i) => (
                  <li key={step} className="flex gap-5">
                    <span className="font-mono text-sm text-cyan-600 dark:text-cyan-400">0{i + 1}</span>
                    <span className="text-base leading-relaxed text-slate-700 dark:text-slate-300 sm:text-lg">{step}</span>
                  </li>
                ))}
              </ol>
            </motion.div>
          </div>
        </section>

        <section id="contact" className={section}>
          <div className="container mx-auto px-4">
            <motion.div className="mx-auto flex max-w-2xl flex-col items-center text-center" {...fadeUp}>
              <h2 className={h2}>Preparing a bid or managing a site?</h2>
              <p className="mb-10 text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg">
                Send the tender to contact@ninana.in or message us on WhatsApp at +91 84479 81258.
              </p>
              <Ctas />
            </motion.div>
          </div>
        </section>
      </main>
      <NewFooter />
    </>
  )
}
