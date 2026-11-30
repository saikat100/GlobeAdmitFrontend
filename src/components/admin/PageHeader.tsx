import { Button } from '@/components/ui/Button'

interface PageHeaderProps {
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
    icon?: React.ElementType
  }
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  const ActionIcon = action?.icon

  return (
    <div className="flex flex-row items-start justify-between gap-4 pb-5 mb-6 border-b border-slate-200">
      {/* Left: title + description */}
      <div className="flex flex-col gap-0.5">
        <h1 className="text-2xl font-bold text-slate-900 leading-tight">{title}</h1>
        {description && (
          <p className="text-sm text-slate-500 mt-0.5">{description}</p>
        )}
      </div>

      {/* Right: optional action button */}
      {action && (
        <Button
          onClick={action.onClick}
          leftIcon={ActionIcon ? <ActionIcon className="w-4 h-4" /> : undefined}
          className="flex-shrink-0"
        >
          {action.label}
        </Button>
      )}
    </div>
  )
}
