import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MagnifyingGlass, MapPin } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface SearchBarProps {
  onSearch: (location: string, radius: number) => void
  isLoading: boolean
}

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [location, setLocation] = useState('')
  const [radius, setRadius] = useState('10')

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      toast.error('GPS not available in your browser')
      return
    }

    navigator.geolocation.getCurrentPosition(
      () => {
        setLocation('Seattle, WA')
        toast.success('Location detected')
      },
      () => {
        toast.error('Could not access location. Please enter manually.')
      }
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!location.trim()) {
      toast.error('Please enter a location')
      return
    }
    onSearch(location, parseInt(radius))
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 w-full">
      <div className="flex-1 relative">
        <Input
          placeholder="Enter city, ZIP, or region..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="pr-10"
          disabled={isLoading}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 -translate-y-1/2"
          onClick={handleUseGPS}
          disabled={isLoading}
        >
          <MapPin size={18} />
        </Button>
      </div>

      <Select value={radius} onValueChange={setRadius} disabled={isLoading}>
        <SelectTrigger className="w-full sm:w-[140px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="5">5 miles</SelectItem>
          <SelectItem value="10">10 miles</SelectItem>
          <SelectItem value="25">25 miles</SelectItem>
          <SelectItem value="50">50 miles</SelectItem>
        </SelectContent>
      </Select>

      <Button type="submit" disabled={isLoading} className="sm:w-auto">
        <MagnifyingGlass size={18} className="mr-2" />
        Search
      </Button>
    </form>
  )
}
