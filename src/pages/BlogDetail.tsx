import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import ApiClient from "@/lib/apiClient";
import { BlogPost } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, ArrowLeft, Clock, Share2, Globe } from "lucide-react";
import { motion } from "motion/react";

export function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        // Fetch all published blogs and find the one with the matching slug
        // Ideally we'd have a getBlogBySlug endpoint, but for now we filter
        const blogs = await ApiClient.listBlogs(true);
        const found = blogs.find((b) => b.slug === slug);
        setBlog(found || null);
      } catch (error) {
        console.error("Failed to fetch blog:", error);
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchBlog();
  }, [slug]);

  if (loading) {
    return (
      <div className="container mx-auto py-32 px-4 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="container mx-auto py-32 px-4 text-center">
        <h2 className="text-3xl font-black mb-4">Article Not Found</h2>
        <p className="text-muted-foreground mb-8">The article you're looking for might have been moved or deleted.</p>
        <Button asChild rounded-full px-8>
          <Link to="/blog">Back to Blog</Link>
        </Button>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="bg-white min-h-screen"
    >
      {/* Hero Header */}
      <div className="relative h-[60vh] min-h-[400px] w-full overflow-hidden">
        {blog.imageUrl ? (
          <img
            src={ApiClient.getAssetUrl(blog.imageUrl)}
            alt={blog.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-slate-100 flex items-center justify-center">
             <Globe className="w-20 h-20 text-slate-200" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        
        <div className="absolute bottom-0 left-0 w-full p-8 md:p-16">
          <div className="container mx-auto max-w-4xl">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Badge className="bg-primary text-white border-none rounded-full px-4 py-1 font-black text-xs uppercase tracking-widest mb-6">
                News & Updates
              </Badge>
              <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-[0.9] mb-6">
                {blog.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-6 text-white/80 text-sm font-bold uppercase tracking-widest">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  {blog.authorName || 'SANDS Admin'}
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  {Math.ceil(blog.content.length / 1000)} min read
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="container mx-auto max-w-4xl px-4 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-12">
            <div className="mb-12">
               <Link to="/blog" className="inline-flex items-center gap-2 text-slate-400 hover:text-primary font-bold text-xs uppercase tracking-widest transition-colors mb-8">
                <ArrowLeft className="h-4 w-4" /> Back to Articles
              </Link>
              
              <p className="text-2xl font-bold text-slate-500 italic leading-relaxed mb-12 border-l-4 border-primary pl-6 py-2">
                {blog.excerpt}
              </p>
            </div>

            <div className="prose prose-slate prose-lg max-w-none prose-headings:font-black prose-headings:tracking-tighter prose-headings:uppercase prose-p:leading-relaxed prose-p:text-slate-700">
              {blog.content.split('\n').map((para, i) => (
                para.trim() ? <p key={i}>{para}</p> : <br key={i} />
              ))}
            </div>
            
            <div className="mt-16 pt-12 border-t border-slate-100 flex flex-wrap justify-between items-center gap-6">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center font-black text-primary">
                    {(blog.authorName || 'Admin').charAt(0)}
                 </div>
                 <div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">Written by</p>
                    <p className="font-black text-slate-900">{blog.authorName || 'SANDS Admin'}</p>
                 </div>
              </div>
              
              <Button variant="outline" className="rounded-full flex gap-2 font-bold px-6">
                <Share2 className="h-4 w-4" /> Share Article
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
