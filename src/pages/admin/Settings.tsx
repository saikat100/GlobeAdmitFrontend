import { useState } from 'react'
import { Save, Globe, DollarSign, AlertTriangle } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

// TODO: Replace mock state with API calls:
//   GET /admin/settings → fetchPlatformSettings()
//   PUT /admin/settings → savePlatformSettings(payload)
// Each card should call its respective endpoint on save.

// ─── Toggle Switch ─────────────────────────────────────────────────────────────

function ToggleSwitch({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed ${
        checked ? 'bg-indigo-600' : 'bg-slate-200'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

// ─── General Settings Card ─────────────────────────────────────────────────────

function GeneralSettingsCard() {
  // TODO: fetch initial values from API
  const [siteName, setSiteName] = useState('GlobeAdmit')
  const [tagline, setTagline] = useState('Everything you need to study abroad, in one place')
  const [supportEmail, setSupportEmail] = useState('support@globeadmit.com')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    // TODO: await savePlatformSettings({ siteName, tagline, supportEmail })
    await new Promise((r) => setTimeout(r, 600)) // mock delay
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
            <Globe className="w-4 h-4 text-indigo-600" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">General Settings</h2>
        </div>
      </CardHeader>
      <CardBody>
        <div className="space-y-4 max-w-lg">
          <Input
            label="Site Name"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            placeholder="Your platform name"
          />
          <Input
            label="Tagline"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="A short description of your platform"
          />
          <Input
            label="Support Email"
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
            placeholder="support@example.com"
          />

          <div className="pt-2 flex items-center gap-3">
            <Button
              onClick={handleSave}
              isLoading={saving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save Changes
            </Button>
            {saved && (
              <span className="text-sm text-emerald-600 font-medium">Saved!</span>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

// ─── Commission Settings Card ──────────────────────────────────────────────────

function CommissionSettingsCard() {
  // TODO: fetch initial value from API
  const [commissionRate, setCommissionRate] = useState<number>(10)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    // TODO: await savePlatformSettings({ commissionRate })
    await new Promise((r) => setTimeout(r, 600)) // mock delay
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">Commission Settings</h2>
        </div>
      </CardHeader>
      <CardBody>
        <div className="space-y-4 max-w-lg">
          <div>
            <Input
              label="Commission Rate (%)"
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={commissionRate}
              onChange={(e) => setCommissionRate(Number(e.target.value))}
              placeholder="10"
            />
            <p className="mt-1.5 text-xs text-slate-500">
              This percentage is applied to all completed bookings as the platform commission.
              Agencies receive the remaining amount after the commission is deducted.
            </p>
          </div>

          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Example:</span> On a $1,000 booking, GlobeAdmit
              receives{' '}
              <span className="font-semibold text-emerald-600">
                ${((1000 * commissionRate) / 100).toFixed(2)}
              </span>{' '}
              and the agency receives{' '}
              <span className="font-semibold text-indigo-600">
                ${(1000 - (1000 * commissionRate) / 100).toFixed(2)}
              </span>
              .
            </p>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <Button
              onClick={handleSave}
              isLoading={saving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save Changes
            </Button>
            {saved && (
              <span className="text-sm text-emerald-600 font-medium">Saved!</span>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

// ─── Maintenance Settings Card ─────────────────────────────────────────────────

function MaintenanceSettingsCard() {
  // TODO: fetch initial value from API
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    // TODO: await savePlatformSettings({ maintenanceMode })
    await new Promise((r) => setTimeout(r, 600)) // mock delay
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">Maintenance Mode</h2>
        </div>
      </CardHeader>
      <CardBody>
        <div className="space-y-4 max-w-lg">
          <div className="flex items-start gap-4">
            <ToggleSwitch
              checked={maintenanceMode}
              onChange={setMaintenanceMode}
              disabled={saving}
            />
            <div>
              <p className="text-sm font-medium text-slate-800">
                {maintenanceMode ? 'Maintenance Mode is ON' : 'Maintenance Mode is OFF'}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                When enabled, all public-facing pages will display a maintenance message.
                Admin and agency dashboards remain accessible.
              </p>
            </div>
          </div>

          {maintenanceMode && (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800">
                <span className="font-semibold">Warning:</span> Enabling maintenance mode will
                prevent regular users from accessing the platform. Only enable this for
                scheduled maintenance windows.
              </p>
            </div>
          )}

          <div className="pt-2 flex items-center gap-3">
            <Button
              onClick={handleSave}
              isLoading={saving}
              variant={maintenanceMode ? 'destructive' : 'default'}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save Changes
            </Button>
            {saved && (
              <span className="text-sm text-emerald-600 font-medium">Saved!</span>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function AdminSettings() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Settings"
        description="Configure global platform preferences and behavior"
      />

      <div className="space-y-6 max-w-3xl">
        <GeneralSettingsCard />
        <CommissionSettingsCard />
        <MaintenanceSettingsCard />
      </div>
    </div>
  )
}
