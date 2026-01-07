import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import type { PropertyType } from '@/lib/types'

interface SubmitListingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (listing: {
    title: string
    description: string
    location: string
    price: string
    propertyType: PropertyType
    contactInfo: string
  }) => void
}

export function SubmitListingDialog({ open, onOpenChange, onSubmit }: SubmitListingDialogProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [price, setPrice] = useState('')
  const [propertyType, setPropertyType] = useState<PropertyType>('apartment')
  const [contactInfo, setContactInfo] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!title || !location || !contactInfo) {
      toast.error('Please fill in all required fields')
      return
    }

    onSubmit({
      title,
      description,
      location,
      price,
      propertyType,
      contactInfo
    })

    setTitle('')
    setDescription('')
    setLocation('')
    setPrice('')
    setPropertyType('apartment')
    setContactInfo('')
    onOpenChange(false)
    toast.success('Listing submitted successfully!')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Submit a Housing Listing</DialogTitle>
          <DialogDescription>
            Help others find housing by sharing available units or rooms. All submissions are public.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Listing Title *</Label>
            <Input
              id="title"
              placeholder="e.g., 2BR Apartment Available"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="property-type">Property Type</Label>
            <Select value={propertyType} onValueChange={(v) => setPropertyType(v as PropertyType)}>
              <SelectTrigger id="property-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="apartment">Apartment</SelectItem>
                <SelectItem value="house">House</SelectItem>
                <SelectItem value="room">Room</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location *</Label>
            <Input
              id="location"
              placeholder="e.g., Downtown Seattle, 98101"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price/Month</Label>
            <Input
              id="price"
              placeholder="e.g., $850 or Income-based"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of the property, amenities, requirements..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact">Contact Information *</Label>
            <Input
              id="contact"
              placeholder="Phone number, email, or website"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              required
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Submit Listing
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
