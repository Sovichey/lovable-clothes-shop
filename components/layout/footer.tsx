import Link from "next/link";
import { Facebook, Instagram, Twitter, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="site-footer border-t border-gray-200 bg-white text-black">
      <div className="mx-[5%] w-[90%] py-12 text-left">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Navigation Sections (span 3 columns on md+) */}
          <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Shop */}
            <div className="space-y-4">
              <h3
                className="font-semibold text-black uppercase text-sm"
                style={{ letterSpacing: "0.1em" }}
              >
                Shop
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/products"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    All Products
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=men"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    Men
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=women"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    Women
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=accessories"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    Accessories
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?featured=true"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    Featured
                  </Link>
                </li>
              </ul>
              {/* Connect Section below Shop */}
              <div className="mt-14">
                <h3
                  className="font-semibold text-black uppercase text-sm"
                  style={{ letterSpacing: "0.1em" }}
                >
                  Connect
                </h3>
                <div className="mt-2 flex justify-start space-x-4">
                  <Link
                    href="#"
                    className="rounded-full border-2 border-gray-300 bg-transparent p-1 text-gray-700 transition hover:border-black hover:bg-black hover:text-white"
                  >
                    <Facebook className="h-5 w-5" />
                  </Link>
                  <Link
                    href="#"
                    className="rounded-full border-2 border-gray-300 bg-transparent p-1 text-gray-700 transition hover:border-black hover:bg-black hover:text-white"
                  >
                    <Instagram className="h-5 w-5" />
                  </Link>
                  <Link
                    href="#"
                    className="rounded-full border-2 border-gray-300 bg-transparent p-1 text-gray-700 transition hover:border-black hover:bg-black hover:text-white"
                  >
                    <Twitter className="h-5 w-5" />
                  </Link>
                  <Link
                    href="#"
                    className="rounded-full border-2 border-gray-300 bg-transparent p-1 text-gray-700 transition hover:border-black hover:bg-black hover:text-white"
                  >
                    <Mail className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </div>
            {/* Customer Service */}
            <div className="space-y-4">
              <h3
                className="font-semibold text-black uppercase text-sm"
                style={{ letterSpacing: "0.1em" }}
              >
                Customer Service
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/contact"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shipping"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    Shipping Info
                  </Link>
                </li>
                <li>
                  <Link
                    href="/returns"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    Returns
                  </Link>
                </li>
                <li>
                  <Link
                    href="/size-guide"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    Size Guide
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    FAQ
                  </Link>
                </li>
              </ul>
              <div className="mt-10">
                <h3
                  className="font-semibold text-black uppercase text-sm mb-2"
                  style={{ letterSpacing: "0.1em" }}
                >
                  We Accept
                </h3>
                <div className="flex items-center justify-start">
                  <img
                    src="/payment/pay-nobg.png"
                    alt="Payment Methods"
                    className="h-[60px] w-auto md:-ml-2"
                  />
                </div>
              </div>
            </div>
            {/* Company */}
            <div className="space-y-4">
              <h3
                className="font-semibold text-black uppercase text-sm"
                style={{ letterSpacing: "0.1em" }}
              >
                Company
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/about"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/careers"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    Careers
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="text-gray-600 hover:text-black hover:underline"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="text-gray-600 hover:text-black hover:underline"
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
                className="font-semibold text-black uppercase text-sm mb-2"
                style={{ letterSpacing: "0.1em" }}
              >
                SHOP SMARTER, ANYTIME
              </h3>
              <p className="mb-4 text-xs tracking-wide text-gray-600">
                Enjoy faster shopping and exclusive app-only deals on iOS and
                Android
              </p>
              <div className="mt-2">
                <img
                  src="/footer/ios.png"
                  alt="Download on the App Store"
                  className="h-10 w-auto rounded-2xl border border-black mx-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full">
        <div className="border-t border-gray-200 p-3 text-center text-sm text-gray-500">
          <p>
            &copy; {new Date().getFullYear()} Fashion Haven. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
