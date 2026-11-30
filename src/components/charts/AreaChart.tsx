import {
  ResponsiveContainer,
  AreaChart as RechartsAreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'

interface AreaChartProps {
  data: any[]
  dataKey: string
  xKey: string
  title?: string
  color?: string
  note?: string
  formatValue?: (v: number) => string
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
  formatValue?: (v: number) => string
}

function CustomTooltip({ active, payload, label, formatValue }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  const val = payload[0].value
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-elevated">
      <p className="mb-1 font-semibold text-slate-700">{label}</p>
      <p className="font-semibold text-indigo-700 tabular">{formatValue ? formatValue(val) : val}</p>
    </div>
  )
}

export function AreaChart({
  data,
  dataKey,
  xKey,
  title,
  color = '#1636ae',
  note,
  formatValue,
}: AreaChartProps) {
  const fmt = (v: number) => (formatValue ? formatValue(v) : String(v))
  const summary = `${title ?? 'Chart'}: ${
    data.length ? data.map((d) => `${d[xKey]} ${fmt(Number(d[dataKey]))}`).join(', ') : 'no data yet'
  }`

  return (
    <Card>
      {title && (
        <CardHeader>
          <h3 className="font-display text-base font-bold text-slate-900">{title}</h3>
        </CardHeader>
      )}
      <CardBody>
        {note && <p className="mb-3 text-xs text-slate-600">{note}</p>}
        <div role="img" aria-label={summary}>
          <ResponsiveContainer width="100%" height={240}>
            <RechartsAreaChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eaeef9" />
              <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: '#4f5b82' }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 12, fill: '#4f5b82' }}
                axisLine={false}
                tickLine={false}
                width={44}
                allowDecimals={false}
                tickFormatter={formatValue}
              />
              <Tooltip content={<CustomTooltip formatValue={formatValue} />} />
              <Area
                type="linear"
                dataKey={dataKey}
                stroke={color}
                strokeWidth={2.5}
                fill={color}
                fillOpacity={0.1}
                dot={{ r: 3, fill: color, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#ffffff', stroke: color, strokeWidth: 2.5 }}
                isAnimationActive={false}
              />
            </RechartsAreaChart>
          </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  )
}
