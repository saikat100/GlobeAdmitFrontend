import React, { Suspense, lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import LoadingPage from '@/components/common/LoadingPage'
import ProtectedRoute from './ProtectedRoute'
import RoleRoute from './RoleRoute'

// Layouts
const PublicLayout = lazy(() => import('@/layouts/PublicLayout'))
const AuthLayout = lazy(() => import('@/layouts/AuthLayout'))
const UserLayout = lazy(() => import('@/layouts/UserLayout'))
const AgencyLayout = lazy(() => import('@/layouts/AgencyLayout'))
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'))

// Public pages
const Home = lazy(() => import('@/pages/public/Home'))
const Services = lazy(() => import('@/pages/public/Services'))
const ServiceDetail = lazy(() => import('@/pages/public/ServiceDetail'))
const Agencies = lazy(() => import('@/pages/public/Agencies'))
const AgencyProfile = lazy(() => import('@/pages/public/AgencyProfile'))
const Blog = lazy(() => import('@/pages/public/Blog'))
const BlogDetail = lazy(() => import('@/pages/public/BlogDetail'))

// Info pages
const About = lazy(() => import('@/pages/public/info/About'))
const Contact = lazy(() => import('@/pages/public/info/Contact'))
const Faq = lazy(() => import('@/pages/public/info/Faq'))
const Careers = lazy(() => import('@/pages/public/info/Careers'))
const Privacy = lazy(() => import('@/pages/public/info/Privacy'))
const Terms = lazy(() => import('@/pages/public/info/Terms'))

// Auth pages
const Login = lazy(() => import('@/pages/auth/Login'))
const Register = lazy(() => import('@/pages/auth/Register'))
const ForgotPassword = lazy(() => import('@/pages/auth/ForgotPassword'))
const ResetPassword = lazy(() => import('@/pages/auth/ResetPassword'))

// User pages
const UserDashboard = lazy(() => import('@/pages/user/Dashboard'))
const UserBookings = lazy(() => import('@/pages/user/Bookings'))
const BookingDetail = lazy(() => import('@/pages/user/BookingDetail'))
const Documents = lazy(() => import('@/pages/user/Documents'))
const Messages = lazy(() => import('@/pages/user/Messages'))
const UserProfile = lazy(() => import('@/pages/user/Profile'))

// Agency pages
const AgencyDashboard = lazy(() => import('@/pages/agency/Dashboard'))
const AgencyServices = lazy(() => import('@/pages/agency/Services'))
const ServiceForm = lazy(() => import('@/pages/agency/ServiceForm'))
const AgencyBookings = lazy(() => import('@/pages/agency/Bookings'))
const AgencyBookingDetail = lazy(() => import('@/pages/agency/BookingDetail'))
const AgencyClients = lazy(() => import('@/pages/agency/Clients'))
const AgencyReviews = lazy(() => import('@/pages/agency/Reviews'))
const AgencyEditProfile = lazy(() => import('@/pages/agency/Profile'))

// Admin pages
const AdminDashboard = lazy(() => import('@/pages/admin/Dashboard'))
const AdminUsers = lazy(() => import('@/pages/admin/Users'))
const AdminAgencies = lazy(() => import('@/pages/admin/Agencies'))
const AdminBookings = lazy(() => import('@/pages/admin/Bookings'))
const AdminServices = lazy(() => import('@/pages/admin/Services'))
const AdminBlogs = lazy(() => import('@/pages/admin/Blogs'))
const AdminBanners = lazy(() => import('@/pages/admin/Banners'))
const AdminSettings = lazy(() => import('@/pages/admin/Settings'))

const withSuspense = (element: React.ReactNode) => (
  <Suspense fallback={<LoadingPage />}>{element}</Suspense>
)

const router = createBrowserRouter([
  // Public routes
  {
    element: withSuspense(<PublicLayout />),
    children: [
      { path: '/', element: withSuspense(<Home />) },
      { path: '/services', element: withSuspense(<Services />) },
      { path: '/services/:slug', element: withSuspense(<ServiceDetail />) },
      { path: '/agencies', element: withSuspense(<Agencies />) },
      { path: '/agencies/:slug', element: withSuspense(<AgencyProfile />) },
      { path: '/blog', element: withSuspense(<Blog />) },
      { path: '/blog/:slug', element: withSuspense(<BlogDetail />) },
      { path: '/about', element: withSuspense(<About />) },
      { path: '/contact', element: withSuspense(<Contact />) },
      { path: '/faq', element: withSuspense(<Faq />) },
      { path: '/careers', element: withSuspense(<Careers />) },
      { path: '/privacy', element: withSuspense(<Privacy />) },
      { path: '/terms', element: withSuspense(<Terms />) },
    ],
  },
  // Auth routes
  {
    element: withSuspense(<AuthLayout />),
    children: [
      { path: '/login', element: withSuspense(<Login />) },
      { path: '/register', element: withSuspense(<Register />) },
      { path: '/forgot-password', element: withSuspense(<ForgotPassword />) },
      { path: '/reset-password', element: withSuspense(<ResetPassword />) },
    ],
  },
  // User routes
  {
    element: (
      <ProtectedRoute>
        <RoleRoute allowedRoles={['USER']}>
          {withSuspense(<UserLayout />)}
        </RoleRoute>
      </ProtectedRoute>
    ),
    children: [
      { path: '/dashboard', element: withSuspense(<UserDashboard />) },
      { path: '/dashboard/bookings', element: withSuspense(<UserBookings />) },
      { path: '/dashboard/bookings/:id', element: withSuspense(<BookingDetail />) },
      { path: '/dashboard/documents', element: withSuspense(<Documents />) },
      { path: '/dashboard/messages', element: withSuspense(<Messages />) },
      { path: '/dashboard/profile', element: withSuspense(<UserProfile />) },
    ],
  },
  // Agency routes
  {
    element: (
      <ProtectedRoute>
        <RoleRoute allowedRoles={['AGENCY']}>
          {withSuspense(<AgencyLayout />)}
        </RoleRoute>
      </ProtectedRoute>
    ),
    children: [
      { path: '/agency', element: withSuspense(<AgencyDashboard />) },
      { path: '/agency/services', element: withSuspense(<AgencyServices />) },
      { path: '/agency/services/new', element: withSuspense(<ServiceForm />) },
      { path: '/agency/services/:id/edit', element: withSuspense(<ServiceForm />) },
      { path: '/agency/bookings', element: withSuspense(<AgencyBookings />) },
      { path: '/agency/bookings/:id', element: withSuspense(<AgencyBookingDetail />) },
      { path: '/agency/clients', element: withSuspense(<AgencyClients />) },
      { path: '/agency/reviews', element: withSuspense(<AgencyReviews />) },
      { path: '/agency/profile', element: withSuspense(<AgencyEditProfile />) },
    ],
  },
  // Admin routes
  {
    element: (
      <ProtectedRoute>
        <RoleRoute allowedRoles={['ADMIN']}>
          {withSuspense(<AdminLayout />)}
        </RoleRoute>
      </ProtectedRoute>
    ),
    children: [
      { path: '/admin', element: withSuspense(<AdminDashboard />) },
      { path: '/admin/users', element: withSuspense(<AdminUsers />) },
      { path: '/admin/agencies', element: withSuspense(<AdminAgencies />) },
      { path: '/admin/bookings', element: withSuspense(<AdminBookings />) },
      { path: '/admin/services', element: withSuspense(<AdminServices />) },
      { path: '/admin/blogs', element: withSuspense(<AdminBlogs />) },
      { path: '/admin/banners', element: withSuspense(<AdminBanners />) },
      { path: '/admin/settings', element: withSuspense(<AdminSettings />) },
    ],
  },
  // Catch-all
  { path: '*', element: <Navigate to="/" replace /> },
])

export default router
