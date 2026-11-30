import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'

interface BookingStatusChartProps {
  data: { status: string; count: number }[]
  title?: string
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#d99a00', // warning-500
  CONFIRMED: '#5d82ff', // cobalt tint
  IN_PROGRESS: '#1636ae', // cobalt
  COMPLETED: '#12784a', // success-600
  CANCELLED: '#c01f36', // danger-600
  REJECTED: '#4f5b82',
  REFUNDED: '#8fadff', // pale cobalt
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REJECTED: 'Rejected',
  REFUNDED: 'Refunded',
}

interface TooltipPayload {
  name: string
  value: number
  payload: { status: string; count: number }
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayload[]
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  const item = payload[0]
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-md px-3 py-2 text-sm">
      <p className="font-semibold text-slate-700">{item.name}</p>
      <p className="text-slate-700">
        Count: <span className="font-semibold text-slate-900">{item.value}</span>
      </p>
    </div>
  )
}

export function BookingStatusChart({
  data,
  title = 'Bookings by Status',
}: BookingStatusChartProps) {
  const total = data.reduce((sum, d) => sum + d.count, 0)

  const chartData = data.map((d) => ({
    ...d,
    name: STATUS_LABELS[d.status] ?? d.status,
    fill: STATUS_COLORS[d.status] ?? '#8a96b5',
  }))

  return (
    <Card>
      <CardHeader>
        <h3 className="font-display text-base font-bold text-slate-900">{title}</h3>
      </CardHeader>
      <CardBody>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <div
            role="img"
            aria-label={`${title}: ${chartData.map((d) => `${d.name} ${d.count}`).join(', ') || 'no bookings yet'}`}
            className="relative h-[200px] w-[200px] flex-shrink-0"
          >
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
              <span className="font-display text-3xl font-extrabold leading-none text-slate-950 tabular">{total}</span>
              <span className="mt-1 text-xs text-slate-700">Total</span>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={2}
                  dataKey="count"
                  isAnimationActive={false}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend carries name, count and share, so colour is never the only key */}
          <ul className="w-full min-w-0 flex-1 space-y-1.5 text-sm">
            {chartData.map((d) => (
              <li key={d.status} className="flex items-center gap-2">
                <span className="h-3 w-3 flex-shrink-0 rounded-sm" style={{ backgroundColor: d.fill }} aria-hidden="true" />
                <span className="flex-1 truncate text-slate-800">{d.name}</span>
                <span className="font-semibold text-slate-950 tabular">{d.count}</span>
                <span className="w-10 text-right text-xs text-slate-600 tabular">
                  {total ? Math.round((d.count / total) * 100) : 0}%
                </span>
              </li>
            ))}
            {chartData.length === 0 && <li className="text-slate-600">No bookings yet.</li>}
          </ul>
        </div>
      </CardBody>
    </Card>
  )
}
