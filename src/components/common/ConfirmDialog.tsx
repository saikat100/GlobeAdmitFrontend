import { AlertTriangle } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  isLoading?: boolean
  variant?: 'default' | 'danger'
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  isLoading = false,
  variant = 'default',
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} size="sm" title={title} description={description}>
      <div className="flex items-center justify-end gap-2">
        {variant === 'danger' && (
          <AlertTriangle className="mr-auto h-5 w-5 text-danger-700" aria-hidden="true" />
        )}
        <Button variant="ghost-neutral" size="sm" onClick={onClose} disabled={isLoading}>
          Go back
        </Button>
        <Button
          variant={variant === 'danger' ? 'destructive' : 'default'}
          size="sm"
          onClick={onConfirm}
          isLoading={isLoading}
          disabled={isLoading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
