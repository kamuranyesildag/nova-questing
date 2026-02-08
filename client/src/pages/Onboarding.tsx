import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateProfile } from "@/hooks/use-profile";
import { CyberButton } from "@/components/ui/CyberButton";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { UserCircle2 } from "lucide-react";
import { motion } from "framer-motion";

const formSchema = z.object({
  username: z.string().min(3, "Kullanıcı adı en az 3 karakter olmalı").max(20, "Çok uzun"),
  bio: z.string().max(160, "Biyografi 160 karakteri geçemez").optional(),
});

export default function Onboarding() {
  const { mutate: createProfile, isPending } = useCreateProfile();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      bio: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createProfile(values, {
      onSuccess: () => {
        toast({
          title: "Profil Oluşturuldu!",
          description: "Nova Quest dünyasına hoş geldin.",
          variant: "default",
        });
        // Redirect handled by parent component detecting profile existence
      },
      onError: (error) => {
        toast({
          title: "Hata",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md cyber-card p-8 rounded-2xl bg-card/80"
      >
        <div className="text-center mb-8">
          <UserCircle2 className="w-16 h-16 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold font-orbitron text-white">Kimliğini Oluştur</h2>
          <p className="text-muted-foreground mt-2">Gamer tag'ini seç ve efsaneni yazmaya başla.</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-primary font-exo">Kullanıcı Adı (Gamer Tag)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Örn: CodeMaster2077" 
                      className="bg-black/50 border-white/10 focus:border-primary h-12 text-lg"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-primary font-exo">Kısa Biyografi (İsteğe bağlı)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Kendinden bahset..." 
                      className="bg-black/50 border-white/10 focus:border-primary resize-none"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <CyberButton 
              type="submit" 
              className="w-full mt-4" 
              isLoading={isPending}
            >
              Kaydı Tamamla
            </CyberButton>
          </form>
        </Form>
      </motion.div>
    </div>
  );
}
