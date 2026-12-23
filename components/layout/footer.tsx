import Link from "next/link";
import { Facebook, Instagram, Twitter, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-black border-t">
      <div className="mx-[5%] w-[90%] py-12 text-left">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Navigation Sections (span 3 columns on md+) */}
          <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Shop */}
            <div className="space-y-4">
              <h3
                className="font-semibold text-white uppercase text-sm"
                style={{ letterSpacing: "0.1em" }}
              >
                Shop
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/products"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    All Products
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=men"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    Men
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=women"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    Women
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=accessories"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    Accessories
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?featured=true"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    Featured
                  </Link>
                </li>
              </ul>
              {/* Connect Section below Shop */}
              <div className="mt-14">
                <h3
                  className="font-semibold text-white uppercase text-sm"
                  style={{ letterSpacing: "0.1em" }}
                >
                  Connect
                </h3>
                <div className="mt-2 flex justify-start space-x-4">
                  <Link
                    href="#"
                    className="text-white hover:text-black hover:bg-white border-2 border-white rounded-full bg-transparent p-1 transition"
                  >
                    <Facebook className="h-5 w-5" />
                  </Link>
                  <Link
                    href="#"
                    className="text-white hover:text-black hover:bg-white border-2 border-white rounded-full bg-transparent p-1 transition"
                  >
                    <Instagram className="h-5 w-5" />
                  </Link>
                  <Link
                    href="#"
                    className="text-white hover:text-black hover:bg-white border-2 border-white rounded-full bg-transparent p-1 transition"
                  >
                    <Twitter className="h-5 w-5" />
                  </Link>
                  <Link
                    href="#"
                    className="text-white hover:text-black hover:bg-white border-2 border-white rounded-full bg-transparent p-1 transition"
                  >
                    <Mail className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </div>
            {/* Customer Service */}
            <div className="space-y-4">
              <h3
                className="font-semibold text-white uppercase text-sm"
                style={{ letterSpacing: "0.1em" }}
              >
                Customer Service
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/contact"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shipping"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    Shipping Info
                  </Link>
                </li>
                <li>
                  <Link
                    href="/returns"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    Returns
                  </Link>
                </li>
                <li>
                  <Link
                    href="/size-guide"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    Size Guide
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    FAQ
                  </Link>
                </li>
              </ul>
              <div className="mt-10">
                <h3
                  className="font-semibold text-white uppercase text-sm mb-2"
                  style={{ letterSpacing: "0.1em" }}
                >
                  We Accept
                </h3>
                <div className="flex items-center justify-center md:justify-start">
                  <img
                    src="/payment/pay.png"
                    alt="Payment Methods"
                    className="h-15 w-auto md:-ml-2"
                  />
                </div>
              </div>
            </div>
            {/* Company */}
            <div className="space-y-4">
              <h3
                className="font-semibold text-white uppercase text-sm"
                style={{ letterSpacing: "0.1em" }}
              >
                Company
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/about"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/careers"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    Careers
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="text-white/80 hover:text-white hover:underline"
                  >
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          {/* App Download Section */}
          <div className="space-y-4 flex flex-col justify-between text-center">
            <div>
              <h3
                className="font-semibold text-white uppercase text-sm mb-2"
                style={{ letterSpacing: "0.1em" }}
              >
                SHOP SMARTER, ANYTIME
              </h3>
              <p className="text-xs text-white mb-4 tracking-wide">
                Enjoy faster shopping and exclusive app-only deals on iOS and
                Android
              </p>
              <div className="mt-2">
                <img
                  src="/footer/ios.png"
                  alt="Download on the App Store"
                  className="h-10 w-auto rounded-2xl mx-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full">
        <div className="border-t p-3 text-center text-sm text-white/60">
          <p>
            &copy; {new Date().getFullYear()} Fashion Haven. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
