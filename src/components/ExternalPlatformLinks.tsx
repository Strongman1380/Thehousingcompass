import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowSquareOut } from '@phosphor-icons/react'
import { EXTERNAL_PLATFORMS, buildSearchUrl } from '@/lib/external-platforms'

interface ExternalPlatformLinksProps {
  location: string
}

export function ExternalPlatformLinks({ location }: ExternalPlatformLinksProps) {
  return (
    <Card className="p-6">
      <h3 className="font-semibold text-lg mb-2">Search More Platforms</h3>
      <p className="text-sm text-muted-foreground mb-4">
        These platforms require manual searching. Click to open pre-filled searches.
      </p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {EXTERNAL_PLATFORMS.map((platform) => (
          <Button
            key={platform.name}
            variant="outline"
            asChild
            className="justify-between"
          >
            <a 
              href={buildSearchUrl(platform, location)} 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <span>{platform.name}</span>
              <ArrowSquareOut size={16} />
            </a>
          </Button>
        ))}
      </div>
    </Card>
  )
}
