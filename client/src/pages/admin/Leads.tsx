import { AdminLayout } from "@/components/Layout";
import { useLeads, useUpdateLead } from "@/hooks/use-admin";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";

export default function Leads() {
  const { data: leads, isLoading } = useLeads();
  const updateMutation = useUpdateLead();

  if (isLoading) {
    return <AdminLayout><Loader2 className="animate-spin" /></AdminLayout>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-700';
      case 'contacted': return 'bg-yellow-100 text-yellow-700';
      case 'won': return 'bg-green-100 text-green-700';
      case 'lost': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
        case 'emergency': return 'destructive text-destructive-foreground';
        case 'medium': return 'secondary';
        default: return 'outline';
    }
  };

  return (
    <AdminLayout>
      <h2 className="text-2xl font-display font-bold mb-6">Lead Management</h2>
      
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Service / Location</TableHead>
              <TableHead>Urgency</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads?.map((lead) => (
              <TableRow key={lead.id}>
                <TableCell className="whitespace-nowrap font-mono text-xs">
                  {lead.createdAt && format(new Date(lead.createdAt), "MMM d, yyyy HH:mm")}
                </TableCell>
                <TableCell>
                  <div className="font-bold">{lead.name}</div>
                  <div className="text-xs text-muted-foreground">{lead.email}</div>
                  <div className="text-xs text-muted-foreground">{lead.phone}</div>
                </TableCell>
                <TableCell>
                  <div className="text-sm font-medium">{lead.landingPage?.service?.name}</div>
                  <div className="text-xs text-muted-foreground">{lead.landingPage?.city?.name}</div>
                </TableCell>
                <TableCell>
                  <Badge variant={getUrgencyColor(lead.urgency) as any} className="uppercase text-[10px]">
                    {lead.urgency}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Select 
                    defaultValue={lead.status} 
                    onValueChange={(val) => updateMutation.mutate({ id: lead.id, status: val })}
                    disabled={updateMutation.isPending}
                  >
                    <SelectTrigger className={`w-[130px] h-8 text-xs font-bold uppercase ${getStatusColor(lead.status)} border-0`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="quoted">Quoted</SelectItem>
                      <SelectItem value="won">Won</SelectItem>
                      <SelectItem value="lost">Lost</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
}
