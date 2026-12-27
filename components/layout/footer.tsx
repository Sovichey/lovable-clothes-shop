import Link from "next/link";
import Image from "next/image";
import { Facebook, Instagram, Twitter, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="site-footer relative border-t border-gray-200 bg-white text-[#071F2A]">
      <div className="footer-top border-b border-gray-200 bg-[#f1f1f1]">
        <div className="mx-[5%] grid gap-6 py-6 sm:py-7 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12 lg:py-8">
          <section aria-labelledby="footer-newsletter-heading" className="max-w-xl">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[2px] text-gray-500">
              Stay in the loop
            </p>
            <h2 id="footer-newsletter-heading" className="font-didot text-3xl leading-tight text-[#171717] sm:text-4xl">
              Be the first to know
            </h2>
            <p className="mt-2 max-w-md text-sm leading-5 text-gray-600">
              Get updates on new arrivals, collections, and offers from Fashion Haven.
            </p>
            <form className="mt-4 flex max-w-[525px] flex-col items-stretch gap-2 sm:flex-row">
              <label className="sr-only" htmlFor="footer-email">Email address</label>
              <input
                id="footer-email"
                type="email"
                placeholder="Your email address"
                className="box-border h-[48px] min-h-[48px] min-w-0 flex-1 border border-gray-400 bg-transparent px-4 text-sm text-[#171717] outline-none transition-colors placeholder:text-gray-500 focus:border-[#071F2A]"
              />
              <button
                type="button"
                className="box-border h-[48px] min-h-[48px] shrink-0 border border-[#071F2A] bg-[#071F2A] px-7 text-xs font-bold uppercase tracking-[1px] text-white transition-colors hover:bg-transparent hover:text-[#071F2A]"
              >
                Sign up
              </button>
            </form>
          </section>
          <section aria-label="Customer support and location" className="grid content-start gap-6 sm:grid-cols-2 lg:grid-cols-1 lg:gap-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-gray-500">01 / Here to help</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                <h2 className="text-base font-normal text-[#171717]">Questions? We're here.</h2>
                <Link href="/contact" className="inline-block text-xs font-semibold uppercase tracking-[1px] text-[#071F2A] underline underline-offset-4 hover:text-gray-500">
                  Visit customer care
                </Link>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-gray-500">02 / Based in</p>
              <h2 className="mt-2 flex items-center gap-2 text-base font-normal text-[#171717]">
                <Image
                  src="/flags/khmer-flag.png"
                  alt=""
                  aria-hidden="true"
                  width={20}
                  height={20}
                  className="h-5 w-5 shrink-0 rounded-full object-cover"
                />
                Cambodia
              </h2>
              <p className="mt-2 text-xs text-gray-600">Designed for wherever your day takes you.</p>
            </div>
          </section>
        </div>
      </div>
      <div className="mx-[5%] w-[90%] py-12 text-left">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Navigation Sections (span 3 columns on md+) */}
          <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Shop */}
            <div className="space-y-4">
              <h3
                className="font-semibold text-[#071F2A] uppercase text-sm"
                style={{ letterSpacing: "1px" }}
              >
                Shop
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/products"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    All Products
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=men"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    Men
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=women"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    Women
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?category=accessories"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    Accessories
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?featured=true"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    Featured
                  </Link>
                </li>
              </ul>
              {/* Connect Section below Shop */}
              <div className="mt-14">
                <h3
                  className="font-semibold text-[#071F2A] uppercase text-sm"
                  style={{ letterSpacing: "1px" }}
                >
                  Connect
                </h3>
                <div className="mt-2 flex justify-start space-x-4">
                  <Link
                    href="#"
                    className="rounded-full border-2 border-gray-300 bg-transparent p-1 text-gray-700 transition hover:border-[#071F2A] hover:bg-[#071F2A] hover:text-white"
                  >
                    <Facebook className="h-5 w-5" />
                  </Link>
                  <Link
                    href="#"
                    className="rounded-full border-2 border-gray-300 bg-transparent p-1 text-gray-700 transition hover:border-[#071F2A] hover:bg-[#071F2A] hover:text-white"
                  >
                    <Instagram className="h-5 w-5" />
                  </Link>
                  <Link
                    href="#"
                    className="rounded-full border-2 border-gray-300 bg-transparent p-1 text-gray-700 transition hover:border-[#071F2A] hover:bg-[#071F2A] hover:text-white"
                  >
                    <Twitter className="h-5 w-5" />
                  </Link>
                  <Link
                    href="#"
                    className="rounded-full border-2 border-gray-300 bg-transparent p-1 text-gray-700 transition hover:border-[#071F2A] hover:bg-[#071F2A] hover:text-white"
                  >
                    <Mail className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </div>
            {/* Customer Service */}
            <div className="space-y-4">
              <h3
                className="font-semibold text-[#071F2A] uppercase text-sm"
                style={{ letterSpacing: "1px" }}
              >
                Customer Service
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/contact"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shipping"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    Shipping Info
                  </Link>
                </li>
                <li>
                  <Link
                    href="/returns"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    Returns
                  </Link>
                </li>
                <li>
                  <Link
                    href="/size-guide"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    Size Guide
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    FAQ
                  </Link>
                </li>
              </ul>
              <div className="mt-10">
                <h3
                  className="font-semibold text-[#071F2A] uppercase text-sm mb-2"
                  style={{ letterSpacing: "1px" }}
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
                className="font-semibold text-[#071F2A] uppercase text-sm"
                style={{ letterSpacing: "1px" }}
              >
                Company
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/about"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/careers"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    Careers
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="text-gray-600 hover:text-[#071F2A] hover:underline"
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
                className="font-semibold text-[#071F2A] uppercase text-sm mb-2"
                style={{ letterSpacing: "1px" }}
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
                  className="h-10 w-auto rounded-2xl border border-[#071F2A] mx-auto"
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
