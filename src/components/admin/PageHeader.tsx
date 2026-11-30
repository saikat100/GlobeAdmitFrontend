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
    <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="op-title text-3xl text-slate-950 sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-prose text-sm text-slate-600">{description}</p>}
      </div>

      {action && (
        <Button
          onClick={action.onClick}
          leftIcon={ActionIcon ? <ActionIcon className="h-4 w-4" /> : undefined}
          className="flex-shrink-0 self-start sm:self-auto"
        >
          {action.label}
        </Button>
      )}
    </div>
  )
}
