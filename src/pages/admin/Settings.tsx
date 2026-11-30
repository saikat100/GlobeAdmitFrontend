import { useState } from 'react'
import { Save, Info, AlertTriangle } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { ToggleSwitch } from '@/components/admin/ToggleSwitch'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatCurrency } from '@/lib/utils'

// TODO: Replace mock state with API calls:
//   GET /admin/settings -> fetchPlatformSettings()
//   PUT /admin/settings -> savePlatformSettings(payload)
// Each section should call its endpoint on save.

const EXAMPLE_AMOUNT = 10000
const EXAMPLE_CURRENCY = 'BDT'

function useMockSave() {
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const save = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 600)) // mock delay
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3500)
  }
  return { saving, saved, save }
}

function SaveRow({
  saving,
  saved,
  onSave,
  variant = 'default',
}: {
  saving: boolean
  saved: boolean
  onSave: () => void
  variant?: 'default' | 'destructive'
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 pt-1">
      <Button onClick={onSave} isLoading={saving} variant={variant} leftIcon={<Save className="h-4 w-4" />}>
        Save changes
      </Button>
      <span role="status" className="text-sm font-medium text-slate-700">
        {saved ? 'Kept on this screen. Not stored on the server yet.' : ''}
      </span>
    </div>
  )
}

function Section({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="grid gap-6 px-5 py-6 sm:px-6 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-10">
      <div>
        <h2 className="font-display text-lg font-bold text-slate-950">{title}</h2>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>
      <div className="max-w-lg space-y-4">{children}</div>
    </section>
  )
}

function GeneralSettings() {
  const [siteName, setSiteName] = useState('GlobeAdmit')
  const [tagline, setTagline] = useState('Everything you need to study abroad, in one place')
  const [supportEmail, setSupportEmail] = useState('support@globeadmit.com')
  const { saving, saved, save } = useMockSave()

  return (
    <Section title="General" description="How the platform names itself and where users can reach support.">
      <Input label="Site name" value={siteName} onChange={(e) => setSiteName(e.target.value)} placeholder="Your platform name" />
      <Input label="Tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="A short description of your platform" />
      <Input label="Support email" type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} placeholder="support@example.com" />
      <SaveRow saving={saving} saved={saved} onSave={save} />
    </Section>
  )
}

function CommissionSettings() {
  const [commissionRate, setCommissionRate] = useState<number>(10)
  const { saving, saved, save } = useMockSave()
  const platformCut = (EXAMPLE_AMOUNT * commissionRate) / 100

  return (
    <Section
      title="Commission"
      description="The share the platform keeps from each completed booking. Agencies receive the remainder."
    >
      <Input
        label="Commission rate (%)"
        type="number"
        min={0}
        max={100}
        step={0.5}
        value={commissionRate}
        onChange={(e) => setCommissionRate(Number(e.target.value))}
        placeholder="10"
        helperText="Applied to all completed bookings."
      />
      <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800">
        <span className="font-semibold">Example:</span> on a{' '}
        <span className="tabular font-semibold">{formatCurrency(EXAMPLE_AMOUNT, EXAMPLE_CURRENCY)}</span> booking, GlobeAdmit
        keeps <span className="tabular font-semibold text-success-800">{formatCurrency(platformCut, EXAMPLE_CURRENCY)}</span> and
        the agency receives{' '}
        <span className="tabular font-semibold text-indigo-800">
          {formatCurrency(EXAMPLE_AMOUNT - platformCut, EXAMPLE_CURRENCY)}
        </span>
        .
      </p>
      <SaveRow saving={saving} saved={saved} onSave={save} />
    </Section>
  )
}

function MaintenanceSettings() {
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const { saving, saved, save } = useMockSave()

  return (
    <Section
      title="Maintenance mode"
      description="Pause the public site during planned work. Admin and agency areas stay reachable."
    >
      <div className="flex items-start gap-2">
        <ToggleSwitch label="Maintenance mode" checked={maintenanceMode} onChange={setMaintenanceMode} disabled={saving} />
        <div className="pt-2.5">
          <p className="text-sm font-semibold text-slate-900">
            {maintenanceMode ? 'Maintenance mode is on' : 'Maintenance mode is off'}
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            When on, public pages show a maintenance message.
          </p>
        </div>
      </div>

      {maintenanceMode && (
        <div role="alert" className="flex items-start gap-3 rounded-lg border border-warning-300 bg-warning-50 p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-warning-700" aria-hidden="true" />
          <p className="text-sm text-warning-900">
            <span className="font-semibold">Warning:</span> regular users will not be able to use the platform. Only turn
            this on for a scheduled maintenance window.
          </p>
        </div>
      )}

      <SaveRow saving={saving} saved={saved} onSave={save} variant={maintenanceMode ? 'destructive' : 'default'} />
    </Section>
  )
}

export default function AdminSettings() {
  return (
    <div className="space-y-6">
      <PageHeader title="Platform Settings" description="Configure global platform preferences and behaviour." />

      <div role="note" className="flex max-w-4xl items-start gap-3 rounded-lg border border-info-200 bg-info-50 p-3">
        <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-info-700" aria-hidden="true" />
        <p className="text-sm text-info-900">
          These settings are not connected to the server yet, so changes are not stored after you leave this page.
        </p>
      </div>

      <Card className="max-w-4xl divide-y divide-slate-200">
        <GeneralSettings />
        <CommissionSettings />
        <MaintenanceSettings />
      </Card>
    </div>
  )
}
