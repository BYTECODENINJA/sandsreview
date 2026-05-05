import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ApiClient from "@/lib/apiClient";
import { BlogPost } from "@/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, User, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

export function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const blogs = await ApiClient.listBlogs(true);
        setPosts(
          blogs.sort(
            (a: BlogPost, b: BlogPost) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          ),
        );
      } catch (error) {
        console.error("Failed to fetch blogs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto py-16 px-4 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4 md:px-8">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tighter uppercase">
          Latest News & Updates
        </h1>
        <p className="text-muted-foreground text-lg font-medium">
          Stay informed about sand management, environmental policies, and
          community initiatives in Makueni.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed">
          <p className="text-muted-foreground font-bold uppercase tracking-widest">
            No blog posts found.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post, i) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="rounded-3xl overflow-hidden border-none shadow-md hover:shadow-xl transition-all h-full flex flex-col bg-white">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={
                      ApiClient.getAssetUrl(post.imageUrl) ||
                      "/logos/image1.jpg"
                    }
                    alt={post.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {/* <Badge className="absolute top-4 left-4 bg-secondary text-white border-none rounded-full px-4 py-1 font-black text-[10px] uppercase tracking-widest">
                    News
                  </Badge> */}
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-4 text-[10px] font-bold text-muted-foreground mb-2 uppercase tracking-widest">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />{" "}
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" /> {post.authorName || "Admin"}
                    </span>
                  </div>
                  <CardTitle className="text-xl font-black tracking-tight leading-tight hover:text-primary transition-colors cursor-pointer">
                    <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </CardContent>
                <CardFooter className="pt-4 border-t border-slate-50">
                  <Button
                    asChild
                    variant="ghost"
                    className="p-0 h-auto text-primary font-black uppercase tracking-widest text-[10px] hover:bg-transparent flex items-center gap-2"
                  >
                    <Link to={`/blog/${post.slug}`}>
                      Read More <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
