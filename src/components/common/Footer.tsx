import { Link } from 'react-router-dom'
import { Wordmark } from '@/components/brand/Wordmark'
import { useApi } from '@/hooks/useApi'
import { getCategories } from '@/api/category.api'
import type { ServiceCategory } from '@/types'

const companyLinks = [
  { label: 'About Us', href: '/about' },
  { label: 'Blog', href: '/blog' },
  { label: 'Careers', href: '/careers' },
]

const supportLinks = [
  { label: 'Contact Us', href: '/contact' },
  { label: 'FAQ', href: '/faq' },
]

const legalLinks = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
]

export default function Footer() {
  const { data: categoriesData } = useApi<ServiceCategory[]>(getCategories, { immediate: true })
  const categories = Array.isArray(categoriesData) ? categoriesData : []

  return (
    <footer className="bg-indigo-950 text-indigo-100 on-ground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        {/* Top grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-9 pb-12 lg:gap-x-10 border-b border-indigo-800">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link to="/" aria-label="GlobeAdmit home" className="mb-4 inline-block">
              <Wordmark tone="light" size="md" />
            </Link>
            <p className="text-sm text-indigo-200 leading-relaxed max-w-[220px]">
              Your trusted marketplace for every step of studying abroad.
            </p>
          </div>

          {/* Services */}
          <div className="col-span-2 md:col-span-1">
            <h3 className="font-display text-base font-bold text-white uppercase tracking-wider mb-3 lg:mb-4 lg:text-lg">
              Services
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1 md:block md:space-y-2.5">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/services?categoryId=${cat.id}`}
                    className="touch-link text-[15px] text-indigo-100 transition-colors underline-offset-4 hover:text-white hover:underline lg:text-base"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-display text-base font-bold text-white uppercase tracking-wider mb-3 lg:mb-4 lg:text-lg">
              Company
            </h3>
            <ul className="space-y-1 lg:space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="touch-link text-[15px] text-indigo-100 transition-colors underline-offset-4 hover:text-white hover:underline lg:text-base"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-display text-base font-bold text-white uppercase tracking-wider mb-3 lg:mb-4 lg:text-lg">
              Support
            </h3>
            <ul className="space-y-1 lg:space-y-2.5">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="touch-link text-[15px] text-indigo-100 transition-colors underline-offset-4 hover:text-white hover:underline lg:text-base"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="font-display text-base font-bold text-white uppercase tracking-wider mb-3 mt-6 lg:mb-4 lg:mt-8 lg:text-lg">
              Legal
            </h3>
            <ul className="space-y-1 lg:space-y-2.5">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="touch-link text-[15px] text-indigo-100 transition-colors underline-offset-4 hover:text-white hover:underline lg:text-base"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-indigo-200 order-2 sm:order-1">
            &copy; {new Date().getFullYear()} GlobeAdmit. All rights reserved.
          </p>
          <a
            href="mailto:support@globeadmit.com"
            className="touch-link order-1 text-sm font-semibold text-white underline underline-offset-4 hover:text-purple-300 sm:order-2"
          >
            support@globeadmit.com
          </a>
        </div>
      </div>
    </footer>
  )
}
