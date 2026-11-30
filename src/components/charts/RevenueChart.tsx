import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { formatCurrency, formatCurrencyCompact } from '@/lib/utils'

interface RevenueChartProps {
  data: { month: string; revenue: number }[]
  title?: string
  /** ISO currency code the values are expressed in. */
  currency?: string
  /** Short caption under the title, e.g. what each point is. */
  note?: string
}

interface TooltipPayload {
  value: number
  name: string
  color: string
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayload[]
  label?: string
  currency?: string
}

function CustomTooltip({ active, payload, label, currency }: CustomTooltipProps) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-elevated">
      <p className="mb-1 font-semibold text-slate-700">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="font-semibold text-indigo-700 tabular">
          {formatCurrency(entry.value, currency)}
        </p>
      ))}
    </div>
  )
}

export function RevenueChart({ data, title = 'Revenue overview', currency = 'USD', note }: RevenueChartProps) {
  const summary = data.length
    ? `${title}: ${data.map((d) => `${d.month} ${formatCurrency(d.revenue, currency)}`).join(', ')}`
    : title

  return (
    <Card>
      <CardHeader>
        <h3 className="font-display text-base font-bold text-slate-900">{title}</h3>
        <span className="font-code text-xs text-slate-600">{currency.toUpperCase()}</span>
      </CardHeader>
      <CardBody>
        {note && <p className="mb-3 text-xs text-slate-600">{note}</p>}
        <div role="img" aria-label={summary}>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eaeef9" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: '#4f5b82' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#4f5b82' }}
                axisLine={false}
                tickLine={false}
                width={64}
                tickFormatter={(v: number) => formatCurrencyCompact(v, currency)}
              />
              <Tooltip content={<CustomTooltip currency={currency} />} />
              <Line
                type="linear"
                dataKey="revenue"
                name="Revenue"
                stroke="#1636ae"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#1636ae', strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#ffffff', stroke: '#1636ae', strokeWidth: 2.5 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  )
}
