import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, ArrowSquareOut, MapPin, Warning, CheckCircle, HouseSimple, Buildings, Door } from '@phosphor-icons/react'
import type { HousingListing } from '@/lib/types'
import { motion } from 'framer-motion'

interface HousingCardProps {
  listing: HousingListing
  saved: boolean
  onToggleSave: (id: string) => void
  index: number
}

export function HousingCard({ listing, saved, onToggleSave, index }: HousingCardProps) {
  const isOld = Date.now() - new Date(listing.postedDate).getTime() > 30 * 24 * 60 * 60 * 1000
  const daysAgo = Math.floor((Date.now() - new Date(listing.postedDate).getTime()) / (24 * 60 * 60 * 1000))

  const PropertyIcon = listing.propertyType === 'house' ? HouseSimple : 
                       listing.propertyType === 'apartment' ? Buildings : Door

  const sourceColor = {
    'government': 'bg-primary/10 text-primary border-primary/20',
    'nonprofit': 'bg-accent/10 text-accent-foreground border-accent/20',
    'property-management': 'bg-secondary text-secondary-foreground border-border',
    'community': 'bg-muted text-muted-foreground border-border'
  }[listing.sourceType]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index < 5 ? index * 0.05 : 0 }}
    >
      <Card className="p-6 hover:shadow-lg transition-shadow duration-200 relative">
        {isOld && (
          <div className="absolute top-4 right-4">
            <Warning className="text-destructive" size={20} weight="fill" />
          </div>
        )}
        
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <PropertyIcon size={20} className="text-primary" weight="duotone" />
              <h3 className="font-semibold text-lg">{listing.title}</h3>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge variant="outline" className={sourceColor}>
                {listing.verified && <CheckCircle size={14} weight="fill" className="mr-1" />}
                {listing.source}
              </Badge>
              <Badge variant="outline" className="capitalize">
                {listing.propertyType}
              </Badge>
            </div>

            {listing.description && (
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                {listing.description}
              </p>
            )}

            <div className="flex flex-wrap gap-3 text-sm text-foreground/70">
              <div className="flex items-center gap-1">
                <MapPin size={16} weight="fill" />
                <span>{listing.location}</span>
                {listing.distance && <span className="text-muted-foreground">({listing.distance} mi)</span>}
              </div>
              {(listing.price || listing.priceRange) && (
                <div className="font-medium text-foreground">
                  {listing.price ? `$${listing.price}/mo` : listing.priceRange}
                </div>
              )}
              <div className="text-muted-foreground">
                {daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo}d ago`}
              </div>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => onToggleSave(listing.id)}
            className={saved ? 'text-accent' : 'text-muted-foreground'}
          >
            <Star size={24} weight={saved ? 'fill' : 'regular'} />
          </Button>
        </div>

        <div className="flex gap-2 pt-4 border-t">
          <Button 
            asChild 
            className="flex-1"
          >
            <a href={listing.url} target="_blank" rel="noopener noreferrer">
              View Listing
              <ArrowSquareOut size={16} className="ml-2" />
            </a>
          </Button>
        </div>

        {isOld && (
          <div className="mt-3 text-xs text-destructive flex items-center gap-1">
            <Warning size={14} />
            This listing may be outdated (30+ days old)
          </div>
        )}
      </Card>
    </motion.div>
  )
}
