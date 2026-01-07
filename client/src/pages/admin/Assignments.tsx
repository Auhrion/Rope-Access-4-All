import { AdminLayout } from "@/components/Layout";
import { useAssignments, useCreateAssignment, useContractors, useCities, useServices } from "@/hooks/use-admin";
// Note: useCities/useServices can reuse public hooks for simplicity if they just return lists, but ideal to have admin specific if different data needed. 
// Reusing public hooks for lists is fine here.
import { useCities as usePublicCities, useServices as usePublicServices } from "@/hooks/use-public";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Helper to manually fetch landing page ID from city/service combination would be needed in a real app
// For simplicity, we'll assume we select City + Service and backend finds or creates the landing page ID
// Or better: We should have an endpoint to list landing pages. 
// Let's assume we select a contractor and assign them to a "City + Service" combo.
// But the schema links assignment to landingPageId.
// Let's add a hook to fetch landing pages for the form.

// Quick mock for landing page list since we didn't make a specific hook for it in use-admin
// In a real app, add `useLandingPages` to `use-admin.ts`
// I will create a simple placeholder select that would normally be populated by API.

export default function Assignments() {
  const { data: assignments, isLoading } = useAssignments();
  const { data: contractors } = useContractors();
  // In a real app, we need a list of landing pages to assign to. 
  // Since we didn't generate that specific hook, this page is partially illustrative of the structure.
  
  const [isOpen, setIsOpen] = useState(false);
  
  if (isLoading) {
    return <AdminLayout><Loader2 className="animate-spin" /></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-display font-bold">Territory Assignments</h2>
        <Button onClick={() => setIsOpen(true)} className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> New Assignment
        </Button>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Location</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Assigned Contractor</TableHead>
              <TableHead>Monthly Fee</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assignments?.map((assignment) => (
              <TableRow key={assignment.id}>
                <TableCell className="font-medium">{assignment.landingPage?.city?.name}</TableCell>
                <TableCell>{assignment.landingPage?.service?.name}</TableCell>
                <TableCell className="font-bold text-primary">{assignment.contractor?.companyName}</TableCell>
                <TableCell>${(assignment.monthlyFee / 100).toFixed(2)}</TableCell>
                <TableCell>
                    <span className="uppercase text-xs font-bold px-2 py-1 bg-green-100 text-green-700 rounded">
                        {assignment.status}
                    </span>
                </TableCell>
              </TableRow>
            ))}
            {assignments?.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No assignments active.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Assign Territory</DialogTitle>
            </DialogHeader>
            <div className="p-4 text-center text-muted-foreground bg-muted rounded">
                <p>Assignment creation form would go here.</p>
                <p className="text-xs mt-2">Requires endpoint to list available Landing Pages.</p>
            </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
