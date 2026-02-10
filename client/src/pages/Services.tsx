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
    title: "Bath & Brush",
    description: "Deep clean shampoo, blow dry, ear cleaning, and nail trim.",
    price: "$45",
    icon: Bath,
    color: "bg-blue-100 text-blue-600"
  },
  {
    id: "grooming",
    title: "Full Grooming",
    description: "Includes bath package plus full haircut, styling, and perfume.",
    price: "$75",
    icon: Scissors,
    color: "bg-purple-100 text-purple-600"
  },
  {
    id: "vet",
    title: "Vet Consultation",
    description: "General check-up, health assessment, and expert advice.",
    price: "$60",
    icon: Stethoscope,
    color: "bg-green-100 text-green-600"
  },
  {
    id: "vaccine",
    title: "Vaccination",
    description: "Essential vaccines to keep your pet healthy and protected.",
    price: "$35",
    icon: Syringe,
    color: "bg-red-100 text-red-600"
  }
];

const formSchema = z.object({
  userName: z.string().min(2, "Name required"),
  contactPhone: z.string().min(10, "Phone required"),
  petName: z.string().min(1, "Pet name required"),
  serviceType: z.string(),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid date"),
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
      userId: null // guest booking for now
    }, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Navbar />

      <div className="bg-primary text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">Pet Care Services</h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto text-lg">
            Professional care for your furry family members. Book an appointment today.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service) => (
            <Card key={service.id} className="border-none shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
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
                      Book Now
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px] rounded-2xl">
                    <DialogHeader>
                      <DialogTitle>Book Appointment</DialogTitle>
                      <DialogDescription>
                        Fill out the form below to schedule a visit.
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                        <FormField
                          control={form.control}
                          name="userName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Your Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe" {...field} className="rounded-xl" />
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
                              <FormLabel>Phone Number</FormLabel>
                              <FormControl>
                                <Input placeholder="(555) 123-4567" {...field} className="rounded-xl" />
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
                              <FormLabel>Pet's Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Buddy" {...field} className="rounded-xl" />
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
                                <FormLabel>Service</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger className="rounded-xl">
                                      <SelectValue placeholder="Select service" />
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
                                <FormLabel>Date & Time</FormLabel>
                                <FormControl>
                                  <Input type="datetime-local" {...field} className="rounded-xl" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <Button type="submit" className="w-full rounded-xl mt-4" disabled={createAppointment.isPending}>
                          {createAppointment.isPending ? "Booking..." : "Confirm Booking"}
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
