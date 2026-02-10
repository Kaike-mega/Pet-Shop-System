import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/hooks/use-auth";
import { useProducts, useCreateProduct, useDeleteProduct } from "@/hooks/use-products";
import { useOrders } from "@/hooks/use-orders";
import { useAppointments } from "@/hooks/use-appointments";
import { Link } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trash2, Plus, Package } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductSchema } from "@shared/schema";

export default function Admin() {
  const { user, isLoading } = useAuth();
  const { data: products } = useProducts();
  const { data: orders } = useOrders();
  const { data: appointments } = useAppointments();
  
  const createProduct = useCreateProduct();
  const deleteProduct = useDeleteProduct();
  const [open, setOpen] = useState(false);

  // Form for adding product
  const form = useForm({
    resolver: zodResolver(insertProductSchema),
    defaultValues: { name: "", description: "", price: "0", category: "Food", image: "", stock: 0 }
  });

  const onProductSubmit = (data: any) => {
    createProduct.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  };

  if (isLoading) return <div>Loading...</div>;
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h1 className="text-2xl font-bold text-destructive mb-4">Access Denied</h1>
        <Link href="/"><Button>Go Home</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-display font-bold mb-8">Admin Dashboard</h1>
        
        <Tabs defaultValue="products">
          <TabsList className="mb-8 p-1 rounded-xl bg-white shadow-sm">
            <TabsTrigger value="products" className="rounded-lg px-6">Products</TabsTrigger>
            <TabsTrigger value="orders" className="rounded-lg px-6">Orders</TabsTrigger>
            <TabsTrigger value="appointments" className="rounded-lg px-6">Appointments</TabsTrigger>
          </TabsList>

          <TabsContent value="products">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Product Management</h2>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button className="rounded-xl"><Plus className="mr-2 h-4 w-4" /> Add Product</Button>
                </DialogTrigger>
                <DialogContent className="rounded-2xl">
                  <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
                  <form onSubmit={form.handleSubmit(onProductSubmit)} className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label>Name</Label>
                      <Input {...form.register("name")} className="rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Input {...form.register("description")} className="rounded-xl" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Price</Label>
                        <Input type="number" step="0.01" {...form.register("price")} className="rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label>Stock</Label>
                        <Input type="number" {...form.register("stock", { valueAsNumber: true })} className="rounded-xl" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <select {...form.register("category")} className="w-full h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm">
                        <option value="Food">Food</option>
                        <option value="Toys">Toys</option>
                        <option value="Hygiene">Hygiene</option>
                        <option value="Accessories">Accessories</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Image URL</Label>
                      <Input {...form.register("image")} className="rounded-xl" />
                    </div>
                    <Button type="submit" className="w-full rounded-xl" disabled={createProduct.isPending}>
                      {createProduct.isPending ? "Saving..." : "Create Product"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card className="rounded-2xl border-none shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Image</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products?.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden">
                          {product.image ? (
                            <img src={product.image} className="w-full h-full object-cover" />
                          ) : <Package className="w-6 h-6 m-2 opacity-20" />}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>${Number(product.price).toFixed(2)}</TableCell>
                      <TableCell>{product.stock}</TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-red-500 hover:bg-red-50"
                          onClick={() => deleteProduct.mutate(product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <Card className="rounded-2xl border-none shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>User ID</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders?.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>#{order.id}</TableCell>
                      <TableCell>{order.userId}</TableCell>
                      <TableCell>${Number(order.total).toFixed(2)}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {order.status}
                        </span>
                      </TableCell>
                      <TableCell>{new Date(order.createdAt!).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="appointments">
            <Card className="rounded-2xl border-none shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Pet</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointments?.map((apt) => (
                    <TableRow key={apt.id}>
                      <TableCell>{apt.userName}</TableCell>
                      <TableCell>{apt.petName}</TableCell>
                      <TableCell className="capitalize">{apt.serviceType}</TableCell>
                      <TableCell>{new Date(apt.date).toLocaleString()}</TableCell>
                      <TableCell>{apt.contactPhone}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {apt.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
