import React, { useState, useEffect, useRef, useCallback } from "react";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "motion/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Eye,
  Edit,
  Trash2,
  Plus,
  BookOpen,
  Globe,
  Lock,
  ImageIcon,
  Upload,
  X,
  CalendarIcon,
  User,
  Type,
  AlignLeft,
} from "lucide-react";
import { useAdmin } from "@/lib/useAdmin";
import { BlogPost } from "@/types";
import ApiClient from "@/lib/apiClient";
import { toast } from "sonner";

/* ── helpers ──────────────────────────────────────────────────────────────── */

interface ArticleForm {
  title: string;
  excerpt: string;
  content: string;
  authorName: string;
  imageFile: File | null;
  imagePreview: string;
  status: "DRAFT" | "PUBLISHED";
}

const EMPTY_FORM: ArticleForm = {
  title: "",
  excerpt: "",
  content: "",
  authorName: "",
  imageFile: null,
  imagePreview: "",
  status: "DRAFT",
};

/* ─────────────────────────────────────────────────────────────────────────── */

export function AdminManageBlogs() {
  const { blogs, addBlog, updateBlog, deleteBlog } = useAdmin();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [form, setForm] = useState<ArticleForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleEdit = (blog: BlogPost) => {
    setEditingBlog(blog);
    setForm({
      title: blog.title,
      excerpt: blog.excerpt,
      content: blog.content,
      authorName: blog.authorName || "",
      imageFile: null,
      imagePreview: blog.imageUrl ? ApiClient.getAssetUrl(blog.imageUrl) : "",
      status: blog.status,
    });
    setIsAddOpen(true);
  };

  const togglePublish = (id: string) => {
    const blog = blogs.find((b) => b.id === id);
    if (blog) {
      const newStatus = blog.status === "DRAFT" ? "PUBLISHED" : "DRAFT";
      updateBlog(id, { status: newStatus });
    }
  };

  /* ── image handling ──────────────────────────────────────────────────── */
  const handleImageDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) applyImage(file);
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) applyImage(file);
  };

  const applyImage = (file: File) => {
    const preview = URL.createObjectURL(file);
    setForm((f) => ({ ...f, imageFile: file, imagePreview: preview }));
  };

  /* ── submit ──────────────────────────────────────────────────────────── */
  const handleSubmit = async (publish: boolean) => {
    if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) {
      toast.error(
        "Please fill in all required fields (Title, Excerpt, and Body)",
      );
      return;
    }
    setSaving(true);
    try {
      const blogData: any = {
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        content: form.content.trim(),
        authorName: form.authorName.trim() || "Admin",
        status: publish ? ("PUBLISHED" as const) : ("DRAFT" as const),
      };

      // If we are editing and NOT uploading a new image, keep the old one URL in the JSON body
      // If we ARE uploading a new image, the backend will handle the URL update from req.file
      if (editingBlog && !form.imageFile) {
        blogData.imageUrl = form.imagePreview ? editingBlog.imageUrl : "";
      }

      if (editingBlog) {
        await updateBlog(editingBlog.id, blogData, form.imageFile);
      } else {
        await addBlog(blogData, form.imageFile);
      }
      setForm(EMPTY_FORM);
      setEditingBlog(null);
      setIsAddOpen(false);
    } finally {
      setSaving(false);
    }
  };

  /* ── render ──────────────────────────────────────────────────────────── */
  return (
    <div className="space-y-6 animate-in fade-in duration-500 mt-3">
      {/* ── header ── */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">News &amp; Announcements</h2>

        <Dialog
          open={isAddOpen}
          onOpenChange={(o) => {
            setIsAddOpen(o);
            if (!o) {
              setForm(EMPTY_FORM);
              setEditingBlog(null);
            }
          }}
        >
          <DialogTrigger asChild>
            <Button
              onClick={() => setIsAddOpen(true)}
              className="rounded-xl shadow-primary/20 shadow-lg flex gap-2 h-11 px-6"
            >
              <Plus className="w-4 h-4" /> Compose Article
            </Button>
          </DialogTrigger>

          {/* ── compose dialog ── */}
          <DialogContent className="max-w-3xl sm:max-w-3xl rounded-3xl max-h-[92vh] overflow-y-auto p-0">
            <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-xl border-b border-slate-100 px-8 py-5 rounded-t-3xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-primary" />{" "}
                  {editingBlog ? "Edit Article" : "Compose Article"}
                </DialogTitle>
              </DialogHeader>
            </div>

            <div className="px-8 py-6 space-y-7">
              {/* Cover Image Upload */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> Cover Image
                </Label>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleImageDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all
                    ${
                      form.imagePreview
                        ? "border-primary/40"
                        : "border-slate-200 hover:border-primary/50 hover:bg-primary/5"
                    } overflow-hidden`}
                >
                  {form.imagePreview ? (
                    <div className="relative h-52">
                      <img
                        src={form.imagePreview}
                        alt="cover preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <p className="text-white font-semibold text-sm">
                          Click to change
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setForm((f) => ({
                            ...f,
                            imageFile: null,
                            imagePreview: "",
                          }));
                        }}
                        className="absolute top-3 right-3 bg-black/60 rounded-full p-1 hover:bg-black/80 transition-colors"
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ) : (
                    <div className="h-40 flex flex-col items-center justify-center gap-3 text-slate-400">
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
                        <Upload className="w-6 h-6 text-slate-400" />
                      </div>
                      <div className="text-center">
                        <p className="font-semibold text-slate-600 text-sm">
                          Drop image here or click to upload
                        </p>
                        <p className="text-xs mt-1">
                          PNG, JPG, WEBP — recommended 1200×630px
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </div>

              {/* Title */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-2">
                  <Type className="w-4 h-4" /> Title{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="blog-title"
                  placeholder="Enter a compelling headline…"
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  className="rounded-xl font-bold text-xl h-14 border-slate-200"
                />
              </div>

              {/* Author Name */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-2">
                  <User className="w-4 h-4" /> Author Name
                </Label>
                <Input
                  id="blog-author"
                  placeholder="e.g. SANDS Editorial Team"
                  value={form.authorName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, authorName: e.target.value }))
                  }
                  className="rounded-xl h-12 text-base border-slate-200"
                />
              </div>

              {/* Excerpt */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-2">
                  <AlignLeft className="w-4 h-4" /> Excerpt{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="blog-excerpt"
                  placeholder="A brief 1–2 sentence summary shown in listing cards…"
                  value={form.excerpt}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, excerpt: e.target.value }))
                  }
                  className="rounded-xl resize-none min-h-[80px] text-base border-slate-200"
                />
              </div>

              {/* Body */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Article Body{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="blog-body"
                  placeholder="Write the full article content here. You can use **Markdown** for formatting."
                  value={form.content}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, content: e.target.value }))
                  }
                  className="rounded-xl resize-none min-h-[260px] font-mono text-sm border-slate-200 leading-relaxed"
                />
              </div>
            </div>

            {/* Footer actions */}
            <div className="sticky bottom-0 bg-white/90 backdrop-blur-xl border-t border-slate-100 px-8 py-5 flex justify-end gap-3 rounded-b-3xl">
              <Button
                variant="ghost"
                onClick={() => handleSubmit(false)}
                disabled={saving || !form.title.trim()}
                className="rounded-xl h-11 px-6 text-base"
              >
                Save as Draft
              </Button>
              <Button
                onClick={() => handleSubmit(true)}
                disabled={saving || !form.title.trim()}
                className="rounded-xl shadow-lg px-8 h-11 text-base font-bold"
              >
                {saving ? "Publishing…" : "Publish Now"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* ── table ── */}
      <Card className="rounded-3xl border-none shadow-sm bg-white/60 backdrop-blur-xl overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow>
              <TableHead>Article</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence>
              {blogs.map((blog, i) => {
                return (
                  <motion.tr
                    key={blog.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b-slate-50 hover:bg-slate-50/50"
                  >
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-16 bg-slate-200 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                          {blog.imageUrl ? (
                            <img
                              src={ApiClient.getAssetUrl(blog.imageUrl)}
                              className="h-full w-full object-cover"
                              alt="cover"
                            />
                          ) : (
                            <ImageIcon className="text-slate-400 w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <div className="font-semibold line-clamp-1">
                            {blog.title}
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {blog.excerpt}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="font-medium text-slate-700">
                        {blog.authorName || "Admin"}
                      </div>
                    </TableCell>
                    <TableCell>
                      {blog.status === "PUBLISHED" ? (
                        <Badge className="bg-green-100 text-green-700 border-none flex w-max gap-1 items-center px-3 py-1 rounded-full">
                          <Globe className="w-3 h-3" /> Published
                        </Badge>
                      ) : (
                        <Badge className="bg-slate-100 text-slate-700 border-none flex w-max gap-1 items-center px-3 py-1 rounded-full">
                          <Lock className="w-3 h-3" /> Draft
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {blog.publishedAt
                        ? new Date(blog.publishedAt).toLocaleDateString()
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-xl h-8 text-blue-600 hover:bg-blue-50"
                          title={
                            blog.status === "PUBLISHED"
                              ? "Unpublish"
                              : "Publish"
                          }
                          onClick={() => togglePublish(blog.id)}
                        >
                          {blog.status === "PUBLISHED" ? (
                            <Lock className="w-4 h-4" />
                          ) : (
                            <Globe className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-xl h-8 text-slate-600 hover:bg-slate-100"
                          onClick={() => handleEdit(blog)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-xl h-8 text-red-600 hover:bg-red-50"
                          onClick={() => deleteBlog(blog.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
            {blogs.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-12 text-muted-foreground"
                >
                  <div className="flex flex-col items-center gap-3">
                    <BookOpen className="w-10 h-10 text-slate-300" />
                    <p>No articles yet. Compose your first one!</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
