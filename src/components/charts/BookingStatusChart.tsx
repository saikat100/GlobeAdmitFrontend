import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'

interface BookingStatusChartProps {
  data: { status: string; count: number }[]
  title?: string
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#ff6b14',
  CONFIRMED: '#5d82ff',
  IN_PROGRESS: '#1636ae',
  COMPLETED: '#0f8a5f',
  CANCELLED: '#c62828',
  REJECTED: '#8a96b5',
  REFUNDED: '#8a96b5',
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In Progress',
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
      <p className="text-slate-500">
        Count: <span className="font-medium text-slate-900">{item.value}</span>
      </p>
    </div>
  )
}

interface CenterLabelProps {
  cx?: number
  cy?: number
  total: number
}

function CenterLabel({ cx = 0, cy = 0, total }: CenterLabelProps) {
  return (
    <>
      <text
        x={cx}
        y={cy - 8}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-slate-900 text-2xl font-bold"
        style={{ fontSize: 24, fontWeight: 700, fill: '#0b1230' }}
      >
        {total}
      </text>
      <text
        x={cx}
        y={cy + 16}
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ fontSize: 12, fill: '#4f5b82' }}
      >
        Total
      </text>
    </>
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
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      </CardHeader>
      <CardBody>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={3}
              dataKey="count"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
              ))}
              <CenterLabel cx={undefined} cy={undefined} total={total} />
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: '#4f5b82', paddingTop: 8 }}
              iconType="circle"
              iconSize={8}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardBody>
    </Card>
  )
}
