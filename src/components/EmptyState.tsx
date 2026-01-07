import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MagnifyingGlass } from '@phosphor-icons/react'

interface EmptyStateProps {
  type: 'no-search' | 'no-results' | 'no-saved'
  onAction?: () => void
}

export function EmptyState({ type, onAction }: EmptyStateProps) {
  const content = {
    'no-search': {
      title: 'Start Your Housing Search',
      description: 'Enter your location above to discover housing opportunities in your area.',
      action: null
    },
    'no-results': {
      title: 'No Results Found',
      description: 'Try expanding your search radius or adjusting your filters. You can also check additional platforms below.',
      action: 'Expand Search'
    },
    'no-saved': {
      title: 'No Saved Listings',
      description: 'Save listings by clicking the star icon on any housing card. Your saved items will appear here.',
      action: null
    }
  }[type]

  return (
    <Card className="p-12 text-center">
      <div className="max-w-md mx-auto space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
          <MagnifyingGlass size={32} className="text-primary" />
        </div>
        <h3 className="font-semibold text-xl">{content.title}</h3>
        <p className="text-muted-foreground">{content.description}</p>
        {content.action && onAction && (
          <Button onClick={onAction} className="mt-4">
            {content.action}
          </Button>
        )}
      </div>
    </Card>
  )
}
