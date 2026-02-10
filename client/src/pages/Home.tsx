import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Star, Truck, ShieldCheck, Heart, PawPrint } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 lg:pt-24 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-100 via-white to-white dark:from-purple-900/20 dark:via-background dark:to-background opacity-70" />
        
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex-1 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
                <Star className="h-3 w-3 fill-current" />
                #1 Pet Shop da Região
              </div>
              <h1 className="text-5xl lg:text-7xl font-display font-bold leading-tight mb-6 text-foreground">
                Dê ao seu pet <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">a melhor vida</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Rações premium, brinquedos e acessórios para seus amigos peludos.
                Além disso, agende serviços de banho e tosa com nossa equipe especializada.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link href="/products">
                  <Button size="lg" className="rounded-2xl px-8 h-12 text-base shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:-translate-y-1">
                    Comprar Agora
                  </Button>
                </Link>
                <Link href="/services">
                  <Button variant="outline" size="lg" className="rounded-2xl px-8 h-12 text-base border-2 hover:bg-secondary/50">
                    Agendar Serviços
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex-1 relative"
            >
              <div className="relative z-10 rounded-[2.5rem] overflow-hidden shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
                <img 
                  src="https://images.unsplash.com/photo-1535930749574-1399327ce78f?q=80&w=1000&auto=format&fit=crop" 
                  alt="Cachorro Feliz" 
                  className="w-full h-auto object-cover"
                />
              </div>
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-yellow-300 rounded-full blur-2xl opacity-50 z-0" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-300 rounded-full blur-3xl opacity-50 z-0" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Truck, title: "Entrega Rápida", desc: "Frete grátis em pedidos acima de R$150" },
              { icon: ShieldCheck, title: "Qualidade Premium", desc: "Apenas as melhores marcas para seu pet" },
              { icon: Heart, title: "Amor & Cuidado", desc: "Serviços realizados por quem ama animais" }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-3xl bg-muted/50 hover:bg-primary/5 transition-colors text-center group"
              >
                <div className="w-16 h-16 rounded-2xl bg-background shadow-sm flex items-center justify-center mx-auto mb-6 text-primary group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-white overflow-hidden relative">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-6">Pronto para mimar seu melhor amigo?</h2>
          <p className="text-primary-foreground/80 text-lg mb-10 max-w-2xl mx-auto">
            Explore nossa coleção de brinquedos premium, petiscos deliciosos e camas confortáveis.
          </p>
          <Link href="/products">
            <Button size="lg" variant="secondary" className="rounded-full px-10 h-14 text-lg font-bold shadow-xl">
              Começar a Comprar <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted text-foreground py-12 mt-auto">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-primary p-1.5 rounded-full">
                  <PawPrint className="h-4 w-4 text-white" />
                </div>
                <span className="font-display font-bold text-xl">Orelha</span>
              </div>
              <p className="text-sm max-w-xs leading-relaxed opacity-70">
                Sua loja completa para tudo que seu pet precisa. Acreditamos em qualidade, cuidado e felicidade para cada animal.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Links Rápidos</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/products" className="hover:text-primary transition-colors">Produtos</Link></li>
                <li><Link href="/services" className="hover:text-primary transition-colors">Serviços</Link></li>
                <li><Link href="/contact" className="hover:text-primary transition-colors">Contato</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Contato</h4>
              <ul className="space-y-2 text-sm opacity-70">
                <li>Rua dos Pets, 123, Cidade Pet</li>
                <li>ola@orelha.com.br</li>
                <li>(11) 98765-4321</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-muted-foreground/20 mt-12 pt-8 text-center text-xs opacity-50">
            © 2024 Orelha Petshop. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}
