import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import type { FilterState, PropertyType, SourceType } from '@/lib/types'

interface FilterPanelProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  onReset: () => void
}

export function FilterPanel({ filters, onFiltersChange, onReset }: FilterPanelProps) {
  const propertyTypeOptions: { value: PropertyType; label: string }[] = [
    { value: 'apartment', label: 'Apartment' },
    { value: 'house', label: 'House' },
    { value: 'room', label: 'Room' },
    { value: 'other', label: 'Other' }
  ]

  const sourceTypeOptions: { value: SourceType; label: string }[] = [
    { value: 'government', label: 'Government' },
    { value: 'nonprofit', label: 'Nonprofit' },
    { value: 'property-management', label: 'Property Management' },
    { value: 'community', label: 'Community' }
  ]

  const togglePropertyType = (type: PropertyType) => {
    const current = filters.propertyTypes
    const updated = current.includes(type)
      ? current.filter(t => t !== type)
      : [...current, type]
    onFiltersChange({ ...filters, propertyTypes: updated })
  }

  const toggleSourceType = (type: SourceType) => {
    const current = filters.sourceTypes
    const updated = current.includes(type)
      ? current.filter(t => t !== type)
      : [...current, type]
    onFiltersChange({ ...filters, sourceTypes: updated })
  }

  const activeFilterCount = 
    filters.propertyTypes.length + 
    filters.sourceTypes.length + 
    (filters.priceMin > 0 || filters.priceMax < 3000 ? 1 : 0)

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">Filters</h3>
        {activeFilterCount > 0 && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            Clear ({activeFilterCount})
          </Button>
        )}
      </div>

      <Separator />

      <div className="space-y-4">
        <Label className="text-sm font-medium">Price Range ($/month)</Label>
        <div className="space-y-4">
          <Slider
            min={0}
            max={3000}
            step={50}
            value={[filters.priceMin, filters.priceMax]}
            onValueChange={([min, max]) => 
              onFiltersChange({ ...filters, priceMin: min, priceMax: max })
            }
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>${filters.priceMin}</span>
            <span>${filters.priceMax}{filters.priceMax === 3000 ? '+' : ''}</span>
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-3">
        <Label className="text-sm font-medium">Property Type</Label>
        {propertyTypeOptions.map(option => (
          <div key={option.value} className="flex items-center gap-2">
            <Checkbox
              id={`property-${option.value}`}
              checked={filters.propertyTypes.includes(option.value)}
              onCheckedChange={() => togglePropertyType(option.value)}
            />
            <label
              htmlFor={`property-${option.value}`}
              className="text-sm cursor-pointer flex-1"
            >
              {option.label}
            </label>
          </div>
        ))}
      </div>

      <Separator />

      <div className="space-y-3">
        <Label className="text-sm font-medium">Source Type</Label>
        {sourceTypeOptions.map(option => (
          <div key={option.value} className="flex items-center gap-2">
            <Checkbox
              id={`source-${option.value}`}
              checked={filters.sourceTypes.includes(option.value)}
              onCheckedChange={() => toggleSourceType(option.value)}
            />
            <label
              htmlFor={`source-${option.value}`}
              className="text-sm cursor-pointer flex-1"
            >
              {option.label}
            </label>
          </div>
        ))}
      </div>
    </Card>
  )
}
