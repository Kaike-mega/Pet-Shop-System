import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/hooks/use-auth";
import { useProducts, useCreateProduct, useDeleteProduct, useUpdateProduct } from "@/hooks/use-products";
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
import { Trash2, Plus, Package, Edit2 } from "lucide-react";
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
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  
  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  const form = useForm({
    resolver: zodResolver(insertProductSchema),
    defaultValues: { name: "", description: "", price: "0", category: "food", image: "", stock: 0 }
  });

  const onProductSubmit = (data: any) => {
    if (editingProduct) {
      updateProduct.mutate({ id: editingProduct.id, ...data }, {
        onSuccess: () => {
          setOpen(false);
          setEditingProduct(null);
          form.reset();
        }
      });
    } else {
      createProduct.mutate(data, {
        onSuccess: () => {
          setOpen(false);
          form.reset();
        }
      });
    }
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    form.reset({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      image: product.image,
      stock: product.stock
    });
    setOpen(true);
  };

  if (isLoading) return <div>Carregando...</div>;
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-muted/30">
        <h1 className="text-2xl font-bold text-destructive mb-4">Acesso Negado</h1>
        <Link href="/"><Button>Voltar para Home</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-display font-bold mb-8">Painel Administrativo</h1>
        
        <Tabs defaultValue="products">
          <TabsList className="mb-8 p-1 rounded-xl bg-background shadow-sm border">
            <TabsTrigger value="products" className="rounded-lg px-6">Produtos</TabsTrigger>
            <TabsTrigger value="orders" className="rounded-lg px-6">Pedidos</TabsTrigger>
            <TabsTrigger value="appointments" className="rounded-lg px-6">Agendamentos</TabsTrigger>
          </TabsList>

          <TabsContent value="products">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Gerenciar Produtos</h2>
              <Dialog open={open} onOpenChange={(v) => {
                setOpen(v);
                if(!v) {
                  setEditingProduct(null);
                  form.reset({ name: "", description: "", price: "0", category: "food", image: "", stock: 0 });
                }
              }}>
                <DialogTrigger asChild>
                  <Button className="rounded-xl"><Plus className="mr-2 h-4 w-4" /> Novo Produto</Button>
                </DialogTrigger>
                <DialogContent className="rounded-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader><DialogTitle>{editingProduct ? "Editar Produto" : "Adicionar Novo Produto"}</DialogTitle></DialogHeader>
                  <form onSubmit={form.handleSubmit(onProductSubmit)} className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label>Nome</Label>
                      <Input {...form.register("name")} className="rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <Label>Descrição</Label>
                      <Input {...form.register("description")} className="rounded-xl" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Preço</Label>
                        <Input type="number" step="0.01" {...form.register("price")} className="rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label>Estoque</Label>
                        <Input type="number" {...form.register("stock", { valueAsNumber: true })} className="rounded-xl" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Categoria</Label>
                      <select {...form.register("category")} className="w-full h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm">
                        <option value="food">Ração</option>
                        <option value="toys">Brinquedos</option>
                        <option value="hygiene">Higiene</option>
                        <option value="accessories">Acessórios</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>URL da Imagem</Label>
                      <Input {...form.register("image")} className="rounded-xl" placeholder="https://exemplo.com/imagem.jpg" />
                      {form.watch("image") && (
                        <div className="mt-2 relative w-full aspect-video rounded-xl overflow-hidden border">
                          <img src={form.watch("image")} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                    <Button type="submit" className="w-full rounded-xl" disabled={createProduct.isPending || updateProduct.isPending}>
                      {(createProduct.isPending || updateProduct.isPending) ? "Salvando..." : (editingProduct ? "Salvar Alterações" : "Criar Produto")}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card className="rounded-2xl border shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Imagem</TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Preço</TableHead>
                      <TableHead>Estoque</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products?.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden border">
                            {product.image ? (
                              <img src={product.image} className="w-full h-full object-cover" />
                            ) : <Package className="w-6 h-6 m-3 opacity-20" />}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell className="capitalize">{product.category}</TableCell>
                        <TableCell>R$ {Number(product.price).toFixed(2)}</TableCell>
                        <TableCell>{product.stock}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-primary hover:bg-primary/5"
                              onClick={() => handleEdit(product)}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-destructive hover:bg-destructive/5"
                              onClick={() => deleteProduct.mutate(product.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <Card className="rounded-2xl border shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID Pedido</TableHead>
                    <TableHead>ID Usuário</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Data</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders?.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>#{order.id}</TableCell>
                      <TableCell>{order.userId}</TableCell>
                      <TableCell>R$ {Number(order.total).toFixed(2)}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          {order.status === "completed" ? "Concluído" : order.status}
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
            <Card className="rounded-2xl border shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Pet</TableHead>
                    <TableHead>Serviço</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Telefone</TableHead>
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
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                          {apt.status === "pending" ? "Pendente" : apt.status}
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
