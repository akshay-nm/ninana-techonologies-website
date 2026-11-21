import Head from 'next/head'

import NewFooter from '@/components/NewFooter'
import Navbar from '@/components/Navbar'
import NewHero from '@/components/NewHero'
import Manifesto from '@/components/Manifesto'
import ProductIndex from '@/components/ProductIndex'
import About from '@/components/About'
import Careers from '@/components/Careers'
import Contact from '@/components/Contact'

export default function Home() {
  return (
    <>
      <Head>
        <title>Ninana Technologies · Software and estimation for construction in India</title>
        <meta name="description" content="Ninana builds software for industries that still run on paper: Pragati for construction, Vivid for real estate, Wasp for law firms and Optimus for exam prep. Estimation and CPM charts for MES contractors across India." />
        <link rel="canonical" href="https://ninana.in/" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Ninana Technologies" />
        <meta property="og:title" content="Ninana Technologies · Software and estimation for construction in India" />
        <meta property="og:description" content="Ninana builds software for industries that still run on paper: Pragati for construction, Vivid for real estate, Wasp for law firms and Optimus for exam prep. Estimation and CPM charts for MES contractors across India." />
        <meta property="og:url" content="https://ninana.in/" />
        <meta property="og:image" content="https://ninana.in/og.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({"@context": "https://schema.org", "@type": "Organization", "@id": "https://ninana.in/#org", "name": "Ninana Technologies Private Limited", "url": "https://ninana.in", "logo": "https://ninana.in/favicon.ico", "email": "contact@ninana.in", "telephone": "+91-8447981258", "address": {"@type": "PostalAddress", "streetAddress": "Plot No. 660/1, Sector No 30", "addressLocality": "Gandhinagar", "postalCode": "382030", "addressRegion": "Gujarat", "addressCountry": "IN"}, "areaServed": {"@type": "Country", "name": "India"}}) }}
        />
      </Head>
      <Navbar />
      <main>
        <NewHero />
        <Manifesto />
        <ProductIndex />
        <About />
        <Careers />
        <Contact />
      </main>
      <NewFooter />
    </>
  )
}
