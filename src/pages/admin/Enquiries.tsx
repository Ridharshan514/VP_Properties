import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Search, 
  FileDown, 
  Mail, 
  Phone,
  Calendar,
  Building2,
  MoreHorizontal,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { logAuditAction } from '@/lib/audit';
import { buildCsv } from '@/lib/csv';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';

interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: string;
  created_at: string;
  properties?: { id: string; title: string } | null;
}

const STATUSES = [
  { value: 'new', label: 'New', color: 'bg-blue-500' },
  { value: 'contacted', label: 'Contacted', color: 'bg-amber-500' },
  { value: 'negotiation', label: 'Negotiation', color: 'bg-violet-500' },
  { value: 'closed', label: 'Closed', color: 'bg-muted-foreground' },
];

const STATUS_FLOW: Record<string, string> = {
  new: 'contacted',
  contacted: 'negotiation',
  negotiation: 'closed',
};

const ITEMS_PER_PAGE = 10;

export default function Enquiries() {
  const [searchParams] = useSearchParams();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [propertyFilter, setPropertyFilter] = useState<string>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchEnquiries();
    if (searchParams.get('export') === 'true') {
      setTimeout(() => exportToCSV(), 1000);
    }
  }, [searchParams]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, dateFilter, propertyFilter]);

  const fetchEnquiries = async () => {
    try {
      const { data, error } = await supabase
        .from('enquiries')
        .select('*, properties(id, title)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEnquiries(data || []);
    } catch (error) {
      console.error('Error fetching enquiries:', error);
      toast({ title: 'Error', description: 'Failed to load enquiries', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('enquiries')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;

      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
      );
      logAuditAction('enquiry_status_changed', 'enquiry', id, { newStatus });

      toast({ title: 'Success', description: `Status updated to ${STATUSES.find(s => s.value === newStatus)?.label}` });
    } catch (error) {
      console.error('Error updating status:', error);
      toast({ title: 'Error', description: 'Failed to update status', variant: 'destructive' });
    }
  };

  const advanceStatus = (id: string, currentStatus: string) => {
    const next = STATUS_FLOW[currentStatus];
    if (next) updateStatus(id, next);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const { error } = await supabase.from('enquiries').delete().eq('id', deleteId);
      if (error) throw error;
      setEnquiries((prev) => prev.filter((e) => e.id !== deleteId));
      logAuditAction('enquiry_deleted', 'enquiry', deleteId);
      toast({ title: 'Success', description: 'Enquiry deleted successfully' });
    } catch (error) {
      console.error('Error deleting enquiry:', error);
      toast({ title: 'Error', description: 'Failed to delete enquiry', variant: 'destructive' });
    } finally {
      setDeleteId(null);
    }
  };

  const exportToCSV = () => {
    const filteredData = getFilteredEnquiries();
    if (filteredData.length === 0) {
      toast({ title: 'No Data', description: 'No enquiries to export', variant: 'destructive' });
      return;
    }

    const headers = ['Name', 'Email', 'Phone', 'Message', 'Property', 'Status', 'Date'];
    const rows = filteredData.map((e) => [
      e.name,
      e.email,
      e.phone || '',
      e.message,
      e.properties?.title || 'General Enquiry',
      e.status,
      new Date(e.created_at).toLocaleDateString(),
    ]);

    const csvContent = buildCsv(headers, rows);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vp-properties-enquiries-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Export Complete', description: `Exported ${filteredData.length} enquiries` });
  };

  const getFilteredEnquiries = () => {
    return enquiries.filter((enquiry) => {
      const matchesSearch =
        enquiry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enquiry.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enquiry.message.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || enquiry.status === statusFilter;
      
      // Date filter
      let matchesDate = true;
      if (dateFilter !== 'all') {
        const days = parseInt(dateFilter);
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        matchesDate = new Date(enquiry.created_at) >= cutoff;
      }

      // Property filter
      const matchesProperty = propertyFilter === 'all' || enquiry.properties?.id === propertyFilter;

      return matchesSearch && matchesStatus && matchesDate && matchesProperty;
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const s = STATUSES.find(st => st.value === status);
    if (!s) return <Badge>{status}</Badge>;
    return <Badge className={s.color}>{s.label}</Badge>;
  };

  const filteredEnquiries = getFilteredEnquiries();
  const totalPages = Math.ceil(filteredEnquiries.length / ITEMS_PER_PAGE);
  const paginatedEnquiries = filteredEnquiries.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const statsData = {
    total: enquiries.length,
    new: enquiries.filter((e) => e.status === 'new').length,
    contacted: enquiries.filter((e) => e.status === 'contacted').length,
    negotiation: enquiries.filter((e) => e.status === 'negotiation').length,
    closed: enquiries.filter((e) => e.status === 'closed').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Enquiries</h1>
          <p className="text-muted-foreground">Manage contact form submissions</p>
        </div>
        <Button variant="outline" onClick={exportToCSV}>
          <FileDown className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
          </CardHeader>
          <CardContent><p className="text-2xl font-bold">{statsData.total}</p></CardContent>
        </Card>
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-600">New</CardTitle>
          </CardHeader>
          <CardContent><p className="text-2xl font-bold text-blue-600">{statsData.new}</p></CardContent>
        </Card>
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-600">Contacted</CardTitle>
          </CardHeader>
          <CardContent><p className="text-2xl font-bold text-amber-600">{statsData.contacted}</p></CardContent>
        </Card>
        <Card className="border-violet-200 bg-violet-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-violet-600">Negotiation</CardTitle>
          </CardHeader>
          <CardContent><p className="text-2xl font-bold text-violet-600">{statsData.negotiation}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Closed</CardTitle>
          </CardHeader>
          <CardContent><p className="text-2xl font-bold">{statsData.closed}</p></CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search enquiries..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {STATUSES.map(s => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={dateFilter} onValueChange={setDateFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Date Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 3 months</SelectItem>
          </SelectContent>
        </Select>
        <Select value={propertyFilter} onValueChange={setPropertyFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Property" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Properties</SelectItem>
            {Array.from(new Map(enquiries.filter(e => e.properties).map(e => [e.properties!.id, e.properties!.title]))).map(([id, title]) => (
              <SelectItem key={id} value={id}>{title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Enquiry List */}
      <div className="space-y-4">
        {isLoading ? (
          <Card><CardContent className="py-8 text-center">Loading enquiries...</CardContent></Card>
        ) : paginatedEnquiries.length === 0 ? (
          <Card><CardContent className="py-8 text-center text-muted-foreground">No enquiries found</CardContent></Card>
        ) : (
          paginatedEnquiries.map((enquiry) => (
            <Card key={enquiry.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col lg:flex-row">
                  <div className="flex-1 p-6">
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                          {enquiry.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold">{enquiry.name}</h3>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />{enquiry.email}
                            </span>
                            {enquiry.phone && (
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />{enquiry.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {getStatusBadge(enquiry.status)}
                    </div>

                    {enquiry.properties && (
                      <div className="mb-3 flex items-center gap-2 text-sm">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{enquiry.properties.title}</span>
                      </div>
                    )}

                    <p className="text-sm leading-relaxed">{enquiry.message}</p>

                    <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {formatDate(enquiry.created_at)}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 border-t p-4 lg:border-l lg:border-t-0">
                    {STATUS_FLOW[enquiry.status] && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => advanceStatus(enquiry.id, enquiry.status)}
                        className="whitespace-nowrap"
                      >
                        <ArrowRight className="mr-1 h-3 w-3" />
                        {STATUSES.find(s => s.value === STATUS_FLOW[enquiry.status])?.label}
                      </Button>
                    )}

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {STATUSES.map(s => (
                          <DropdownMenuItem
                            key={s.value}
                            onClick={() => updateStatus(enquiry.id, s.value)}
                            disabled={enquiry.status === s.value}
                          >
                            <div className={`mr-2 h-2 w-2 rounded-full ${s.color}`} />
                            {s.label}
                          </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <a href={`mailto:${enquiry.email}`}>
                            <Mail className="mr-2 h-4 w-4" />Send Email
                          </a>
                        </DropdownMenuItem>
                        {enquiry.phone && (
                          <DropdownMenuItem asChild>
                            <a href={`tel:${enquiry.phone}`}>
                              <Phone className="mr-2 h-4 w-4" />Call
                            </a>
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => setDeleteId(enquiry.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, filteredEnquiries.length)} of {filteredEnquiries.length}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const page = currentPage <= 3 ? i + 1 : currentPage + i - 2;
              if (page < 1 || page > totalPages) return null;
              return (
                <Button key={page} variant={currentPage === page ? 'default' : 'outline'} size="sm" onClick={() => setCurrentPage(page)}>
                  {page}
                </Button>
              );
            })}
            <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Enquiry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this enquiry? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
