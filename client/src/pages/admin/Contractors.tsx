import { useState } from "react";
import { AdminLayout } from "@/components/Layout";
import { useContractors, useCreateContractor, useUpdateContractor } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContractorSchema } from "@shared/schema";
import { z } from "zod";
import { Loader2, Plus, Pencil, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type ContractorFormProps = {
  contractor?: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function ContractorDialog({ contractor, open, onOpenChange }: ContractorFormProps) {
  const isEditing = !!contractor;
  const createMutation = useCreateContractor();
  const updateMutation = useUpdateContractor();
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertContractorSchema),
    defaultValues: contractor || {
      companyName: "",
      contactName: "",
      email: "",
      phone: "",
      website: "",
      notes: "",
      active: true,
    },
  });

  const onSubmit = (data: any) => {
    const mutation = isEditing ? updateMutation : createMutation;
    const payload = isEditing ? { id: contractor.id, ...data } : data;

    mutation.mutate(payload, {
      onSuccess: () => {
        onOpenChange(false);
        toast({ title: isEditing ? "Updated" : "Created" });
        form.reset();
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Contractor" : "Add Contractor"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input {...form.register("companyName")} />
              {form.formState.errors.companyName && <span className="text-destructive text-xs">{form.formState.errors.companyName.message}</span>}
            </div>
            <div className="space-y-2">
              <Label>Contact Name</Label>
              <Input {...form.register("contactName")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                <Label>Email</Label>
                <Input {...form.register("email")} />
                </div>
                <div className="space-y-2">
                <Label>Phone</Label>
                <Input {...form.register("phone")} />
                </div>
            </div>
            <div className="space-y-2">
              <Label>Website</Label>
              <Input {...form.register("website")} placeholder="https://" />
            </div>
            <div className="flex items-center space-x-2">
              <Switch 
                checked={form.watch("active")} 
                onCheckedChange={(c) => form.setValue("active", c)} 
              />
              <Label>Active Status</Label>
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
            {isEditing ? "Update" : "Create"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Contractors() {
  const { data: contractors, isLoading } = useContractors();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingContractor, setEditingContractor] = useState<any>(null);

  if (isLoading) {
    return <AdminLayout><Loader2 className="animate-spin" /></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-display font-bold">Contractor Management</h2>
        <Button onClick={() => setIsCreateOpen(true)} className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Add Contractor
        </Button>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contractors?.map((contractor) => (
              <TableRow key={contractor.id}>
                <TableCell>
                  <div className="font-bold">{contractor.companyName}</div>
                  <a href={contractor.website || "#"} target="_blank" className="text-xs text-muted-foreground hover:underline flex items-center gap-1">
                    {contractor.website} <ExternalLink className="w-3 h-3" />
                  </a>
                </TableCell>
                <TableCell>
                    <div className="text-sm">{contractor.contactName}</div>
                    <div className="text-xs text-muted-foreground">{contractor.email}</div>
                </TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${contractor.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {contractor.active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => setEditingContractor(contractor)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ContractorDialog 
        open={isCreateOpen} 
        onOpenChange={setIsCreateOpen} 
      />
      
      {editingContractor && (
        <ContractorDialog 
            open={!!editingContractor}
            contractor={editingContractor}
            onOpenChange={(open) => !open && setEditingContractor(null)}
        />
      )}
    </AdminLayout>
  );
}
