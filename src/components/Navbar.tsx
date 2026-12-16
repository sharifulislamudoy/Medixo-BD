"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useSession, signOut } from "@/lib/session-client";
import { useRouter, usePathname } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { useFavourites } from "@/contexts/FavouritesContext";
import SearchModal from "@/components/SearchModal";
import WhatsAppButton from "@/components/WhatsAppButton";
import NotificationBell from "@/components/NotificationBell";

import {
  Home,
  Package,
  ShoppingBag,
  Heart,
  History,
  Wallet,
  ClipboardList,
  LogOut,
  User,
  Search,
  Menu,
  X,
  Download,
  XCircle,
  Target,
  CircleDollarSign,
  Trophy,
  RotateCcw,
} from "lucide-react";


export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const { items: cartItems } = useCart();
  const { favourites } = useFavourites();
  // how many different products are in the bag / favourites (shown on the icons)
  const bagCount = cartItems.length;
  const favCount = favourites.length;

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);


  const { data: session, status } = useSession();
  const isLoggedIn = !!session;
  // Profile menu: only what is NOT already on screen.
  // Desktop top bar has Products, Buy again, Favourite and Bag → menu: History + Leaderboard.
  // Mobile bottom bar has Home, Products, Bag, Favourite, History → menu: Buy again + Leaderboard.
  const dropdownNavItems = [
    { name: "Order history", href: "/history", icon: History },
    { name: "My tier & ranking", href: "/leaderboard", icon: Trophy },
  ];
  const mobileDropdownItems = [
    { name: "Buy again", href: "/reorder", icon: RotateCcw },
    { name: "My tier & ranking", href: "/leaderboard", icon: Trophy },
  ];
  const desktopNavItems = [
    { name: "Products", href: "/products", activeWhen: "/products" },
    // Smart reorder: what this shop buys regularly
    ...(isLoggedIn ? [{ name: "Buy again", href: "/reorder", activeWhen: "/reorder" }] : []),
  ];

  const getMobileMenuItems = () => {
    if (!isLoggedIn) {
      return [
        { name: "Home", href: "/", activeWhen: "/" },
        { name: "Products", href: "/products", activeWhen: "/products" },
      ];
    }
    // the bottom bar already has Home, Products, Bag, Favourite and History
    return [
      { name: "Buy again", href: "/reorder", activeWhen: "/reorder" },
      { name: "My tier & ranking", href: "/leaderboard", activeWhen: "/leaderboard" },
      { name: "Offers & announcements", href: "/advertisement", activeWhen: "/advertisement" },
    ];
  };

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  // PWA detection (unchanged)
  useEffect(() => {
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(isIOSDevice);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;
    if (isStandalone) {
      setIsAppInstalled(true);
      setIsInstallable(false);
    }
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!isAppInstalled) setIsInstallable(true);
    };
    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsAppInstalled(true);
        setIsInstallable(false);
      }
    };
    mediaQuery.addEventListener('change', handleDisplayModeChange);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery.removeEventListener('change', handleDisplayModeChange);
    };
  }, [isAppInstalled]);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstallable(false);
        setDeferredPrompt(null);
      }
    } else if (isIOS) {
      setShowIOSModal(true);
    }
  };

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setIsMenuOpen(false);
    };
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    handleResize();
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const userInitial = session?.user?.name ? session.user.name.charAt(0).toUpperCase() : "U";

  return (
    <>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-white/95 backdrop-blur-md shadow-lg" : "bg-white shadow-sm"
        }`}
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#156A98] via-[#0F9D8F] to-[#156A98]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Left: Hamburger + Logo */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={toggleMenu}
                className="md:hidden p-2 rounded-lg text-gray-600 hover:text-[#156A98] hover:bg-[#156A98]/10 focus:outline-none transition-all duration-200"
                aria-label="Toggle menu"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </motion.button>
              <Link href="/" className="flex items-center gap-2 flex-shrink-0 group">
                <div className="relative">
                  <Image
                    src="/Logo.png"
                    alt="Medixo Logo"
                    width={120}
                    height={40}
                    className="h-10 w-auto transition-transform duration-300 group-hover:scale-105"
                    priority
                  />
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="absolute -top-1 -right-1 w-2 h-2 bg-[#0F9D8F] rounded-full"
                  />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-[#156A98] to-[#0F9D8F] bg-clip-text text-transparent hidden sm:inline">
                  Medixo
                </span>
              </Link>
            </div>

            {/* Center: Desktop Navigation + Search */}
            <div className="hidden md:flex items-center flex-1 justify-center gap-4">
              <div className="flex items-center space-x-1">
                {desktopNavItems.map((item, index) => {
                  return (
                    <motion.div
                      key={item.name}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Link
                        href={item.href}
                        className={`relative group px-3 py-2 rounded-lg font-medium transition-all duration-200 ${
                          isActive(item.activeWhen) ? "text-[#0F9D8F]" : "text-gray-700 hover:text-[#0F9D8F]"
                        }`}
                      >
                        <span>{item.name}</span>
                        <span
                          className={`absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] transform transition-transform duration-300 origin-left ${
                            isActive(item.activeWhen) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                          }`}
                        />
                      </Link>
                    </motion.div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="relative max-w-xs w-full text-left text-gray-400 border border-gray-200 rounded-full py-2 px-4 pl-10 hover:border-[#0F9D8F] transition-all duration-300"
              >
                Search medicines or company…
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </button>
            </div>

            {/* Right: Install (removed from here) + Ad Link + Login/Avatar */}
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              {session && (
                <>
                  <Link href="/favourite" className="relative hidden md:flex p-2 rounded-lg text-gray-600 hover:text-[#156A98] hover:bg-[#156A98]/10" aria-label={`Favourites (${favCount})`}>
                    <Heart className="h-6 w-6" />
                    {favCount > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[11px] font-bold leading-[18px] text-center">{favCount > 99 ? "99+" : favCount}</span>}
                  </Link>
                  <Link href="/bag" className="relative hidden md:flex p-2 rounded-lg text-gray-600 hover:text-[#156A98] hover:bg-[#156A98]/10" aria-label={`Bag (${bagCount})`}>
                    <ShoppingBag className="h-6 w-6" />
                    {bagCount > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F9D8F] text-white text-[11px] font-bold leading-[18px] text-center">{bagCount > 99 ? "99+" : bagCount}</span>}
                  </Link>
                </>
              )}
              {/* Notifications (order delivered → rate it). Offers & announcements are linked inside. */}
              <NotificationBell />
              {/* WhatsApp: between the bell and the profile */}
              <WhatsAppButton />

              {status === "loading" ? (
                <div className="w-9 h-9 rounded-full bg-gray-200 animate-pulse" />
              ) : session ? (
                <div className="relative">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-[#156A98] to-[#0F9D8F] text-white font-bold text-lg flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-300"
                    aria-label="User menu"
                  >
                    {userInitial}
                  </motion.button>

                  <AnimatePresence>
                    {isDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50"
                      >
                        <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-[#156A98]/5 to-[#0F9D8F]/5">
                          <p className="text-sm font-semibold text-gray-800 truncate">{session.user?.name}</p>
                          <p className="text-xs text-gray-500 truncate">{session.user?.email}</p>
                        </div>

                        {!isMobile ? (
                          <>
                            {dropdownNavItems.map((item) => {
                              const Icon = item.icon;
                              return (
                                <Link
                                  key={item.name}
                                  href={item.href}
                                  className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-colors duration-200 ${
                                    isActive(item.href) ? "text-[#0F9D8F] bg-[#0F9D8F]/10" : "text-gray-700 hover:bg-[#0F9D8F]/10 hover:text-[#0F9D8F]"
                                  }`}
                                  onClick={() => setIsDropdownOpen(false)}
                                >
                                  <Icon className="h-4 w-4" />
                                  {item.name}
                                </Link>
                              );
                            })}

                          </>
                        ) : (
                          mobileDropdownItems.map((item) => {
                            const Icon = item.icon;
                            return (
                              <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-colors duration-200 ${
                                  isActive(item.href) ? "text-[#0F9D8F] bg-[#0F9D8F]/10" : "text-gray-700 hover:bg-[#0F9D8F]/10 hover:text-[#0F9D8F]"
                                }`}
                                onClick={() => setIsDropdownOpen(false)}
                              >
                                <Icon className="h-4 w-4" />
                                {item.name}
                              </Link>
                            );
                          })
                        )}

                        {/* Install App button inside dropdown (only shown when installable and not installed) */}
                        {isInstallable && !isAppInstalled && (
                          <button
                            onClick={() => {
                              setIsDropdownOpen(false);
                              handleInstall();
                            }}
                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#156A98] hover:bg-[#156A98]/10 transition-colors duration-200"
                          >
                            <Download className="h-4 w-4" />
                            Install App
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setIsDropdownOpen(false);
                            signOut({ callbackUrl: "/login" });
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors duration-200"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {isDropdownOpen && <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)} />}
                </div>
              ) : (
                <Link href="/login">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="relative group bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white px-5 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300 flex items-center gap-2 overflow-hidden"
                  >
                    <span className="absolute inset-0 bg-white/20 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
                    <User className="h-5 w-5 relative z-10" />
                    <span className="relative z-10">Login</span>
                  </motion.button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="block md:hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-3">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="relative w-full text-left text-gray-400 border border-gray-200 rounded-full py-2 px-4 pl-10"
            >
              Search medicines or company…
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden bg-white/95 backdrop-blur-md border-t border-gray-100"
            >
              <div className="px-4 py-4 space-y-2">
                {getMobileMenuItems().map((item, index) => (
                  <motion.div
                    key={item.name}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link
                      href={item.href}
                      className={`block font-medium transition py-2 px-3 rounded-lg ${
                        isActive(item.activeWhen)
                          ? "text-[#0F9D8F] bg-[#0F9D8F]/10"
                          : "text-gray-700 hover:text-[#0F9D8F] hover:bg-[#0F9D8F]/5"
                      }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {item.name}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Overlay for mobile menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setIsMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* iOS Installation Modal */}
      <AnimatePresence>
        {showIOSModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowIOSModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Install Medixo</h3>
                <button onClick={() => setShowIOSModal(false)} className="text-gray-400 hover:text-gray-600">
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              <p className="text-gray-600 mb-4">To install this app on your iPhone/iPad, follow these steps:</p>
              <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-6">
                <li>Tap the <span className="inline-flex items-center bg-gray-100 px-2 py-1 rounded">Share</span> icon</li>
                <li>Scroll down and tap <span className="font-semibold">Add to Home Screen</span></li>
                <li>Tap <span className="font-semibold">Add</span> in the top right corner</li>
              </ol>
              <button
                onClick={() => setShowIOSModal(false)}
                className="w-full bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white py-2 rounded-lg font-medium hover:shadow-lg transition-all"
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation (Mobile) */}
      {session && isMobile && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50 md:hidden"
        >
          <div className="flex justify-around items-center py-1">
            {(<>
                <Link
                  href="/"
                  className={`flex flex-col items-center p-2 transition-colors ${
                    isActive("/") ? "text-[#0F9D8F]" : "text-gray-600 hover:text-[#0F9D8F]"
                  }`}
                >
                  <Home className="h-5 w-5" />
                  <span className="text-xs mt-1">Home</span>
                </Link>
                <Link
                  href="/products"
                  className={`flex flex-col items-center p-2 transition-colors ${
                    isActive("/products") ? "text-[#0F9D8F]" : "text-gray-600 hover:text-[#0F9D8F]"
                  }`}
                >
                  <Package className="h-5 w-5" />
                  <span className="text-xs mt-1">Products</span>
                </Link>
                <Link href="/bag" className="relative -mt-6 flex flex-col items-center" aria-label={`Bag (${bagCount})`}>
                  <div className="relative bg-gradient-to-r from-[#156A98] to-[#0F9D8F] p-3 rounded-full shadow-lg transform transition-all duration-300 hover:scale-110">
                    <ShoppingBag className="h-7 w-7 text-white" />
                    {bagCount > 0 && <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[11px] font-bold leading-5 text-center ring-2 ring-white">{bagCount > 99 ? "99+" : bagCount}</span>}
                  </div>
                  <span className="text-xs mt-1 font-medium text-gray-700">Bag</span>
                </Link>
                <Link
                  href="/favourite"
                  className={`flex flex-col items-center p-2 transition-colors ${
                    isActive("/favourite") ? "text-[#0F9D8F]" : "text-gray-600 hover:text-[#0F9D8F]"
                  }`}
                >
                  <span className="relative">
                    <Heart className="h-5 w-5" />
                    {favCount > 0 && <span className="absolute -top-2 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-4 text-center">{favCount > 99 ? "99+" : favCount}</span>}
                  </span>
                  <span className="text-xs mt-1">Favourite</span>
                </Link>
                <Link
                  href="/history"
                  className={`flex flex-col items-center p-2 transition-colors ${
                    isActive("/history") ? "text-[#0F9D8F]" : "text-gray-600 hover:text-[#0F9D8F]"
                  }`}
                >
                  <History className="h-5 w-5" />
                  <span className="text-xs mt-1">History</span>
                </Link>
              </>
            )}
          </div>
        </motion.div>
      )}
    </>
  );
}
