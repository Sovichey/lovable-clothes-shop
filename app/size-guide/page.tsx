"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const sections = [
  { id: "how-to-measure", label: "How to Measure" },
  { id: "women", label: "Women's Size Chart" },
  { id: "men", label: "Men's Size Chart" },
  { id: "accessories", label: "Accessories" },
  { id: "fit-info", label: "Fit & Notes" },
  { id: "help", label: "Need Help?" },
];

export default function SizeGuidePage() {
  // Scrollspy logic
  const [activeId, setActiveId] = useState(sections[0].id);

  useEffect(() => {
    const handleScroll = () => {
      let found = sections[0].id;
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120) {
            found = section.id;
          }
        }
      }
      setActiveId(found);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="relative bg-white min-h-screen">
      <div className="container mx-auto px-4 py-12 max-w-5xl flex flex-col lg:flex-row gap-12">
        {/* Sidebar Navigation (desktop only) */}
        <nav className="sticky top-16 z-30 hidden w-full flex-shrink-0 self-start lg:top-24 lg:block lg:w-64">
          <div className="border border-gray-200 bg-white p-3 sm:p-4 lg:p-6">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-[1px] text-[#071F2A] sm:mb-3 lg:mb-4">On this page</h2>
            <ul className="-mx-1 flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:block lg:space-y-2 lg:overflow-visible">
              {sections.map((section) => (
                <li key={section.id} className="shrink-0 lg:shrink">
                  <a
                    href={`#${section.id}`}
                    aria-current={activeId === section.id ? "location" : undefined}
                    className={`block whitespace-nowrap border-b-2 border-transparent px-3 py-2 transition-colors lg:border-b-0 lg:border-l-2
                      ${
                        activeId === section.id
                          ? "border-[#071F2A] bg-gray-50 text-[#071F2A] font-bold lg:border-l-[#071F2A]"
                          : "border-transparent text-gray-500 lg:border-l-transparent"
                      }
                      hover:text-[#071F2A] hover:font-bold`}
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Main Content */}
        <div className="flex-1 w-full">
          <h1 className="mb-4 text-3xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-4xl">
            Size Guide
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
            Welcome to our Size Guide! We want you to find your perfect fit and
            feel confident in every purchase. If you have any questions or need
            personalized assistance, our customer support team is here to
            help—just reach out via Live Chat, Email, or Phone.
          </p>

          {/* How to Measure */}
          <section id="how-to-measure" className="mb-12">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">
              How to Measure Yourself
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <ul className="list-disc pl-5 space-y-2 text-base">
                  <li>Use a flexible measuring tape.</li>
                  <li>
                    Measure over lightweight, close-fitting clothing or
                    underwear.
                  </li>
                  <li>Keep the tape snug but not tight.</li>
                  <li>Stand straight and relax your body.</li>
                  <li>Ask someone to help for the most accurate results.</li>
                </ul>
                <div className="mt-6 border border-gray-200 bg-gray-50 p-4">
                  <span className="font-semibold text-[#071F2A]">Tip:</span> For
                  best results, measure yourself in front of a mirror and
                  double-check each measurement.
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold uppercase">Bust/Chest</h3>
                  <p className="text-sm">
                    The fullest part of your bust/chest, keeping the tape
                    parallel to the floor.
                    <br />
                    (Include a clear, simple diagram/illustration.)
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold uppercase">Waist</h3>
                  <p className="text-sm">
                    The narrowest part of your waist, usually just above your
                    belly button.
                    <br />
                    (Include a clear, simple diagram/illustration.)
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold uppercase">Hips</h3>
                  <p className="text-sm">
                    The fullest part of your hips, around the seat.
                    <br />
                    (Include a clear, simple diagram/illustration.)
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold uppercase">Inseam</h3>
                  <p className="text-sm">
                    From the top of your inner thigh down to the bottom of your
                    ankle.
                    <br />
                    (Include a clear, simple diagram/illustration.)
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold uppercase">Sleeve Length</h3>
                  <p className="text-sm">
                    From the center back of your neck, across your shoulder, and
                    down to your wrist.
                    <br />
                    (Include a clear, simple diagram/illustration.)
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Women's Size Chart */}
          <section id="women" className="mb-12">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Women's Size Chart</h2>
            <div className="mb-6">
              <h3 className="font-semibold mb-2 uppercase">Tops, Dresses, Jackets</h3>
              <div className="overflow-x-auto rounded-none border border-gray-200 bg-white">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-muted/50 uppercase tracking-[0.6px]">
                    <tr>
                      <th className="px-4 py-2">Size</th>
                      <th className="px-4 py-2">US</th>
                      <th className="px-4 py-2">UK</th>
                      <th className="px-4 py-2">EU</th>
                      <th className="px-4 py-2">Bust (in/cm)</th>
                      <th className="px-4 py-2">Waist (in/cm)</th>
                      <th className="px-4 py-2">Hips (in/cm)</th>
                      <th className="px-4 py-2">Sleeve (in/cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-2">XS</td>
                      <td>0-2</td>
                      <td>4-6</td>
                      <td>32-34</td>
                      <td>32-33 / 81-84</td>
                      <td>24-25 / 61-64</td>
                      <td>34-35 / 86-89</td>
                      <td>30 / 76</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">S</td>
                      <td>4-6</td>
                      <td>8-10</td>
                      <td>36-38</td>
                      <td>34-35 / 86-89</td>
                      <td>26-27 / 66-69</td>
                      <td>36-37 / 91-94</td>
                      <td>30.5 / 77</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">M</td>
                      <td>8-10</td>
                      <td>12-14</td>
                      <td>40-42</td>
                      <td>36-37 / 91-94</td>
                      <td>28-29 / 71-74</td>
                      <td>38-39 / 97-99</td>
                      <td>31 / 79</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">L</td>
                      <td>12-14</td>
                      <td>16-18</td>
                      <td>44-46</td>
                      <td>38.5-40 / 98-102</td>
                      <td>30.5-32 / 77-81</td>
                      <td>40.5-42 / 103-107</td>
                      <td>31.5 / 80</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">XL</td>
                      <td>16-18</td>
                      <td>20-22</td>
                      <td>48-50</td>
                      <td>41.5-43 / 105-109</td>
                      <td>33.5-35 / 85-89</td>
                      <td>43.5-45 / 110-114</td>
                      <td>32 / 81</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="mb-4">
              <h3 className="font-semibold mb-2 uppercase">
                Bottoms (Pants, Skirts, Shorts)
              </h3>
              <div className="overflow-x-auto rounded-none border border-gray-200 bg-white">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-muted/50 uppercase tracking-[0.6px]">
                    <tr>
                      <th className="px-4 py-2">Size</th>
                      <th className="px-4 py-2">US</th>
                      <th className="px-4 py-2">UK</th>
                      <th className="px-4 py-2">EU</th>
                      <th className="px-4 py-2">Waist (in/cm)</th>
                      <th className="px-4 py-2">Hips (in/cm)</th>
                      <th className="px-4 py-2">Inseam (in/cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-2">XS</td>
                      <td>0-2</td>
                      <td>4-6</td>
                      <td>32-34</td>
                      <td>24-25 / 61-64</td>
                      <td>34-35 / 86-89</td>
                      <td>30 / 76</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">S</td>
                      <td>4-6</td>
                      <td>8-10</td>
                      <td>36-38</td>
                      <td>26-27 / 66-69</td>
                      <td>36-37 / 91-94</td>
                      <td>30.5 / 77</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">M</td>
                      <td>8-10</td>
                      <td>12-14</td>
                      <td>40-42</td>
                      <td>28-29 / 71-74</td>
                      <td>38-39 / 97-99</td>
                      <td>31 / 79</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">L</td>
                      <td>12-14</td>
                      <td>16-18</td>
                      <td>44-46</td>
                      <td>30.5-32 / 77-81</td>
                      <td>40.5-42 / 103-107</td>
                      <td>31.5 / 80</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">XL</td>
                      <td>16-18</td>
                      <td>20-22</td>
                      <td>48-50</td>
                      <td>33.5-35 / 85-89</td>
                      <td>43.5-45 / 110-114</td>
                      <td>32 / 81</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                <em>
                  Inseam lengths may vary by style (regular, petite, tall).
                  Please check product details for specific inseam options.
                </em>
              </div>
            </div>
          </section>

          {/* Men's Size Chart */}
          <section id="men" className="mb-12">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Men's Size Chart</h2>
            <div className="mb-6">
              <h3 className="font-semibold mb-2 uppercase">Tops, Jackets, Coats</h3>
              <div className="overflow-x-auto rounded-none border border-gray-200 bg-white">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-muted/50 uppercase tracking-[0.6px]">
                    <tr>
                      <th className="px-4 py-2">Size</th>
                      <th className="px-4 py-2">US Chest (in/cm)</th>
                      <th className="px-4 py-2">Neck (in/cm)</th>
                      <th className="px-4 py-2">Sleeve (in/cm)</th>
                      <th className="px-4 py-2">Waist (in/cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-2">S</td>
                      <td>34-36 / 86-91</td>
                      <td>14-14.5 / 36-37</td>
                      <td>32-33 / 81-84</td>
                      <td>28-30 / 71-76</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">M</td>
                      <td>38-40 / 97-102</td>
                      <td>15-15.5 / 38-39</td>
                      <td>33-34 / 84-86</td>
                      <td>32-34 / 81-86</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">L</td>
                      <td>42-44 / 107-112</td>
                      <td>16-16.5 / 41-42</td>
                      <td>34-35 / 86-89</td>
                      <td>36-38 / 91-97</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">XL</td>
                      <td>46-48 / 117-122</td>
                      <td>17-17.5 / 43-44</td>
                      <td>35-36 / 89-91</td>
                      <td>40-42 / 102-107</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="mb-4">
              <h3 className="font-semibold mb-2 uppercase">
                Bottoms (Pants, Jeans, Shorts)
              </h3>
              <div className="overflow-x-auto rounded-none border border-gray-200 bg-white">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-muted/50 uppercase tracking-[0.6px]">
                    <tr>
                      <th className="px-4 py-2">Size</th>
                      <th className="px-4 py-2">Waist (in/cm)</th>
                      <th className="px-4 py-2">US Pant Size</th>
                      <th className="px-4 py-2">UK</th>
                      <th className="px-4 py-2">EU</th>
                      <th className="px-4 py-2">Inseam (in/cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-2">S</td>
                      <td>28-30 / 71-76</td>
                      <td>28-30</td>
                      <td>28-30</td>
                      <td>44-46</td>
                      <td>31 / 79</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">M</td>
                      <td>32-34 / 81-86</td>
                      <td>32-34</td>
                      <td>32-34</td>
                      <td>48-50</td>
                      <td>32 / 81</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">L</td>
                      <td>36-38 / 91-97</td>
                      <td>36-38</td>
                      <td>36-38</td>
                      <td>52-54</td>
                      <td>32.5 / 82.5</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">XL</td>
                      <td>40-42 / 102-107</td>
                      <td>40-42</td>
                      <td>40-42</td>
                      <td>56-58</td>
                      <td>33 / 84</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                <em>
                  Inseam lengths may vary by style (regular, short, tall).
                  Please check product details for specific inseam options.
                </em>
              </div>
            </div>
          </section>

          {/* Accessories Size Guide */}
          <section id="accessories" className="mb-12">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">
              Accessories Size Guide
            </h2>
            <div className="mb-6">
              <h3 className="font-semibold mb-2 uppercase">Hats</h3>
              <div className="overflow-x-auto rounded-none border border-gray-200 bg-white mb-2">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-muted/50 uppercase tracking-[0.6px]">
                    <tr>
                      <th className="px-4 py-2">Size</th>
                      <th className="px-4 py-2">Head Circumference (in/cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-2">S</td>
                      <td>21.25 / 54</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">M</td>
                      <td>22 / 56</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">L</td>
                      <td>22.75 / 58</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">XL</td>
                      <td>23.5 / 60</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="text-xs text-muted-foreground mb-4">
                <strong>How to measure:</strong> Use a flexible tape to measure
                around the widest part of your head, just above your ears and
                eyebrows.
              </div>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold mb-2 uppercase">Belts</h3>
              <div className="overflow-x-auto rounded-none border border-gray-200 bg-white mb-2">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-muted/50 uppercase tracking-[0.6px]">
                    <tr>
                      <th className="px-4 py-2">Pant Size (in/cm)</th>
                      <th className="px-4 py-2">Belt Length (in/cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-2">28 / 71</td>
                      <td>30 / 76</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">30 / 76</td>
                      <td>32 / 81</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">32 / 81</td>
                      <td>34 / 86</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">34 / 86</td>
                      <td>36 / 91</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">36 / 91</td>
                      <td>38 / 97</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">38 / 97</td>
                      <td>40 / 102</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="text-xs text-muted-foreground mb-4">
                <strong>How to measure:</strong> Measure your waist where you
                wear your pants. For best fit, choose a belt 1-2 inches (2.5-5
                cm) longer than your pant size.
              </div>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold mb-2 uppercase">Socks</h3>
              <div className="overflow-x-auto rounded-none border border-gray-200 bg-white mb-2">
                <table className="min-w-full text-sm text-left">
                  <thead className="bg-muted/50 uppercase tracking-[0.6px]">
                    <tr>
                      <th className="px-4 py-2">US Men</th>
                      <th className="px-4 py-2">US Women</th>
                      <th className="px-4 py-2">EU Size</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-4 py-2">6-8</td>
                      <td>7-9</td>
                      <td>39-42</td>
                    </tr>
                    <tr className="bg-muted/20">
                      <td className="px-4 py-2">9-11</td>
                      <td>10-12</td>
                      <td>43-46</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2">12-14</td>
                      <td>13-15</td>
                      <td>47-49</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Fit Information & Special Notes */}
          <section id="fit-info" className="mb-12">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">
              Fit Information & Special Notes
            </h2>
            <div className="mb-6 border border-gray-200 bg-gray-50 p-4">
              <span className="font-semibold text-[#071F2A]">Note:</span> All
              size charts above refer to <strong>body measurements</strong>, not
              garment dimensions. For the best fit, measure your body and
              compare to the charts.
            </div>
            <h3 className="font-semibold uppercase">Our Fit Philosophy</h3>
            <p>
              We design our clothing to offer a modern, comfortable fit. Most
              items are "true to size," but some styles may be relaxed or
              slim—please check product descriptions for specific fit notes.
            </p>
            <h3 className="font-semibold uppercase">Stretch Fabrics</h3>
            <p>
              Some items use stretch fabrics, which can accommodate a range of
              body shapes. If you are between sizes, consider sizing down for a
              closer fit or up for a more relaxed fit.
            </p>
            <h3 className="font-semibold uppercase">Unisex Items</h3>
            <p>
              For unisex products, we recommend men choose their usual size and
              women size down one size for a comparable fit.
            </p>
          </section>

          {/* Help Section */}
          <section id="help" className="mb-12">
            <h2 className="mb-4 text-xl font-bold uppercase tracking-[1px] text-[#071F2A] sm:text-2xl">Still Unsure?</h2>
            <div className="mb-4 border border-gray-200 bg-gray-50 p-4">
              <p className="mb-2 font-medium">
                If you have any questions or need personalized sizing advice,
                our team is here to help!
              </p>
              <ul className="space-y-1">
                <li>
                  <span className="font-semibold">Live Chat:</span>{" "}
                  <Link href="#" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    Start a chat
                  </Link>
                </li>
                <li>
                  <span className="font-semibold">Email:</span>{" "}
                  <Link
                    href="mailto:support@yourstore.com"
                    className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600"
                  >
                    support@yourstore.com
                  </Link>
                </li>
                <li>
                  <span className="font-semibold">Phone:</span>{" "}
                  <Link href="tel:1-800-123-4567" className="font-medium text-[#071F2A] underline underline-offset-4 hover:text-gray-600">
                    1-800-123-4567
                  </Link>
                </li>
              </ul>
            </div>
            <p className="text-muted-foreground">
              We want you to love your fit—please reach out anytime!
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}



