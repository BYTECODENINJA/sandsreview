import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MakueniLogo } from "@/components/MakueniLogo";
import {
  Shield,
  AlertTriangle,
  BarChart3,
  ArrowRight,
  CheckCircle,
  Users,
  Globe,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useSites } from "@/lib/useSites";
import { SITE_STATUSES } from "@/constants";
import ApiClient from "@/lib/apiClient";
import { BlogPost } from "@/types";

export function Home() {
  const { sites } = useSites();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loadingBlogs, setLoadingBlogs] = useState(true);

  const HERO_SLIDES = [
    {
      image: "/logos/image1.jpg",
      title: "Smart sand harvesting",
      subtext:
        "Government and partner investments in sand harvesting are strengthening environment conservation and reducing illegal sand mining in Makueni.",
    },
    {
      image: "/logos/image2.jpg",
      title: "Sustainable Riverbed Protection",
      subtext:
        "Our commitment to environmental conservation ensures that sand harvesting remains a benefit to our people without compromising our future.",
    },
    {
      image: "/logos/image3.jpg",
      title: "Transparent Community Oversight",
      subtext:
        "Empowering citizens through the Sand Sites Portal to monitor compliance and report activities across all designated harvesting zones.",
    },
  ];

  const currentSlide = HERO_SLIDES[currentIndex];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [HERO_SLIDES.length]);

  useEffect(() => {
    const fetchLatestBlogs = async () => {
      try {
        const data = await ApiClient.listBlogs(true);
        setBlogs(data.slice(0, 3));
      } catch (error) {
        console.error("Failed to fetch blogs:", error);
      } finally {
        setLoadingBlogs(false);
      }
    };
    fetchLatestBlogs();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[650px] flex items-center overflow-hidden bg-slate-900">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 z-0"
          >
            <img
              src={currentSlide.image}
              alt={currentSlide.title}
              className="w-full h-full object-cover scale-105"
            />
            {/* Dark Blue Overlay - Stronger on the left */}
            <div className="absolute inset-0 bg-makueni-blue/90 opacity-60"></div>
            {/* <div className="absolute inset-0 bg-gradient-to-r from-makueni-blue/95 via-makueni-blue/60 to-transparent"></div> */}
          </motion.div>
        </AnimatePresence>

        <div className="container relative z-10 mx-auto px-4 md:px-12 lg:px-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="max-w-4xl"
            >
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[1.05] mb-8 tracking-tighter drop-shadow-2xl">
                {currentSlide.title}
              </h1>
              <p className="text-xl md:text-2xl text-white/80 font-medium leading-relaxed max-w-2xl lowercase first-letter:uppercase">
                {currentSlide.subtext}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Dots */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex gap-3">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={` h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                currentIndex === i
                  ? "bg-makueni-gold w-12"
                  : "bg-white/30 w-3 hover:bg-white/60 hover:w-6 shadow-sm"
              }`}
            />
          ))}
        </div>
      </section>

      {/* Blog Preview Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 md:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs font-black text-makueni-blue uppercase tracking-[0.3em] mb-2">
              Latest Updates
            </h2>
            <h3 className="text-4xl font-black tracking-tighter text-slate-950">
              From Our Blog
            </h3>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {loadingBlogs ? (
              [1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-64 bg-slate-100 rounded-3xl mb-6" />
                  <div className="h-4 w-24 bg-slate-100 rounded mb-2" />
                  <div className="h-6 bg-slate-100 rounded w-full" />
                </div>
              ))
            ) : blogs.length > 0 ? (
              blogs.map((blog) => (
                <Link
                  key={blog.id}
                  to={`/blog/${blog.slug}`}
                  className="group cursor-pointer"
                >
                  <div className="relative h-64 overflow-hidden rounded-3xl mb-6">
                    {blog.imageUrl ? (
                      <img
                        src={ApiClient.getAssetUrl(blog.imageUrl)}
                        alt={blog.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                        <Globe className="w-10 h-10 text-slate-300" />
                      </div>
                    )}
                    {/* <div className="absolute top-4 left-4">
                      <Badge className="bg-makueni-gold text-makueni-blue border-none rounded-full px-4 py-2 font-bold uppercase text-[10px] tracking-widest shadow-sm">
                        Updates
                      </Badge>
                    </div> */}
                  </div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                    {new Date(
                      blog.publishedAt || blog.createdAt,
                    ).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <h4 className="text-xl font-black tracking-tighter text-slate-950 group-hover:text-makueni-blue transition-colors leading-tight">
                    {blog.title}
                  </h4>
                </Link>
              ))
            ) : (
              <div className="col-span-3 text-center py-10 text-slate-400">
                <p>No articles published yet. Check back soon!</p>
              </div>
            )}
          </div>

          {blogs.length > 0 && (
            <div className="flex justify-center mt-4">
              <Button
                asChild
                variant="outline"
                className="rounded-full px-8 h-12 border-2 border-slate-200 font-bold hover:bg-slate-50 hover:text-makueni-blue transition-all"
              >
                <Link to="/blog" className="flex items-center gap-2">
                  View All Articles <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 bg-slate-50 border-t border-slate-100">
        <div className="container mx-auto px-4 md:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-light text-slate-800 uppercase tracking-widest flex items-center justify-center gap-4">
              Our{" "}
              <span className="font-bold border-b-2 border-makueni-gold pb-1">
                Partners
              </span>
            </h2>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-16 md:gap-20">
            {[
              {
                name: "Water Resources Authority",
                image: "/logos/wra.png",
                url: "https://wra.go.ke",
              },
              {
                name: "Sand Dams Worldwide",
                image: "/logos/imgi.jpg",
                url: "https://www.sanddamsworldwide.org.uk",
              },
              {
                name: "National Environment Management Authority",
                image: "/logos/nema.jpg",
                url: "https://www.nema.go.ke",
              },
              {
                name: "Africa Sand Dam Foundation",
                image: "/logos/Africe.jpg",
                url: "https://www.facebook.com/asdfKenya/",
              },
            ].map((partner, i) => (
              <a
                key={i}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col items-center text-center gap-4 hover:-translate-y-1 transition-transform"
              >
                <div className="h-20 w-32 md:h-24 md:w-40 flex items-center justify-center bg-slate-200 rounded-2xl p-4 shadow-sm border border-slate-100 group-hover:shadow-md transition-shadow">
                  <img
                    src={partner.image}
                    alt={partner.name}
                    className="max-h-full max-w-full object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-600 max-w-[140px] group-hover:text-makueni-blue transition-colors leading-tight">
                  {partner.name}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
