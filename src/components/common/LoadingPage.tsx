import { Loader2 } from 'lucide-react'

export default function LoadingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      <Loader2 className="h-10 w-10 animate-spin text-indigo-600 mb-3" />
      <p className="text-slate-500 text-sm font-medium">Loading...</p>
    </div>
  )
}
