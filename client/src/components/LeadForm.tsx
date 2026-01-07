import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLeadSchema } from "@shared/schema";
import { z } from "zod";
import { useCreateLead } from "@/hooks/use-public";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Loader2, HardHat } from "lucide-react";

type LeadFormProps = {
  landingPageId: number;
  serviceName?: string;
};

// Frontend validation schema - needs to handle coercion if necessary, but here we just map fields
const formSchema = insertLeadSchema.omit({ landingPageId: true }).extend({
    // Override defaults or add specific validation
    urgency: z.enum(["low", "medium", "emergency"], {
        required_error: "Please select an urgency level.",
    }),
});

type FormValues = z.infer<typeof formSchema>;

export function LeadForm({ landingPageId, serviceName }: LeadFormProps) {
  const { toast } = useToast();
  const mutation = useCreateLead();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      message: "",
      urgency: "medium",
    },
  });

  function onSubmit(data: FormValues) {
    mutation.mutate(
      { ...data, landingPageId },
      {
        onSuccess: () => {
          toast({
            title: "Request Received",
            description: "A contractor will contact you shortly.",
          });
          form.reset();
        },
        onError: (error) => {
          toast({
            title: "Error",
            description: error.message,
            variant: "destructive",
          });
        },
      }
    );
  }

  return (
    <Card className="border-l-4 border-l-primary shadow-2xl bg-card relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <HardHat size={120} />
      </div>
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-display uppercase tracking-wide text-primary">
          Get a Quote
        </CardTitle>
        <CardDescription className="text-base">
          Professional {serviceName || "Rope Access"} services. Fast response guaranteed.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-bold uppercase text-xs text-muted-foreground">Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your Name or Company" className="bg-background" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold uppercase text-xs text-muted-foreground">Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="(555) 123-4567" className="bg-background" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold uppercase text-xs text-muted-foreground">Email</FormLabel>
                    <FormControl>
                      <Input placeholder="email@company.com" className="bg-background" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="urgency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-bold uppercase text-xs text-muted-foreground">Urgency Level</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Select urgency" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Standard (3-5 days)</SelectItem>
                      <SelectItem value="medium">Priority (24-48 hours)</SelectItem>
                      <SelectItem value="emergency" className="text-destructive font-bold">Emergency (Immediate)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-bold uppercase text-xs text-muted-foreground">Project Details</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe the access requirements and scope of work..." 
                      className="bg-background min-h-[100px]" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full btn-industrial bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Request Quote"
              )}
            </Button>
            
            <p className="text-xs text-center text-muted-foreground pt-2">
              By submitting, you agree to receive quote-related communications.
            </p>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
