import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import ImagesManager from '@/components/admin/ImagesManager';
import { supabase } from '@/integrations/supabase/client';
import { logAuditAction } from '@/lib/audit';
import { formatPropertyTitle } from '@/lib/format-title';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { z } from 'zod';
import LocationPicker from '@/components/admin/LocationPicker';
import AmenitiesPicker from '@/components/admin/AmenitiesPicker';
import { composeLocation, parseLocation } from '@/lib/sri-lanka-locations';

type Category = 'apartments' | 'houses' | 'commercial' | 'lands';

const propertySchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().max(5000, 'Description too long').optional(),
  location: z.string().trim().min(1, 'Location is required').max(200, 'Location too long'),
  price: z.number().min(0, 'Price must be positive'),
  currency: z.enum(['LKR', 'USD']),
  category: z.enum(['apartments', 'houses', 'commercial', 'lands']),
  property_type: z.enum(['buy', 'rent']),
  status: z.enum(['available', 'sold', 'rented']),
  bedrooms: z.number().min(0, 'Bedrooms must be positive'),
  bathrooms: z.number().min(0, 'Bathrooms must be positive'),
  area_sqft: z.number().min(0, 'Area must be positive').optional(),
  year_built: z.number().min(1800).max(2100).optional(),
  floors: z.number().min(0).optional(),
  land_size_perches: z.number().min(0).optional(),
  parking_spaces: z.number().min(0).optional(),
  maid_room: z.boolean().optional(),
  min_rent_period_months: z.number().min(0).optional(),
  advance_months: z.number().min(0).optional(),
  deposit_months: z.number().min(0).optional(),
  featured: z.boolean(),
  amenities: z.array(z.string()).optional(),
  furnishing: z.enum(['furnished', 'semi-furnished', 'unfurnished']).optional(),
  price_without_furniture: z.number().min(0).optional(),
  price_suffix: z.string().max(30).optional(),
  project_name: z.string().max(150).optional(),
  meta_title: z.string().max(60, 'Meta title should be under 60 characters').optional(),
  meta_description: z.string().max(160, 'Meta description should be under 160 characters').optional(),
});

type PropertyFormData = z.infer<typeof propertySchema>;

interface PropertyImage {
  id?: string;
  file?: File;
  preview: string;
  is_primary: boolean;
}

// Conditional field helpers — single source of truth for what shows when
const showBedsBaths = (cat: Category) => cat === 'apartments' || cat === 'houses';
const showMaidRoom = (cat: Category) => cat === 'apartments' || cat === 'houses';
const showFloors = (cat: Category) => cat === 'houses';
const showLandSize = (cat: Category) => cat === 'houses' || cat === 'commercial' || cat === 'lands';
const showSqft = (cat: Category) => cat === 'apartments' || cat === 'houses' || cat === 'commercial';
const showFurnishing = (cat: Category) => cat === 'apartments' || cat === 'houses';

const digitsOnly = (value: string) => value.replace(/\D/g, '');
const parseDigitsToNumber = (value: string) => {
  const digits = digitsOnly(value);
  return digits === '' ? 0 : Number(digits);
};
const formatNumberInput = (value: number | undefined | null) => {
  if (value == null || value === 0 || Number.isNaN(Number(value))) return '';
  return Number(value).toLocaleString('en-US');
};

export default function PropertyForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [images, setImages] = useState<PropertyImage[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Location picker state
  const [district, setDistrict] = useState('');
  const [area, setArea] = useState('');
  const [locRawMode, setLocRawMode] = useState(false);
  const [locRaw, setLocRaw] = useState('');

  // Amenities toggle (UI-only)
  const [hasAmenities, setHasAmenities] = useState(false);

  const [formData, setFormData] = useState<PropertyFormData>({
    title: '',
    description: '',
    location: '',
    price: 0,
    currency: 'LKR',
    category: 'apartments',
    property_type: 'buy',
    status: 'available',
    bedrooms: 0,
    bathrooms: 0,
    area_sqft: undefined,
    year_built: undefined,
    floors: undefined,
    land_size_perches: undefined,
    parking_spaces: 0,
    maid_room: false,
    min_rent_period_months: undefined,
    advance_months: undefined,
    deposit_months: undefined,
    featured: false,
    amenities: [],
    furnishing: undefined,
    price_without_furniture: undefined,
    price_suffix: '',
    project_name: '',
    meta_title: '',
    meta_description: '',
  });

  const isRent = formData.property_type === 'rent';
  const cat = formData.category;

  useEffect(() => {
    if (isEditing) {
      fetchProperty();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchProperty = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('id,title,description,location,price,property_type,category,bedrooms,bathrooms,area_sqft,status,image_url,featured,currency,year_built,amenities,meta_title,meta_description,floors,land_size_perches,parking_spaces,maid_room,min_rent_period_months,advance_months,deposit_months,furnishing,price_without_furniture,project_name,price_suffix')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (data) {
        const d = data as any;
        setFormData({
          title: d.title,
          description: d.description || '',
          location: d.location,
          price: d.price != null ? Number(d.price) : 0,
          currency: (d.currency as 'LKR' | 'USD') || 'LKR',
          category: (d.category as Category) || 'apartments',
          property_type: d.property_type as 'buy' | 'rent',
          status: d.status as 'available' | 'sold' | 'rented',
          bedrooms: d.bedrooms != null ? Number(d.bedrooms) : 0,
          bathrooms: d.bathrooms != null ? Number(d.bathrooms) : 0,
          area_sqft: d.area_sqft || undefined,
          year_built: d.year_built || undefined,
          floors: d.floors ?? undefined,
          land_size_perches: d.land_size_perches != null ? Number(d.land_size_perches) : undefined,
          parking_spaces: d.parking_spaces ?? 0,
          maid_room: d.maid_room ?? false,
          min_rent_period_months: d.min_rent_period_months ?? undefined,
          advance_months: d.advance_months ?? undefined,
          deposit_months: d.deposit_months ?? undefined,
          featured: d.featured || false,
          amenities: d.amenities || [],
          furnishing: d.furnishing ?? undefined,
          price_without_furniture: d.price_without_furniture != null ? Number(d.price_without_furniture) : undefined,
          price_suffix: d.price_suffix || '',
          project_name: d.project_name || '',
          meta_title: d.meta_title || '',
          meta_description: d.meta_description || '',
        });

        // Split saved location back into district/area, or fall back to raw mode
        const parsed = parseLocation(d.location);
        if (parsed.raw) {
          setLocRawMode(true);
          setLocRaw(d.location);
        } else {
          setDistrict(parsed.district);
          setArea(parsed.area);
        }

        setHasAmenities((d.amenities || []).length > 0);

        const { data: imagesData } = await supabase
          .from('property_images')
          .select('id,image_url,is_primary,display_order')
          .eq('property_id', id)
          .order('display_order');

        if (imagesData) {
          setImages(
            imagesData.map((img) => ({
              id: img.id,
              preview: img.image_url,
              is_primary: img.is_primary,
            }))
          );
        }
      }
    } catch (error) {
      console.error('Error fetching property:', error);
      toast({ title: 'Error', description: 'Failed to load property', variant: 'destructive' });
      navigate('/admin/properties');
    } finally {
      setIsLoading(false);
    }
  };

  // Image add/remove/reorder/primary handled inside <ImagesManager />.

  // Build the payload, stripping fields that don't apply to the chosen category/type.
  const buildPayload = (data: PropertyFormData) => {
    const cleanTitle = formatPropertyTitle(data.title).trim();
    const finalLocation = locRawMode
      ? locRaw.trim()
      : composeLocation(area, district);
    const payload: Record<string, unknown> = {
      title: cleanTitle,
      description: data.description || null,
      location: finalLocation,
      price: data.price,
      currency: data.currency,
      category: data.category,
      property_type: data.property_type,
      status: data.status,
      bedrooms: showBedsBaths(data.category) ? data.bedrooms : 0,
      bathrooms: showBedsBaths(data.category) ? data.bathrooms : 0,
      area_sqft: showSqft(data.category) ? data.area_sqft ?? null : null,
      floors: showFloors(data.category) ? data.floors ?? null : null,
      land_size_perches: showLandSize(data.category) ? data.land_size_perches ?? null : null,
      parking_spaces: data.parking_spaces ?? 0,
      maid_room: showMaidRoom(data.category) ? !!data.maid_room : false,
      min_rent_period_months: data.property_type === 'rent' ? data.min_rent_period_months ?? null : null,
      advance_months: data.property_type === 'rent' ? data.advance_months ?? null : null,
      deposit_months: data.property_type === 'rent' ? data.deposit_months ?? null : null,
      year_built: data.year_built ?? null,
      featured: data.featured,
      amenities: hasAmenities ? (data.amenities || []) : [],
      furnishing: showFurnishing(data.category) ? (data.furnishing ?? null) : null,
      price_without_furniture:
        showFurnishing(data.category) && data.furnishing === 'furnished' && data.price_without_furniture
          ? data.price_without_furniture
          : null,
      price_suffix: data.price_suffix?.trim() ? data.price_suffix.trim() : null,
      project_name: data.project_name?.trim() ? data.project_name.trim() : null,
      meta_title: data.meta_title || null,
      meta_description: data.meta_description || null,
    };
    return payload;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = propertySchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSaving(true);
    try {
      let propertyId = id;
      const payload = buildPayload(formData);

      if (isEditing) {
        const { error } = await (supabase.from('properties') as any).update(payload).eq('id', id);
        if (error) throw error;
        await logAuditAction('property_updated', 'property', id, { title: payload.title });
      } else {
        const { data, error } = await (supabase.from('properties') as any)
          .insert(payload)
          .select('id')
          .single();
        if (error) throw error;
        propertyId = data.id;
        await logAuditAction('property_created', 'property', propertyId, { title: payload.title });
      }

      // Upload new images, respecting current order
      const newImages = images.filter((img) => img.file);
      for (let i = 0; i < newImages.length; i++) {
        const img = newImages[i];
        if (!img.file) continue;

        const fileExt = img.file.name.split('.').pop();
        const fileName = `${propertyId}/${Date.now()}-${i}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('property-images')
          .upload(fileName, img.file);
        if (uploadError) {
          console.error('Upload error:', uploadError);
          continue;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('property-images')
          .getPublicUrl(fileName);

        await supabase.from('property_images').insert({
          property_id: propertyId,
          image_url: publicUrl,
          display_order: images.indexOf(img),
          is_primary: img.is_primary,
        });

        if (img.is_primary) {
          await supabase.from('properties').update({ image_url: publicUrl }).eq('id', propertyId);
        }
      }

      // Persist reorder for existing images
      const existingImages = images.filter((img) => img.id);
      for (let i = 0; i < existingImages.length; i++) {
        const img = existingImages[i];
        await supabase
          .from('property_images')
          .update({ display_order: images.indexOf(img), is_primary: img.is_primary })
          .eq('id', img.id!);
      }

      // Sync the property's cover (image_url) with whichever image is currently primary
      const primary = images.find((img) => img.is_primary);
      if (primary?.preview && !primary.file) {
        await supabase
          .from('properties')
          .update({ image_url: primary.preview })
          .eq('id', propertyId);
      } else if (!primary && images[0]?.preview && !images[0].file) {
        await supabase
          .from('properties')
          .update({ image_url: images[0].preview })
          .eq('id', propertyId);
      }

      toast({
        title: 'Success',
        description: `Property ${isEditing ? 'updated' : 'created'} successfully`,
      });
      navigate('/admin/properties');
    } catch (error) {
      console.error('Error saving property:', error);
      toast({ title: 'Error', description: 'Failed to save property', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/properties')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div>
          <h1 className="font-display text-3xl font-bold">
            {isEditing ? 'Edit Property' : 'Add New Property'}
          </h1>
          <p className="text-muted-foreground">
            {isEditing ? 'Update property details' : 'Create a new property listing'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-6">
          {/* Main Details */}
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Property Details</CardTitle>
              <CardDescription>Basic information about the property</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-4">
                <div>
                  <Label htmlFor="featured" className="text-base">Featured Listing</Label>
                  <p className="text-sm text-muted-foreground">Show on homepage</p>
                </div>
                <Switch
                  id="featured"
                  checked={formData.featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  onBlur={(e) =>
                    setFormData({ ...formData, title: formatPropertyTitle(e.target.value).trim() })
                  }
                  placeholder="e.g., Luxury Villa in Colombo 7"
                  className={errors.title ? 'border-destructive' : ''}
                />
                <p className="text-xs text-muted-foreground">
                  Auto-formatted to formal title case when you click away.
                </p>
                {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the property..."
                  rows={5}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="project_name">Project Name (optional)</Label>
                <Input
                  id="project_name"
                  value={formData.project_name || ''}
                  onChange={(e) => setFormData({ ...formData, project_name: e.target.value })}
                  placeholder="e.g., Ru Residencies Nugegoda"
                />
                <p className="text-xs text-muted-foreground">
                  Tag this listing as part of a development project. A "Project" badge will appear on the card.
                </p>
              </div>

              <LocationPicker
                district={district}
                area={area}
                rawMode={locRawMode}
                rawValue={locRaw}
                onChange={({ district: d, area: a, rawMode, rawValue }) => {
                  setDistrict(d);
                  setArea(a);
                  setLocRawMode(rawMode);
                  setLocRaw(rawValue);
                  // Keep formData.location in sync for zod validation
                  const composed = rawMode ? rawValue.trim() : composeLocation(a, d);
                  setFormData((prev) => ({ ...prev, location: composed }));
                }}
                error={errors.location}
              />

              {/* Category + Listing type */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value: Category) =>
                      setFormData({ ...formData, category: value })
                    }
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="apartments">Apartments</SelectItem>
                      <SelectItem value="houses">Houses</SelectItem>
                      <SelectItem value="commercial">Commercial</SelectItem>
                      <SelectItem value="lands">Lands</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="property_type">Listing *</Label>
                  <Select
                    value={formData.property_type}
                    onValueChange={(value: 'buy' | 'rent') =>
                      setFormData({ ...formData, property_type: value })
                    }
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="buy">For Sale</SelectItem>
                      <SelectItem value="rent">For Rent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Price + Currency + Status */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="price">Price *</Label>
                  <Input
                    id="price"
                    type="text"
                    inputMode="numeric"
                    value={formatNumberInput(formData.price)}
                    onChange={(e) => setFormData({ ...formData, price: parseDigitsToNumber(e.target.value) })}
                    placeholder="Type price"
                    className={errors.price ? 'border-destructive' : ''}
                  />
                  {errors.price && <p className="text-sm text-destructive">{errors.price}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value: 'LKR' | 'USD') =>
                      setFormData({ ...formData, currency: value })
                    }
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LKR">LKR</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: 'available' | 'sold' | 'rented') =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="sold">Sold</SelectItem>
                      <SelectItem value="rented">Rented</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Price suffix (optional) */}
              <div className="space-y-2">
                <Label htmlFor="price_suffix">Price Suffix (optional)</Label>
                <Select
                  value={formData.price_suffix && formData.price_suffix.length > 0 ? formData.price_suffix : 'none'}
                  onValueChange={(value) =>
                    setFormData({ ...formData, price_suffix: value === 'none' ? '' : value })
                  }
                >
                  <SelectTrigger><SelectValue placeholder="No suffix" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No suffix</SelectItem>
                    <SelectItem value="Onwards">Onwards</SelectItem>
                    <SelectItem value="Upwards">Upwards</SelectItem>
                    <SelectItem value="Negotiable">Negotiable</SelectItem>
                    <SelectItem value="Starting from">Starting from</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Appears after the price (e.g. "Rs. 25 Million Onwards"). Leave as "No suffix" to show the price alone.
                </p>
              </div>

              {/* Conditional: Beds / Baths */}
              {showBedsBaths(cat) && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="bedrooms">Bedrooms</Label>
                    <Input
                      id="bedrooms"
                      type="text"
                      inputMode="numeric"
                      value={formatNumberInput(formData.bedrooms)}
                      onChange={(e) => setFormData({ ...formData, bedrooms: parseDigitsToNumber(e.target.value) })}
                      placeholder="Type bedrooms"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bathrooms">Washrooms</Label>
                    <Input
                      id="bathrooms"
                      type="text"
                      inputMode="numeric"
                      value={formatNumberInput(formData.bathrooms)}
                      onChange={(e) => setFormData({ ...formData, bathrooms: parseDigitsToNumber(e.target.value) })}
                      placeholder="Type washrooms"
                    />
                  </div>
                  <div className="space-y-2 flex flex-col">
                    <Label htmlFor="maid_room">Maid Room</Label>
                    <div className="flex items-center h-10">
                      <Switch
                        id="maid_room"
                        checked={!!formData.maid_room}
                        onCheckedChange={(c) => setFormData({ ...formData, maid_room: c })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Conditional: Furnishing (apartments + houses) */}
              {showFurnishing(cat) && (
                <div className="grid gap-4 sm:grid-cols-2 rounded-lg border border-dashed border-muted-foreground/30 p-4 bg-muted/20">
                  <div className="space-y-2">
                    <Label htmlFor="furnishing">Furnishing</Label>
                    <Select
                      value={formData.furnishing ?? 'unset'}
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          furnishing: value === 'unset' ? undefined : (value as 'furnished' | 'semi-furnished' | 'unfurnished'),
                          price_without_furniture: value === 'furnished' ? formData.price_without_furniture : undefined,
                        })
                      }
                    >
                      <SelectTrigger><SelectValue placeholder="Not specified" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unset">Not specified</SelectItem>
                        <SelectItem value="furnished">Furnished</SelectItem>
                        <SelectItem value="semi-furnished">Semi-Furnished</SelectItem>
                        <SelectItem value="unfurnished">Unfurnished</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.furnishing === 'furnished' && (
                    <div className="space-y-2">
                      <Label htmlFor="price_without_furniture">Price Without Furniture (optional)</Label>
                      <Input
                        id="price_without_furniture"
                        type="text"
                        inputMode="numeric"
                        value={formatNumberInput(formData.price_without_furniture)}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            price_without_furniture: digitsOnly(e.target.value) === '' ? undefined : parseDigitsToNumber(e.target.value),
                          })
                        }
                        placeholder="Type price without furniture"
                      />
                      <p className="text-xs text-muted-foreground">
                        Shown alongside the main price as "without furniture".
                      </p>
                    </div>
                  )}
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-4">
                {showFloors(cat) && (
                  <div className="space-y-2">
                    <Label htmlFor="floors">Floors</Label>
                    <Input
                      id="floors"
                      type="number"
                      value={formData.floors ?? ''}
                      onChange={(e) =>
                        setFormData({ ...formData, floors: e.target.value ? Number(e.target.value) : undefined })
                      }
                      min={0}
                    />
                  </div>
                )}
                {showLandSize(cat) && (
                  <div className="space-y-2">
                    <Label htmlFor="land_size_perches">Land Size (perches)</Label>
                    <Input
                      id="land_size_perches"
                      type="number"
                      step="0.01"
                      value={formData.land_size_perches ?? ''}
                      onChange={(e) =>
                        setFormData({ ...formData, land_size_perches: e.target.value ? Number(e.target.value) : undefined })
                      }
                      min={0}
                    />
                  </div>
                )}
                {showSqft(cat) && (
                  <div className="space-y-2">
                    <Label htmlFor="area_sqft">Built-up Area (sq ft)</Label>
                    <Input
                      id="area_sqft"
                      type="number"
                      value={formData.area_sqft || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, area_sqft: e.target.value ? Number(e.target.value) : undefined })
                      }
                      min={0}
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="parking_spaces">Parking Spaces</Label>
                  <Input
                    id="parking_spaces"
                    type="number"
                    value={formData.parking_spaces ?? 0}
                    onChange={(e) => setFormData({ ...formData, parking_spaces: Number(e.target.value) })}
                    min={0}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="year_built">Year Built</Label>
                  <Input
                    id="year_built"
                    type="number"
                    value={formData.year_built || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, year_built: e.target.value ? Number(e.target.value) : undefined })
                    }
                    min={1800}
                    max={2100}
                  />
                </div>
              </div>

              {/* Conditional: Rental terms */}
              {isRent && (
                <div className="grid gap-4 sm:grid-cols-3 rounded-lg border border-dashed border-muted-foreground/30 p-4 bg-muted/20">
                  <div className="space-y-2">
                    <Label htmlFor="min_rent_period_months">Min Rent Period (months)</Label>
                    <Input
                      id="min_rent_period_months"
                      type="number"
                      value={formData.min_rent_period_months ?? ''}
                      onChange={(e) =>
                        setFormData({ ...formData, min_rent_period_months: e.target.value ? Number(e.target.value) : undefined })
                      }
                      min={0}
                      placeholder="e.g., 12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="advance_months">Advance (months)</Label>
                    <Input
                      id="advance_months"
                      type="number"
                      value={formData.advance_months ?? ''}
                      onChange={(e) =>
                        setFormData({ ...formData, advance_months: e.target.value ? Number(e.target.value) : undefined })
                      }
                      min={0}
                      placeholder="e.g., 6"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deposit_months">Deposit (months)</Label>
                    <Input
                      id="deposit_months"
                      type="number"
                      value={formData.deposit_months ?? ''}
                      onChange={(e) =>
                        setFormData({ ...formData, deposit_months: e.target.value ? Number(e.target.value) : undefined })
                      }
                      min={0}
                      placeholder="e.g., 2"
                    />
                  </div>
                </div>
              )}

              {/* Amenities */}
              <AmenitiesPicker
                enabled={hasAmenities}
                selected={formData.amenities || []}
                onEnabledChange={setHasAmenities}
                onChange={(next) => setFormData({ ...formData, amenities: next })}
              />
            </CardContent>
          </Card>
        </div>

        {/* Images — full width, at the bottom for easy reordering */}
        <ImagesManager images={images} onChange={setImages} />

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => navigate('/admin/properties')}>
            Cancel
          </Button>
          <Button type="submit" variant="gold" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : isEditing ? (
              'Update Property'
            ) : (
              'Create Property'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
