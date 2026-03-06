import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { SlidersHorizontal, Grid3X3, LayoutGrid, ChevronDown, X, Loader2 } from "lucide-react";
import Layout from "@/components/layout/Layout";
import ProductCard from "@/components/products/ProductCard";
import { useProducts, useBrands, useCategories } from "@/hooks/useProducts";

type SortOption = "newest" | "price-asc" | "price-desc" | "name";

type ShopProps = {
  /** When set, the page is restricted to this category (e.g. /men, /women). */
  lockedCategorySlug?: string;
  /** Optional title override for the locked category pages. */
  lockedCategoryLabel?: string;
  /** When set, filters products by gender (men/women). */
  lockedGender?: 'men' | 'women';
};

const Shop = ({ lockedCategorySlug, lockedCategoryLabel, lockedGender }: ShopProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [gridView, setGridView] = useState<2 | 3 | 4>(4);
  const [showFilters, setShowFilters] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const lockedCategory = (lockedCategorySlug ?? "").trim();

  // Get filter params from URL
  const searchQuery = searchParams.get("search") || "";
  const categoryFilter = searchParams.get("category") || "";
  const brandFilter = searchParams.get("brand") || "";
  const filterType = searchParams.get("filter") || "";
  const sortParam = (searchParams.get("sort") as SortOption) || "newest";

  // State for local filters before applying
  const [selectedBrands, setSelectedBrands] = useState<string[]>(brandFilter ? [brandFilter] : []);
  const initialCategory = lockedCategory || categoryFilter;
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : [],
  );
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [sortBy, setSortBy] = useState<SortOption>(sortParam);

  const effectiveCategorySlug = lockedCategory || selectedCategories[0];

  const { products, loading } = useProducts({
    search: searchQuery,
    brandSlug: selectedBrands[0],
    categorySlug: effectiveCategorySlug,
    newArrivals: filterType === "new",
    onSale: filterType === "sale",
    sortBy,
    gender: lockedGender,
  });

  const { brands } = useBrands();
  const { categories } = useCategories();

  // Filter products by size and price
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Price filter
      const price = product.sale_price || product.base_price;
      if (price < priceRange[0] || price > priceRange[1]) return false;

      // Size filter
      if (selectedSizes.length > 0) {
        const productSizes = product.variants.map((v) => v.size);
        if (!selectedSizes.some((s) => productSizes.includes(s))) return false;
      }

      return true;
    });
  }, [products, priceRange, selectedSizes]);

  const toggleBrand = (slug: string) => {
    setSelectedBrands((prev) => (prev.includes(slug) ? prev.filter((b) => b !== slug) : [...prev, slug]));
  };

  const toggleCategory = (slug: string) => {
    if (lockedCategory) return;
    setSelectedCategories((prev) => (prev.includes(slug) ? prev.filter((c) => c !== slug) : [...prev, slug]));
  };

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) => (prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]));
  };

  const clearFilters = () => {
    setSelectedBrands([]);
    setSelectedCategories(lockedCategory ? [lockedCategory] : []);
    setSelectedSizes([]);
    setPriceRange([0, 10000]);
    setSearchParams({});
  };

  const handleSort = (option: SortOption) => {
    setSortBy(option);
    setShowSortDropdown(false);
  };

  const sortOptions = [
    { value: "newest", label: "Newest" },
    { value: "price-asc", label: "Price: Low to High" },
    { value: "price-desc", label: "Price: High to Low" },
    { value: "name", label: "Name A-Z" },
  ];

  const sizes = ["XS", "S", "M", "L", "XL", "XXL"];

  const hasActiveFilters =
    selectedBrands.length > 0 ||
    (!lockedCategory && selectedCategories.length > 0) ||
    selectedSizes.length > 0 ||
    !!searchQuery;

  // Get page title based on filters
  const getPageTitle = () => {
    if (lockedCategory) return lockedCategoryLabel || "Shop";
    if (searchQuery) return `Search: "${searchQuery}"`;
    if (filterType === "new") return "New Arrivals";
    if (filterType === "sale") return "Sale";
    if (categoryFilter) {
      const cat = categories.find((c) => c.slug === categoryFilter);
      return cat?.name || "Shop";
    }
    if (brandFilter) {
      const brand = brands.find((b) => b.slug === brandFilter);
      return brand?.name || "Shop";
    }
    return "All Products";
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="pt-36 pb-12 bg-background">
        <div className="luxury-container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="font-display text-display-lg text-foreground mb-4">
              {getPageTitle()}
            </h1>
            <p className="text-muted-foreground font-body">
              {loading ? 'Loading...' : `${filteredProducts.length} pieces from our curated collection`}
            </p>
          </motion.div>
        </div>
      </section>

      <div className="line-elegant" />

      {/* Toolbar */}
      <section className="py-4 bg-background sticky top-[116px] z-30 border-b border-border">
        <div className="luxury-container">
          <div className="flex items-center justify-between">
            {/* Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 text-sm tracking-wider uppercase font-body transition-colors ${
                showFilters ? 'text-primary' : 'text-foreground/80 hover:text-foreground'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-gold" />
              )}
            </button>

            {/* Active Filters */}
            {hasActiveFilters && (
              <div className="hidden md:flex items-center gap-2">
                {searchQuery && (
                  <span className="px-3 py-1 bg-secondary text-xs text-foreground font-body flex items-center gap-2">
                    Search: {searchQuery}
                    <button onClick={() => setSearchParams({})}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {selectedBrands.map(b => (
                  <span key={b} className="px-3 py-1 bg-secondary text-xs text-foreground font-body flex items-center gap-2">
                    {brands.find(brand => brand.slug === b)?.name}
                    <button onClick={() => toggleBrand(b)}><X className="w-3 h-3" /></button>
                  </span>
                ))}
                {hasActiveFilters && (
                  <button 
                    onClick={clearFilters}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors ml-2"
                  >
                    Clear All
                  </button>
                )}
              </div>
            )}

            {/* Sort */}
            <div className="relative">
              <button 
                onClick={() => setShowSortDropdown(!showSortDropdown)}
                className="flex items-center gap-2 text-sm tracking-wider uppercase font-body text-foreground/80 hover:text-foreground transition-colors"
              >
                <span>Sort by: {sortOptions.find(s => s.value === sortBy)?.label}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showSortDropdown ? 'rotate-180' : ''}`} />
              </button>

              {showSortDropdown && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setShowSortDropdown(false)} 
                  />
                  <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border z-20">
                    {sortOptions.map(option => (
                      <button
                        key={option.value}
                        onClick={() => handleSort(option.value as SortOption)}
                        className={`w-full text-left px-4 py-3 text-sm font-body transition-colors ${
                          sortBy === option.value 
                            ? 'bg-secondary text-foreground' 
                            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Grid Toggle */}
            <div className="hidden md:flex items-center gap-4">
              <button
                onClick={() => setGridView(2)}
                className={`p-1 ${gridView === 2 ? "text-foreground" : "text-muted-foreground"}`}
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setGridView(3)}
                className={`p-1 ${gridView === 3 ? "text-foreground" : "text-muted-foreground"}`}
              >
                <Grid3X3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setGridView(4)}
                className={`p-1 ${gridView === 4 ? "text-foreground" : "text-muted-foreground"}`}
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="3" width="4" height="4" />
                  <rect x="10" y="3" width="4" height="4" />
                  <rect x="17" y="3" width="4" height="4" />
                  <rect x="3" y="10" width="4" height="4" />
                  <rect x="10" y="10" width="4" height="4" />
                  <rect x="17" y="10" width="4" height="4" />
                  <rect x="3" y="17" width="4" height="4" />
                  <rect x="10" y="17" width="4" height="4" />
                  <rect x="17" y="17" width="4" height="4" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-background">
        <div className="luxury-container">
          <div className="flex gap-12">
            {/* Filters Sidebar */}
            {showFilters && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="w-64 flex-shrink-0 hidden lg:block"
              >
                <div className="sticky top-[180px] space-y-8">
                  {/* Brands */}
                  <div>
                    <h4 className="font-display text-sm tracking-wider uppercase text-foreground mb-4">
                      Brands
                    </h4>
                    <ul className="space-y-2">
                      {brands.map((brand) => (
                        <li key={brand.id}>
                          <label className="flex items-center gap-3 cursor-pointer group">
                            <input
                              type="checkbox"
                              checked={selectedBrands.includes(brand.slug)}
                              onChange={() => toggleBrand(brand.slug)}
                              className="w-4 h-4 border border-border bg-transparent checked:bg-primary checked:border-primary accent-primary"
                            />
                            <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors font-body">
                              {brand.name}
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Categories */}
                  {!lockedCategory && (
                    <div>
                      <h4 className="font-display text-sm tracking-wider uppercase text-foreground mb-4">
                        Category
                      </h4>
                      <ul className="space-y-2">
                        {categories.map((cat) => (
                          <li key={cat.id}>
                            <label className="flex items-center gap-3 cursor-pointer group">
                              <input
                                type="checkbox"
                                checked={selectedCategories.includes(cat.slug)}
                                onChange={() => toggleCategory(cat.slug)}
                                className="w-4 h-4 border border-border bg-transparent checked:bg-primary checked:border-primary accent-primary"
                              />
                              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors font-body">
                                {cat.name}
                              </span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Sizes */}
                  <div>
                    <h4 className="font-display text-sm tracking-wider uppercase text-foreground mb-4">
                      Size
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => toggleSize(size)}
                          className={`w-10 h-10 border text-xs font-body transition-colors ${
                            selectedSizes.includes(size)
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Clear Filters */}
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="w-full py-3 border border-border text-sm text-muted-foreground hover:text-foreground hover:border-foreground transition-colors font-body"
                    >
                      Clear All Filters
                    </button>
                  )}
                </div>
              </motion.aside>
            )}

            {/* Products Grid */}
            <div className="flex-1">
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-muted-foreground font-body text-lg mb-4">No products found</p>
                  <button 
                    onClick={clearFilters}
                    className="text-primary hover:text-foreground transition-colors text-sm tracking-wider uppercase"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div
                  className={`grid gap-3 sm:gap-4 md:gap-6 lg:gap-8 ${
                    gridView === 2
                      ? "grid-cols-2"
                      : gridView === 3
                      ? "grid-cols-2 lg:grid-cols-3"
                      : "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  }`}
                >
                  {filteredProducts.map((product, index) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                    >
                      <ProductCard 
                        product={{
                          id: product.id,
                          slug: product.slug,
                          name: product.name,
                          brand: product.brand?.name || '',
                          price: product.sale_price || product.base_price,
                          originalPrice: product.sale_price ? product.base_price : undefined,
                          image: product.images[0]?.image_url || '/placeholder.svg',
                          isNew: product.is_new_arrival,
                          isSale: !!product.sale_price,
                        }} 
                      />
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Shop;
