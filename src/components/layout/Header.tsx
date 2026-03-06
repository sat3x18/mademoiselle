import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, User, Heart, ShoppingBag, Menu, X, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import MegaMenu from "./MegaMenu";

type MenuType = "men" | "women" | "brands" | "new" | null;

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeMenu, setActiveMenu] = useState<MenuType>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const { itemCount } = useCart();
  const { settings } = useStoreSettings();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
    setActiveMenu(null);
  }, [location]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsSearchOpen(false);
    }
  };

  const navLinks = [
    { name: "New Arrivals", href: "/shop?filter=new", menuType: "new" as MenuType },
    { name: "Women", href: "/women", menuType: "women" as MenuType },
    { name: "Men", href: "/men", menuType: "men" as MenuType },
    { name: "Brands", href: "/brands", menuType: "brands" as MenuType },
    { name: "Sale", href: "/sale", menuType: null },
  ];

  const handleMenuHover = (menuType: MenuType) => {
    setActiveMenu(menuType);
  };

  const handleMenuLeave = () => {
    setActiveMenu(null);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? "bg-background/95 backdrop-blur-md border-b border-border"
            : "bg-transparent"
        }`}
      >
        {/* Top announcement bar */}
        <div className="bg-charcoal-light text-cream-muted text-[10px] sm:text-xs py-1.5 sm:py-2 text-center tracking-widest uppercase font-body px-4">
          <span className="hidden sm:inline">Complimentary shipping on orders over </span>
          <span className="sm:hidden">Free shipping over </span>
          {parseFloat(settings.free_shipping_threshold) || 500} {settings.currency}
        </div>

        <nav className="px-4 sm:px-6 lg:px-8 relative">
          <div className="flex items-center justify-between h-14 sm:h-16 lg:h-20">
            
            {/* Left Section - Mobile: Menu Button | Desktop: Navigation Links */}
            <div className="flex items-center lg:flex-1">
              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden text-foreground p-1.5 -ml-1.5 touch-manipulation"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              {/* Desktop Navigation - Far Left */}
              <div className="hidden lg:flex items-center gap-6 xl:gap-8">
                {navLinks.map((link) => (
                  <div
                    key={link.name}
                    className="relative"
                    onMouseEnter={() => link.menuType && handleMenuHover(link.menuType)}
                  >
                    <Link
                      to={link.href}
                      className="nav-link text-xs xl:text-sm tracking-wider uppercase font-body font-light whitespace-nowrap flex items-center gap-1 py-2"
                    >
                      {link.name}
                      {link.menuType && (
                        <ChevronDown 
                          className={`w-3 h-3 transition-transform duration-200 ${
                            activeMenu === link.menuType ? "rotate-180" : ""
                          }`} 
                        />
                      )}
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Center - Logo (Always Centered) */}
            <Link
              to="/"
              className="flex-shrink-0 lg:absolute lg:left-1/2 lg:-translate-x-1/2"
              onMouseEnter={handleMenuLeave}
            >
              <h1 className="font-display text-lg sm:text-xl md:text-2xl lg:text-3xl tracking-[0.1em] sm:tracking-[0.15em] text-foreground whitespace-nowrap">
                {settings.store_name}
              </h1>
            </Link>

            {/* Right Section - Icons (Far Right) */}
            <div 
              className="flex items-center justify-end gap-3 sm:gap-4 lg:gap-5 xl:gap-6 lg:flex-1"
              onMouseEnter={handleMenuLeave}
            >
              {/* Search - Hidden on mobile, shown on tablet+ */}
              <button 
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="hidden sm:flex text-foreground/80 hover:text-foreground transition-colors p-1.5 touch-manipulation"
                aria-label="Search"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              
              {/* User Account - Hidden on mobile */}
              <Link
                to={user ? "/account" : "/auth"}
                className="hidden sm:flex text-foreground/80 hover:text-foreground transition-colors p-1.5"
                title={user ? profile?.display_name || "Account" : "Sign In"}
                aria-label={user ? "Account" : "Sign In"}
              >
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
              </Link>
              
              {/* Wishlist - Hidden on mobile */}
              <Link
                to={user ? "/account/wishlist" : "/auth"}
                className="hidden md:flex text-foreground/80 hover:text-foreground transition-colors p-1.5"
                aria-label="Wishlist"
              >
                <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
              </Link>
              
              {/* Cart - Always visible */}
              <CartDrawer
                trigger={
                  <button 
                    className="relative text-foreground/80 hover:text-foreground transition-colors p-1.5 touch-manipulation"
                    aria-label="Shopping cart"
                  >
                    <ShoppingBag className="w-5 h-5 sm:w-5 sm:h-5" />
                    {itemCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 min-w-[16px] h-4 sm:min-w-[18px] sm:h-[18px] px-1 bg-gold text-primary-foreground text-[9px] sm:text-[10px] flex items-center justify-center font-body font-medium rounded-full">
                        {itemCount > 99 ? "99+" : itemCount}
                      </span>
                    )}
                  </button>
                }
              />
            </div>
          </div>

          {/* Mega Menus */}
          {activeMenu && (
            <MegaMenu 
              type={activeMenu} 
              isOpen={!!activeMenu} 
              onClose={handleMenuLeave}
            />
          )}
        </nav>

        {/* Search Bar */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-t border-border bg-background overflow-hidden"
            >
              <form onSubmit={handleSearch} className="px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
                <div className="relative max-w-2xl mx-auto">
                  <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-2.5 sm:py-3 bg-secondary border border-border text-foreground text-sm sm:text-base font-body focus:outline-none focus:border-primary"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(false)}
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 touch-manipulation"
                    aria-label="Close search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60] lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            
            {/* Slide-in Menu */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
              className="fixed top-0 left-0 bottom-0 w-[85vw] max-w-[320px] bg-background border-r border-border z-[60] lg:hidden flex flex-col"
            >
              {/* Menu Header */}
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-border flex-shrink-0">
                <span className="font-display text-lg sm:text-xl tracking-wider">Menu</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 -mr-2 touch-manipulation"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
              
              {/* Search in Mobile Menu */}
              <div className="p-4 sm:p-6 border-b border-border flex-shrink-0">
                <form onSubmit={handleSearch} className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-10 pr-4 py-2.5 bg-secondary border border-border text-foreground text-sm font-body focus:outline-none focus:border-primary"
                  />
                </form>
              </div>

              {/* Navigation Links */}
              <nav className="flex-1 overflow-y-auto p-4 sm:p-6">
                <ul className="space-y-1">
                  {navLinks.map((link, index) => (
                    <motion.li
                      key={link.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        to={link.href}
                        className="block py-3 sm:py-4 text-base sm:text-lg font-display tracking-wider text-foreground/80 hover:text-foreground active:text-primary transition-colors border-b border-border/50"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {link.name}
                      </Link>
                    </motion.li>
                  ))}
                </ul>

                {/* Additional Links */}
                <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-border">
                  <ul className="space-y-1">
                    <li>
                      <Link 
                        to={user ? "/account" : "/auth"} 
                        className="flex items-center gap-3 py-3 text-foreground/70 hover:text-foreground transition-colors"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <User className="w-5 h-5" />
                        <span className="font-body text-sm tracking-wide">
                          {user ? "My Account" : "Sign In"}
                        </span>
                      </Link>
                    </li>
                    <li>
                      <Link 
                        to={user ? "/account/wishlist" : "/auth"} 
                        className="flex items-center gap-3 py-3 text-foreground/70 hover:text-foreground transition-colors"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <Heart className="w-5 h-5" />
                        <span className="font-body text-sm tracking-wide">Wishlist</span>
                      </Link>
                    </li>
                    {user && (
                      <li>
                        <button 
                          onClick={() => {
                            signOut();
                            setIsMobileMenuOpen(false);
                          }}
                          className="flex items-center gap-3 py-3 text-foreground/70 hover:text-foreground transition-colors w-full"
                        >
                          <LogOut className="w-5 h-5" />
                          <span className="font-body text-sm tracking-wide">Sign Out</span>
                        </button>
                      </li>
                    )}
                  </ul>
                </div>
              </nav>

              {/* Footer info */}
              <div className="p-4 sm:p-6 border-t border-border text-center flex-shrink-0">
                <p className="text-xs text-muted-foreground">
                  Free shipping over {parseFloat(settings.free_shipping_threshold) || 500} {settings.currency}
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
