import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, Pencil, Trash2, Search, Star, StarOff, MoreHorizontal,
  FileDown, CheckSquare
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { logAuditAction } from '@/lib/audit';
import { buildCsv } from '@/lib/csv';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';

interface Property {
  id: string;
  title: string;
  location: string;
  price: number;
  property_type: string;
  category?: string | null;
  status: string;
  bedrooms: number;
  featured: boolean;
  created_at: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  apartments: 'Apartments',
  houses: 'Houses',
  commercial: 'Commercial',
  lands: 'Lands',
};

export default function PropertiesList() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState<{ type: string; value?: string } | null>(null);
  const itemsPerPage = 10;

  useEffect(() => { fetchProperties(); }, []);

  const fetchProperties = async () => {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('id,title,location,price,property_type,category,status,bedrooms,bathrooms,area_sqft,image_url,featured,currency,price_suffix,created_at,updated_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setProperties(data || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
      toast({ title: 'Error', description: 'Failed to load properties', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFeatured = async (id: string, currentValue: boolean) => {
    try {
      const { error } = await supabase.from('properties').update({ featured: !currentValue }).eq('id', id);
      if (error) throw error;
      setProperties((prev) => prev.map((p) => (p.id === id ? { ...p, featured: !currentValue } : p)));
      toast({ title: 'Success', description: `Property ${!currentValue ? 'marked as featured' : 'removed from featured'}` });
      logAuditAction(!currentValue ? 'property_featured' : 'property_unfeatured', 'property', id);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update property', variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const { error } = await supabase.from('properties').delete().eq('id', deleteId);
      if (error) throw error;
      setProperties((prev) => prev.filter((p) => p.id !== deleteId));
      setSelectedIds((prev) => { const n = new Set(prev); n.delete(deleteId); return n; });
      toast({ title: 'Success', description: 'Property deleted successfully' });
      logAuditAction('property_deleted', 'property', deleteId);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete property', variant: 'destructive' });
    } finally {
      setDeleteId(null);
    }
  };

  // Bulk actions
  const handleBulkAction = async () => {
    if (!bulkAction || selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    try {
      if (bulkAction.type === 'delete') {
        const { error } = await supabase.from('properties').delete().in('id', ids);
        if (error) throw error;
        setProperties((prev) => prev.filter((p) => !selectedIds.has(p.id)));
        toast({ title: 'Success', description: `${ids.length} properties deleted` });
        logAuditAction('bulk_delete', 'property', undefined, { count: ids.length });
      } else if (bulkAction.type === 'status' && bulkAction.value) {
        const { error } = await supabase.from('properties').update({ status: bulkAction.value }).in('id', ids);
        if (error) throw error;
        setProperties((prev) => prev.map((p) => selectedIds.has(p.id) ? { ...p, status: bulkAction.value! } : p));
        toast({ title: 'Success', description: `${ids.length} properties updated to ${bulkAction.value}` });
        logAuditAction('bulk_status_update', 'property', undefined, { count: ids.length, status: bulkAction.value });
      } else if (bulkAction.type === 'featured') {
        const { error } = await supabase.from('properties').update({ featured: true }).in('id', ids);
        if (error) throw error;
        setProperties((prev) => prev.map((p) => selectedIds.has(p.id) ? { ...p, featured: true } : p));
        toast({ title: 'Success', description: `${ids.length} properties marked as featured` });
        logAuditAction('bulk_featured', 'property', undefined, { count: ids.length });
      }
      setSelectedIds(new Set());
    } catch (error) {
      toast({ title: 'Error', description: 'Bulk action failed', variant: 'destructive' });
    } finally {
      setBulkAction(null);
    }
  };

  const exportCSV = () => {
    if (filteredProperties.length === 0) {
      toast({ title: 'No Data', description: 'No properties to export', variant: 'destructive' });
      return;
    }
    const headers = ['Title', 'Category', 'Location', 'Price', 'Type', 'Status', 'Bedrooms', 'Featured', 'Date Added'];
    const rows = filteredProperties.map((p) => [
      p.title,
      CATEGORY_LABELS[p.category || 'apartments'] || p.category || 'Apartments',
      p.location,
      p.price,
      p.property_type === 'buy' ? 'For Sale' : 'For Rent',
      p.status,
      p.bedrooms,
      p.featured ? 'Yes' : 'No',
      new Date(p.created_at).toLocaleDateString(),
    ]);
    const csv = buildCsv(headers, rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vp-properties-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Export Complete', description: `Exported ${filteredProperties.length} properties` });
  };

  const formatPrice = (price: number, type: string) => {
    const formatted = new Intl.NumberFormat('en-LK').format(price);
    return type === 'rent' ? `LKR ${formatted}/mo` : `LKR ${formatted}`;
  };

  const filteredProperties = useMemo(() => properties.filter((property) => {
    const matchesSearch = property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || property.property_type === typeFilter;
    const matchesCategory = categoryFilter === 'all' || (property.category || 'apartments') === categoryFilter;
    const matchesStatus = statusFilter === 'all' || property.status === statusFilter;
    return matchesSearch && matchesType && matchesCategory && matchesStatus;
  }), [properties, searchTerm, typeFilter, categoryFilter, statusFilter]);

  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);
  const paginatedProperties = filteredProperties.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => { setCurrentPage(1); setSelectedIds(new Set()); }, [searchTerm, typeFilter, categoryFilter, statusFilter]);

  const allPageSelected = paginatedProperties.length > 0 && paginatedProperties.every((p) => selectedIds.has(p.id));
  const toggleAll = () => {
    if (allPageSelected) {
      setSelectedIds((prev) => { const n = new Set(prev); paginatedProperties.forEach((p) => n.delete(p.id)); return n; });
    } else {
      setSelectedIds((prev) => { const n = new Set(prev); paginatedProperties.forEach((p) => n.add(p.id)); return n; });
    }
  };
  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const n = new Set(prev);
      if (n.has(id)) {
        n.delete(id);
      } else {
        n.add(id);
      }
      return n;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Properties</h1>
          <p className="text-muted-foreground">Manage your property listings</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCSV}>
            <FileDown className="mr-2 h-4 w-4" />Export CSV
          </Button>
          <Link to="/admin/properties/new">
            <Button variant="gold">
              <Plus className="mr-2 h-4 w-4" />Add Property
            </Button>
          </Link>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="flex items-center gap-3 rounded-lg border bg-card p-3 shadow-sm">
          <CheckSquare className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium">{selectedIds.size} selected</span>
          <div className="ml-auto flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setBulkAction({ type: 'status', value: 'available' })}>
              Mark Available
            </Button>
            <Button size="sm" variant="outline" onClick={() => setBulkAction({ type: 'status', value: 'sold' })}>
              Mark Sold
            </Button>
            <Button size="sm" variant="outline" onClick={() => setBulkAction({ type: 'featured' })}>
              <Star className="mr-1 h-3 w-3" />Feature
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setBulkAction({ type: 'delete' })}>
              <Trash2 className="mr-1 h-3 w-3" />Delete
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds(new Set())}>Clear</Button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search properties..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="apartments">Apartments</SelectItem>
            <SelectItem value="houses">Houses</SelectItem>
            <SelectItem value="commercial">Commercial</SelectItem>
            <SelectItem value="lands">Lands</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[150px]"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="buy">For Sale</SelectItem>
            <SelectItem value="rent">For Rent</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="sold">Sold</SelectItem>
            <SelectItem value="rented">Rented</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox checked={allPageSelected} onCheckedChange={toggleAll} />
              </TableHead>
              <TableHead>Property</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Featured</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={9} className="text-center py-8">Loading properties...</TableCell></TableRow>
            ) : filteredProperties.length === 0 ? (
              <TableRow><TableCell colSpan={9} className="text-center py-8">No properties found</TableCell></TableRow>
            ) : (
              paginatedProperties.map((property) => (
                <TableRow key={property.id} className={selectedIds.has(property.id) ? "bg-muted/50" : ""}>
                  <TableCell>
                    <Checkbox checked={selectedIds.has(property.id)} onCheckedChange={() => toggleOne(property.id)} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="font-medium">{property.title}</p>
                        <p className="text-sm text-muted-foreground">{property.bedrooms} bedrooms</p>
                      </div>
                      {property.status === 'sold' && (
                        <span className="rounded bg-destructive px-1.5 py-0.5 text-[10px] font-bold uppercase text-destructive-foreground">
                          Sold
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {CATEGORY_LABELS[property.category || 'apartments']}
                    </Badge>
                  </TableCell>
                  <TableCell>{property.location}</TableCell>
                  <TableCell className="font-medium">{formatPrice(property.price, property.property_type)}</TableCell>
                  <TableCell>
                    <Badge variant={property.property_type === 'buy' ? 'default' : 'secondary'}>
                      {property.property_type === 'buy' ? 'For Sale' : 'For Rent'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={property.status === 'available' ? 'default' : 'secondary'}
                      className={property.status === 'available' ? 'bg-green-500' : property.status === 'sold' ? 'bg-red-500' : ''}
                    >
                      {property.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="sm" onClick={() => toggleFeatured(property.id, property.featured)}>
                      {property.featured ? <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> : <StarOff className="h-4 w-4 text-muted-foreground" />}
                    </Button>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/admin/properties/${property.id}/edit`}><Pencil className="mr-2 h-4 w-4" />Edit</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setDeleteId(property.id)}>
                          <Trash2 className="mr-2 h-4 w-4" />Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * itemsPerPage + 1}–{Math.min(currentPage * itemsPerPage, filteredProperties.length)} of {filteredProperties.length} properties
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>Previous</Button>
            {Array.from({ length: totalPages }, (_, i) => (
              <Button key={i + 1} variant={currentPage === i + 1 ? 'default' : 'outline'} size="sm" onClick={() => setCurrentPage(i + 1)}>{i + 1}</Button>
            ))}
            <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Property</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete this property? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Action Confirmation */}
      <AlertDialog open={!!bulkAction} onOpenChange={() => setBulkAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {bulkAction?.type === 'delete' ? 'Delete Selected Properties' : 'Update Selected Properties'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {bulkAction?.type === 'delete'
                ? `Are you sure you want to delete ${selectedIds.size} properties? This action cannot be undone.`
                : `This will update ${selectedIds.size} properties. Continue?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkAction}
              className={bulkAction?.type === 'delete' ? 'bg-destructive text-destructive-foreground' : ''}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
