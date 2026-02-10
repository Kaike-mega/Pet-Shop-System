import { Product } from "@shared/schema";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Plus, ShoppingBag } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();

  return (
    <Card className="group overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 rounded-2xl bg-white flex flex-col h-full">
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        {/* Stock Status Badge */}
        {product.stock !== null && product.stock <= 0 && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-md z-10">
            Out of Stock
          </div>
        )}
        
        {/* Dynamic Image or Placeholder */}
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
            <ShoppingBag className="h-12 w-12 opacity-20" />
          </div>
        )}

        {/* Quick Add Button Overlay */}
        <div className="absolute bottom-4 right-4 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <Button
            size="icon"
            onClick={() => addToCart(product)}
            className="rounded-full shadow-lg bg-white text-primary hover:bg-primary hover:text-white"
            disabled={product.stock !== null && product.stock <= 0}
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <CardContent className="p-4 flex-grow">
        <div className="text-xs font-medium text-primary/80 mb-1 uppercase tracking-wider">
          {product.category}
        </div>
        <h3 className="font-display font-bold text-lg leading-tight mb-2 text-gray-900 group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {product.description}
        </p>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <span className="text-lg font-bold text-gray-900">
          ${Number(product.price).toFixed(2)}
        </span>
        <Button 
          variant="outline" 
          size="sm"
          className="rounded-xl border-primary/20 hover:border-primary hover:bg-primary/5 text-primary"
          onClick={() => addToCart(product)}
          disabled={product.stock !== null && product.stock <= 0}
        >
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}
