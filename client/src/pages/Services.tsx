import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateAppointment } from "@/hooks/use-appointments";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Scissors, Bath, Stethoscope, Syringe, Calendar } from "lucide-react";
import { useState } from "react";

const services = [
  {
    id: "bath",
    title: "Banho & Tosa",
    description: "Shampoo profundo, secagem, limpeza de ouvidos e corte de unhas.",
    price: "R$ 60",
    icon: Bath,
    color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
  },
  {
    id: "grooming",
    title: "Tosa Completa",
    description: "Inclui pacote de banho mais corte de cabelo completo e estilo.",
    price: "R$ 90",
    icon: Scissors,
    color: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
  },
  {
    id: "vet",
    title: "Consulta Veterinária",
    description: "Check-up geral, avaliação de saúde e conselhos de especialistas.",
    price: "R$ 120",
    icon: Stethoscope,
    color: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
  },
  {
    id: "vaccine",
    title: "Vacinação",
    description: "Vacinas essenciais para manter seu pet saudável e protegido.",
    price: "R$ 50",
    icon: Syringe,
    color: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
  }
];

const formSchema = z.object({
  userName: z.string().min(2, "Nome obrigatório"),
  contactPhone: z.string().min(10, "Telefone obrigatório"),
  petName: z.string().min(1, "Nome do pet obrigatório"),
  serviceType: z.string(),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), "Data inválida"),
});

export default function Services() {
  const [selectedService, setSelectedService] = useState<string>("bath");
  const [open, setOpen] = useState(false);
  const createAppointment = useCreateAppointment();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userName: "",
      contactPhone: "",
      petName: "",
      serviceType: "bath",
      date: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createAppointment.mutate({
      ...values,
      date: new Date(values.date),
      userId: null
    }, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <Navbar />

      <div className="bg-primary text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">Serviços para Pets</h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto text-lg">
            Cuidado profissional para seus familiares de quatro patas. Agende hoje mesmo.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service) => (
            <Card key={service.id} className="border shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-background">
              <CardHeader>
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${service.color}`}>
                  <service.icon className="h-7 w-7" />
                </div>
                <CardTitle className="font-display text-xl">{service.title}</CardTitle>
                <CardDescription>{service.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">{service.price}</p>
              </CardContent>
              <CardFooter>
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full rounded-xl" 
                      onClick={() => {
                        setSelectedService(service.id);
                        form.setValue("serviceType", service.id);
                      }}
                    >
                      Agendar Agora
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px] rounded-2xl bg-background border">
                    <DialogHeader>
                      <DialogTitle>Agendar Serviço</DialogTitle>
                      <DialogDescription>
                        Preencha o formulário abaixo para agendar uma visita.
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                        <FormField
                          control={form.control}
                          name="userName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Seu Nome</FormLabel>
                              <FormControl>
                                <Input placeholder="João Silva" {...field} className="rounded-xl" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="contactPhone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Telefone</FormLabel>
                              <FormControl>
                                <Input placeholder="(11) 98765-4321" {...field} className="rounded-xl" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="petName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nome do Pet</FormLabel>
                              <FormControl>
                                <Input placeholder="Rex" {...field} className="rounded-xl" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="serviceType"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Serviço</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger className="rounded-xl">
                                      <SelectValue placeholder="Selecione" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {services.map(s => (
                                      <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="date"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Data & Hora</FormLabel>
                                <FormControl>
                                  <Input type="datetime-local" {...field} className="rounded-xl" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <Button type="submit" className="w-full rounded-xl mt-4" disabled={createAppointment.isPending}>
                          {createAppointment.isPending ? "Agendando..." : "Confirmar Agendamento"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
