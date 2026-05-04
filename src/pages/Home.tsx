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

  const backgroundImages = [
    "/logos/image1.jpg",
    "/logos/image2.jpg",
    "/logos/image3.jpg",
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % backgroundImages.length);
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchLatestBlogs = async () => {
      try {
        const data = await ApiClient.listBlogs(true);
        // Only take the latest 3
        setBlogs(data.slice(0, 3));
      } catch (error) {
        console.error("Failed to fetch blogs:", error);
      } finally {
        setLoadingBlogs(false);
      }
    };
    fetchLatestBlogs();
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % backgroundImages.length);
  };

  const prevSlide = () => {
    setCurrentIndex(
      (prev) => (prev - 1 + backgroundImages.length) % backgroundImages.length,
    );
  };

  const currentImage = backgroundImages[currentIndex];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section with Slideshow */}
      <section className="relative h-[500px] flex items-center overflow-hidden bg-gray-400 text-slate-950">
        <AnimatePresence>
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2, ease: "easeInOut" }}
            className="absolute inset-0 z-0"
          >
            <img
              src={currentImage}
              alt={`Background ${currentIndex + 1}`}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/40"></div>
          </motion.div>
        </AnimatePresence>

        <div className="container relative z-10 mx-auto px-4 md:px-8 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter mb-4 leading-[0.8] text-rgba(39, 230, 39, 1) drop-shadow-sm">
              Makueni SAND SITES
            </h1>
            <p className="text-lg text-slate-900 font-bold mb-6 leading-tight max-w-2xl mx-auto bg-white/40 backdrop-blur-sm p-4 rounded-2xl">
              Sustainable sand harvesting for a better tomorrow. Protecting our
              rivers, empowering our people.
            </p>
          </motion.div>
        </div>

        {/* Slideshow Controls */}
        <div className="absolute inset-x-0 top-1/2 transform -translate-y-1/2 z-30 flex justify-between px-2 sm:px-8 md:px-16 pointer-events-none">
          <Button
            variant="ghost"
            size="icon"
            onClick={prevSlide}
            className="h-10 w-10 md:h-16 md:w-16 rounded-full bg-white/20 backdrop-blur-md border-2 border-white/50 text-white hover:bg-white hover:text-slate-900 transition-all pointer-events-auto shadow-lg"
          >
            <ChevronLeft className="h-5 w-5 md:h-8 md:w-8" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={nextSlide}
            className="h-10 w-10 md:h-16 md:w-16 rounded-full bg-white/20 backdrop-blur-md border-2 border-white/50 text-white hover:bg-white hover:text-slate-900 transition-all pointer-events-auto shadow-lg"
          >
            <ChevronRight className="h-5 w-5 md:h-8 md:w-8" />
          </Button>
        </div>
      </section>

      {/* Blog Preview Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 md:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs font-black text-secondary uppercase tracking-[0.3em] mb-2">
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
                <Link key={blog.id} to={`/blog/${blog.slug}`} className="group cursor-pointer">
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
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-secondary text-white border-none rounded-full px-4 py-2 font-bold uppercase text-[10px] tracking-widest">
                        Updates
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                    {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <h4 className="text-xl font-black tracking-tighter text-slate-950 group-hover:text-secondary transition-colors leading-tight">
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
                className="rounded-full px-8 h-12 border-2 border-slate-200 font-bold hover:bg-slate-50 transition-all"
              >
                <Link to="/blog" className="flex items-center gap-2">
                  View All Articles <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
