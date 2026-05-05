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
  MoreHorizontal,
  Plus,
  MapPin,
  Map as MapIcon,
  Image as ImageIcon,
  Calendar,
  User,
  Upload,
  X,
  ArrowLeft,
  Trash2,
  Search,
  CheckCircle2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ReactMapGl, { Marker, NavigationControl } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { useAdmin } from "@/lib/useAdmin";
import ApiClient from "@/lib/apiClient";
import { locationApi, County, Constituency, Ward } from "@/lib/locationApi";
import { SiteCondition } from "@/types";

/* ── form shape ────────────────────────────────────────────────────────────── */
interface SiteForm {
  name: string;
  description: string;
  condition: SiteCondition;
  county: string;
  constituency: string;
  ward: string;
  dateOpened: string;
  assignedOfficerId: string;
  imageFile: File | null;
  imagePreview: string;
  lat: number;
  lng: number;
}

const EMPTY_FORM: SiteForm = {
  name: "",
  description: "",
  condition: "safe",
  county: "",
  constituency: "",
  ward: "",
  dateOpened: new Date().toISOString().split("T")[0],
  assignedOfficerId: "",
  imageFile: null,
  imagePreview: "",
  lat: -1.8,
  lng: 37.625,
};

/* ─────────────────────────────────────────────────────────────────────────── */

function SearchableOfficerSelect({
  officers,
  value,
  onChange,
}: {
  officers: any[];
  value: string;
  onChange: (officerId: string) => void;
}) {
  const [query, setQuery] = useState("");
  const selectedOfficer = officers.find(
    (officer: any) => officer.uid === value || officer.id === value,
  );
  
  // Filter for only officers (not admins) if possible, and by query
  const filteredOfficers = officers
    .filter((o: any) => o.role === 'officer')
    .filter((officer: any) =>
      `${officer.name} ${officer.email}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    );

  return (
    <div className="space-y-3">
      <div className="relative group">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search for an officer by name or email..."
          className="h-12 pl-10 rounded-xl border-slate-200 focus:border-primary/50 transition-all shadow-sm"
        />
      </div>
      
      <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50/50 p-1 space-y-1">
        {filteredOfficers.map((officer) => (
          <button
            key={officer.uid || officer.id}
            type="button"
            onClick={() => {
              onChange(officer.uid || officer.id);
              setQuery("");
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all ${
              (officer.uid || officer.id) === value
                ? "bg-primary text-white shadow-md font-bold"
                : "hover:bg-white text-slate-600 hover:text-slate-900"
            }`}
          >
            <div className="flex flex-col items-start">
              <span>{officer.name}</span>
              <span className={`text-[10px] ${ (officer.uid || officer.id) === value ? "text-white/70" : "text-slate-400" }`}>
                {officer.email}
              </span>
            </div>
            {(officer.uid || officer.id) === value && <CheckCircle2 className="w-4 h-4" />}
          </button>
        ))}
        {filteredOfficers.length === 0 && (
          <div className="py-6 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
            No officers found
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminManageSites() {
  const { sites, users, loading, addSiteWithImage, updateSite, deleteSite } =
    useAdmin();
  const [filter, setFilter] = useState("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingSiteId, setEditingSiteId] = useState<string | null>(null);
  const [form, setForm] = useState<SiteForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [siteToDelete, setSiteToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || "";
  const officers = users.filter((user: any) => user.role === "officer");

  /* ── location dropdowns ── */
  const [counties, setCounties] = useState<County[]>([]);
  const [constituencies, setConstituencies] = useState<Constituency[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);

  useEffect(() => {
    locationApi.fetchCounties().then(setCounties);
  }, []);

  useEffect(() => {
    if (form.county) {
      locationApi.fetchConstituencies(form.county).then(setConstituencies);
      setForm((f) => ({ ...f, constituency: "", ward: "" }));
      setWards([]);
    }
  }, [form.county]);

  useEffect(() => {
    if (form.constituency) {
      locationApi.fetchWards(form.constituency).then(setWards);
      setForm((f) => ({ ...f, ward: "" }));
    }
  }, [form.constituency]);

  /* ── image handling ── */
  const fileInputRef = useRef<HTMLInputElement>(null);

  const applyImage = (file: File) => {
    const preview = URL.createObjectURL(file);
    setForm((f) => ({ ...f, imageFile: file, imagePreview: preview }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) applyImage(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) applyImage(file);
  }, []);

  /* ── derived location label ── */
  const locationLabel = [
    wards.find((w) => w.id === form.ward)?.name,
    constituencies.find((c) => c.id === form.constituency)?.name,
    counties.find((c) => c.id === form.county)?.name,
  ]
    .filter(Boolean)
    .join(", ");

  /* ── submit ── */
  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await addSiteWithImage(
        {
          name: form.name.trim(),
          location: locationLabel || form.ward || "Kenya",
          description: form.description.trim(),
          condition: form.condition,
          photoUrl: "",
          lat: form.lat,
          lng: form.lng,
          dateOpened: form.dateOpened,
          assignedOfficerId: form.assignedOfficerId || undefined,
        } as any,
        form.imageFile,
      );
      setForm(EMPTY_FORM);
      setIsAddOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingSiteId || !form.name.trim()) return;
    setSaving(true);
    try {
      await updateSite(
        editingSiteId,
        {
          name: form.name.trim(),
          location: locationLabel || form.ward || "Kenya",
          description: form.description.trim(),
          condition: form.condition,
          lat: form.lat,
          lng: form.lng,
          dateOpened: form.dateOpened,
          assignedOfficerId: form.assignedOfficerId || null,
        } as any,
        form.imageFile,
      );
      setIsEditOpen(false);
      setEditingSiteId(null);
      setForm(EMPTY_FORM);
    } finally {
      setSaving(false);
    }
  };

  /* ── filter ── */
  const filteredSites = sites; // Removed broken filtering logic

  /* ── render ── */
  return (
    <div className="space-y-6 animate-in fade-in zoom-in duration-500 mt-3">
      {/* ── controls row ── */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">
          Sandsite Inventory
        </h2>

        <Dialog
          open={isAddOpen}
          onOpenChange={(o) => {
            setIsAddOpen(o);
            if (!o) setForm(EMPTY_FORM);
          }}
        >
          <DialogTrigger asChild>
            <Button
              onClick={() => setIsAddOpen(true)}
              className="rounded-xl shadow-lg hover:shadow-xl transition-all shadow-primary/20 flex gap-2"
            >
              <Plus className="w-4 h-4" /> Register Sandsite
            </Button>
          </DialogTrigger>

          {/* ── register dialog ── */}
          <DialogContent className="!max-w-[98vw] !w-[98vw] !h-[96vh] !max-h-[96vh] overflow-hidden flex flex-col rounded-[2.5rem] p-0 border-none shadow-2xl bg-white !fixed !top-1/2 !left-1/2 !-translate-x-1/2 !-translate-y-1/2">
            {/* sticky header */}
            <div className="flex items-center gap-6 px-12 py-8 border-b border-slate-100 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsAddOpen(false)}
                className="rounded-full hover:bg-slate-100 h-12 w-12"
              >
                <ArrowLeft className="w-6 h-6 text-slate-600" />
              </Button>
              <DialogHeader className="flex-1 text-left">
                <DialogTitle className="text-3xl font-black flex items-center gap-4 tracking-tighter uppercase">
                  <MapPin className="w-8 h-8 text-primary" /> Register New
                  Sandsite
                </DialogTitle>
              </DialogHeader>
            </div>

            <div className="flex-1 overflow-y-auto px-16 py-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">
                {/* ── LEFT column ── */}
                <div className="lg:col-span-5 space-y-12">
                  {/* Site Name */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                      Site Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="site-name"
                      placeholder="e.g. Athi River Site C"
                      value={form.name}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, name: e.target.value }))
                      }
                      className="rounded-xl h-13 text-lg border-slate-200"
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                      Description
                    </Label>
                    <Textarea
                      id="site-description"
                      placeholder="Brief description of site operations, conditions, or notes…"
                      value={form.description}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, description: e.target.value }))
                      }
                      className="rounded-xl resize-none min-h-[90px] text-sm border-slate-200"
                    />
                  </div>

                  {/* Location selectors */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        County
                      </Label>
                      <select
                        className="flex h-13 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-4 py-2 text-sm font-semibold focus:border-primary/50 focus:ring-0 transition-all outline-none"
                        value={form.county}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, county: e.target.value }))
                        }
                      >
                        <option value="">Select County</option>
                        {counties.map((o: any) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        Constituency
                      </Label>
                      <select
                        className="flex h-13 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-4 py-2 text-sm font-semibold focus:border-primary/50 focus:ring-0 transition-all outline-none disabled:opacity-30"
                        value={form.constituency}
                        disabled={!form.county}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            constituency: e.target.value,
                          }))
                        }
                      >
                        <option value="">Select Constituency</option>
                        {constituencies.map((o: any) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2 space-y-2">
                      <Label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        Ward
                      </Label>
                      <select
                        className="flex h-13 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-4 py-2 text-sm font-semibold focus:border-primary/50 focus:ring-0 transition-all outline-none disabled:opacity-30"
                        value={form.ward}
                        disabled={!form.constituency}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, ward: e.target.value }))
                        }
                      >
                        <option value="">Select Ward</option>
                        {wards.map((o: any) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Form fields grid */}
                  <div className="space-y-4">
                    {/* Physical Condition (Full Width) */}
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide text-xs">
                        Physical Condition
                      </Label>
                      <select
                        id="site-condition"
                        className="flex h-12 w-full rounded-xl border border-input bg-background px-3 text-sm ring-offset-background"
                        value={form.condition}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            condition: e.target.value as any,
                          }))
                        }
                      >
                        <option value="safe">Safe (No issues)</option>
                        <option value="risky">Risky (Needs attention)</option>
                        <option value="illegal">
                          Illegal (Banned operations)
                        </option>
                      </select>
                    </div>

                    {/* Date & Officer Group */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1 text-xs">
                          <Calendar className="w-3.5 h-3.5" /> Date Opened
                        </Label>
                        <Input
                          id="site-date"
                          type="date"
                          value={form.dateOpened}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              dateOpened: e.target.value,
                            }))
                          }
                          className="rounded-xl h-12 text-sm border-slate-200"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1 text-xs">
                          <User className="w-3.5 h-3.5" /> Managing Officer
                        </Label>
                        <SearchableOfficerSelect
                          officers={officers}
                          value={form.assignedOfficerId}
                          onChange={(officerId) =>
                            setForm((f) => ({
                              ...f,
                              assignedOfficerId: officerId,
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Image Upload */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" /> Site Cover Image
                    </Label>
                    <label htmlFor="add-image-upload" className="block">
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                        className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all
                        ${
                          form.imagePreview
                            ? "border-primary/40"
                            : "border-slate-200 hover:border-primary/50 hover:bg-primary/5"
                        } overflow-hidden`}
                      >
                        {form.imagePreview ? (
                          <div className="relative h-36">
                            <img
                              src={form.imagePreview}
                              className="w-full h-full object-cover"
                              alt="site cover"
                            />
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                              <p className="text-white font-semibold text-sm">
                                Click to change
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setForm((f) => ({
                                  ...f,
                                  imageFile: null,
                                  imagePreview: "",
                                }));
                              }}
                              className="absolute top-2 right-2 bg-black/60 rounded-full p-1 hover:bg-black/80 z-10"
                            >
                              <X className="w-3.5 h-3.5 text-white" />
                            </button>
                          </div>
                        ) : (
                          <div className="h-28 flex flex-col items-center justify-center gap-2 text-slate-400">
                            <Upload className="w-6 h-6" />
                            <p className="text-sm">
                              <span className="font-semibold text-slate-600">
                                Drop or click
                              </span>{" "}
                              to upload image
                            </p>
                          </div>
                        )}
                      </div>
                    </label>
                    <input
                      id="add-image-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </div>
                </div>

                {/* ── RIGHT column – Map ── */}
                <div className="md:col-span-7 space-y-6">
                  <Label className="flex items-center gap-2 text-sm font-semibold text-slate-600 uppercase tracking-wide">
                    <MapIcon className="w-5 h-5 text-primary" /> Pin Site
                    Location
                  </Label>
                  {MAPBOX_TOKEN ? (
                    <div className="h-[420px] w-full rounded-2xl overflow-hidden border-2 border-slate-100 shadow-inner">
                      <ReactMapGl
                        mapboxAccessToken={MAPBOX_TOKEN}
                        initialViewState={{
                          longitude: 37.625,
                          latitude: -1.8,
                          zoom: 8,
                        }}
                        mapStyle="mapbox://styles/mapbox/streets-v12"
                        onClick={(e) =>
                          setForm((f) => ({
                            ...f,
                            lat: e.lngLat.lat,
                            lng: e.lngLat.lng,
                          }))
                        }
                      >
                        <NavigationControl />
                        <Marker
                          longitude={form.lng}
                          latitude={form.lat}
                          color="#facc15"
                        />
                      </ReactMapGl>
                    </div>
                  ) : (
                    <div className="h-[420px] w-full rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-3 text-slate-400">
                      <MapIcon className="w-10 h-10 text-slate-300" />
                      <p className="text-sm font-semibold text-slate-500">
                        Map unavailable
                      </p>
                      <p className="text-xs text-center px-8">
                        Add a{" "}
                        <code className="bg-slate-100 px-1 rounded">
                          VITE_MAPBOX_TOKEN
                        </code>{" "}
                        to your{" "}
                        <code className="bg-slate-100 px-1 rounded">.env</code>{" "}
                        file to enable the interactive map.
                      </p>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground text-center">
                    Click on the map to drop the pin, or enter coordinates
                    manually.
                  </p>

                  {/* Coordinates display */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-500 uppercase tracking-wide">
                        Latitude
                      </Label>
                      <Input
                        value={form.lat.toFixed(6)}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            lat: parseFloat(e.target.value) || f.lat,
                          }))
                        }
                        className="rounded-xl h-10 text-sm bg-slate-50 border-slate-200 font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-500 uppercase tracking-wide">
                        Longitude
                      </Label>
                      <Input
                        value={form.lng.toFixed(6)}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            lng: parseFloat(e.target.value) || f.lng,
                          }))
                        }
                        className="rounded-xl h-10 text-sm bg-slate-50 border-slate-200 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* sticky footer */}
            <div className="bg-white/90 backdrop-blur-xl border-t border-slate-100 px-8 py-5 flex justify-end gap-3">
              <Button
                variant="ghost"
                onClick={() => setIsAddOpen(false)}
                className="rounded-xl h-11 px-6"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving || !form.name.trim()}
                className="rounded-xl font-bold px-10 h-11 shadow-lg"
              >
                {saving ? "Saving…" : "Save Sandsite"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* ── edit dialog ── */}
        <Dialog
          open={isEditOpen}
          onOpenChange={(o) => {
            setIsEditOpen(o);
            if (!o) {
              setForm(EMPTY_FORM);
              setEditingSiteId(null);
            }
          }}
        >
          <DialogContent className="!max-w-[98vw] !w-[98vw] !h-[96vh] !max-h-[96vh] overflow-hidden flex flex-col rounded-[2.5rem] p-0 border-none shadow-2xl bg-white !fixed !top-1/2 !left-1/2 !-translate-x-1/2 !-translate-y-1/2">
            {/* sticky header */}
            <div className="flex items-center gap-6 px-12 py-8 border-b border-slate-100 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsEditOpen(false)}
                className="rounded-full hover:bg-slate-100 h-12 w-12"
              >
                <ArrowLeft className="w-6 h-6 text-slate-600" />
              </Button>
              <DialogHeader className="flex-1 text-left">
                <DialogTitle className="text-3xl font-black flex items-center gap-4 tracking-tighter uppercase">
                  <MapPin className="w-8 h-8 text-primary" /> Edit Sandsite
                </DialogTitle>
              </DialogHeader>
              <Button
                variant="ghost"
                className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl gap-3 font-bold uppercase tracking-widest text-xs px-6 h-12"
                onClick={() => {
                  const site = sites.find((s) => s.id === editingSiteId);
                  if (site) {
                    setSiteToDelete({ id: site.id, name: site.name });
                  }
                }}
              >
                <Trash2 className="w-5 h-5" /> Delete Site
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto px-16 py-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">
                {/* ── LEFT column ── */}
                <div className="lg:col-span-5 space-y-12">
                  {/* Site Name */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                      Site Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="edit-site-name"
                      placeholder="e.g. Athi River Site C"
                      value={form.name}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, name: e.target.value }))
                      }
                      className="rounded-xl h-13 text-lg border-slate-200"
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                      Description
                    </Label>
                    <Textarea
                      id="edit-site-description"
                      placeholder="Brief description of site operations, conditions, or notes…"
                      value={form.description}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, description: e.target.value }))
                      }
                      className="rounded-xl resize-none min-h-[90px] text-sm border-slate-200"
                    />
                  </div>

                  {/* Location selectors */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        County
                      </Label>
                      <select
                        className="flex h-13 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-4 py-2 text-sm font-semibold focus:border-primary/50 focus:ring-0 transition-all outline-none"
                        value={form.county}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, county: e.target.value }))
                        }
                      >
                        <option value="">Select County</option>
                        {counties.map((o: any) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        Constituency
                      </Label>
                      <select
                        className="flex h-13 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-4 py-2 text-sm font-semibold focus:border-primary/50 focus:ring-0 transition-all outline-none disabled:opacity-30"
                        value={form.constituency}
                        disabled={!form.county}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            constituency: e.target.value,
                          }))
                        }
                      >
                        <option value="">Select Constituency</option>
                        {constituencies.map((o: any) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2 space-y-2">
                      <Label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        Ward
                      </Label>
                      <select
                        className="flex h-13 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-4 py-2 text-sm font-semibold focus:border-primary/50 focus:ring-0 transition-all outline-none disabled:opacity-30"
                        value={form.ward}
                        disabled={!form.constituency}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, ward: e.target.value }))
                        }
                      >
                        <option value="">Select Ward</option>
                        {wards.map((o: any) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Form fields grid */}
                  <div className="space-y-4">
                    {/* Physical Condition (Full Width) */}
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide text-xs">
                        Physical Condition
                      </Label>
                      <select
                        id="edit-site-condition"
                        className="flex h-12 w-full rounded-xl border border-input bg-background px-3 text-sm ring-offset-background"
                        value={form.condition}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            condition: e.target.value as any,
                          }))
                        }
                      >
                        <option value="safe">Safe (No issues)</option>
                        <option value="risky">Risky (Needs attention)</option>
                        <option value="illegal">
                          Illegal (Banned operations)
                        </option>
                      </select>
                    </div>

                    {/* Date & Officer Group */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1 text-xs">
                          <Calendar className="w-3.5 h-3.5" /> Date Opened
                        </Label>
                        <Input
                          id="edit-site-date"
                          type="date"
                          value={form.dateOpened}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              dateOpened: e.target.value,
                            }))
                          }
                          className="rounded-xl h-12 text-sm border-slate-200"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1 text-xs">
                          <User className="w-3.5 h-3.5" /> Managing Officer
                        </Label>
                        <SearchableOfficerSelect
                          officers={officers}
                          value={form.assignedOfficerId}
                          onChange={(officerId) =>
                            setForm((f) => ({
                              ...f,
                              assignedOfficerId: officerId,
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Image Upload */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" /> Site Cover Image
                    </Label>
                    <label htmlFor="edit-image-upload" className="block">
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                        className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all
                          ${
                            form.imagePreview
                              ? "border-primary/40"
                              : "border-slate-200 hover:border-primary/50 hover:bg-primary/5"
                          } overflow-hidden`}
                      >
                        {form.imagePreview ? (
                          <div className="relative h-36">
                            <img
                              src={form.imagePreview}
                              className="w-full h-full object-cover"
                              alt="site cover"
                            />
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                              <p className="text-white font-semibold text-sm">
                                Click to change
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setForm((f) => ({
                                  ...f,
                                  imageFile: null,
                                  imagePreview: "",
                                }));
                              }}
                              className="absolute top-2 right-2 bg-black/60 rounded-full p-1 hover:bg-black/80 z-10"
                            >
                              <X className="w-3.5 h-3.5 text-white" />
                            </button>
                          </div>
                        ) : (
                          <div className="h-28 flex flex-col items-center justify-center gap-2 text-slate-400">
                            <Upload className="w-6 h-6" />
                            <p className="text-sm">
                              <span className="font-semibold text-slate-600">
                                Drop or click
                              </span>{" "}
                              to upload image
                            </p>
                          </div>
                        )}
                      </div>
                    </label>
                    <input
                      id="edit-image-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </div>
                </div>

                {/* ── RIGHT column – Map ── */}
                <div className="md:col-span-7 space-y-6">
                  <Label className="flex items-center gap-2 text-sm font-semibold text-slate-600 uppercase tracking-wide">
                    <MapIcon className="w-5 h-5 text-primary" /> Pin Site
                    Location
                  </Label>
                  {MAPBOX_TOKEN ? (
                    <div className="h-[420px] w-full rounded-2xl overflow-hidden border-2 border-slate-100 shadow-inner">
                      <ReactMapGl
                        mapboxAccessToken={MAPBOX_TOKEN}
                        initialViewState={{
                          longitude: form.lng,
                          latitude: form.lat,
                          zoom: 8,
                        }}
                        mapStyle="mapbox://styles/mapbox/streets-v12"
                        onClick={(e) =>
                          setForm((f) => ({
                            ...f,
                            lat: e.lngLat.lat,
                            lng: e.lngLat.lng,
                          }))
                        }
                      >
                        <NavigationControl />
                        <Marker
                          longitude={form.lng}
                          latitude={form.lat}
                          color="#facc15"
                        />
                      </ReactMapGl>
                    </div>
                  ) : (
                    <div className="h-[420px] w-full rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-3 text-slate-400">
                      <MapIcon className="w-10 h-10 text-slate-300" />
                      <p className="text-sm font-semibold text-slate-500">
                        Map unavailable
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-500 uppercase tracking-wide">
                        Latitude
                      </Label>
                      <Input
                        value={form.lat.toFixed(6)}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            lat: parseFloat(e.target.value) || f.lat,
                          }))
                        }
                        className="rounded-xl h-10 text-sm bg-slate-50 border-slate-200 font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-slate-500 uppercase tracking-wide">
                        Longitude
                      </Label>
                      <Input
                        value={form.lng.toFixed(6)}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            lng: parseFloat(e.target.value) || f.lng,
                          }))
                        }
                        className="rounded-xl h-10 text-sm bg-slate-50 border-slate-200 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* sticky footer */}
            <div className="bg-white/90 backdrop-blur-xl border-t border-slate-100 px-8 py-5 flex justify-end gap-3">
              <Button
                variant="ghost"
                onClick={() => setIsEditOpen(false)}
                className="rounded-xl h-11 px-6"
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpdate}
                disabled={saving || !form.name.trim()}
                className="rounded-xl font-bold px-10 h-11 shadow-lg bg-primary hover:bg-primary/90 text-white"
              >
                {saving ? "Updating…" : "Update Sandsite"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* ── table ── */}
      <Card className="rounded-3xl border-none shadow-sm bg-white/60 backdrop-blur-xl overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow className="border-b-slate-100">
              <TableHead>Site Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Managing Officer</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Condition</TableHead>
              <TableHead>Status Control</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence>
              {filteredSites.map((site, i) => (
                <motion.tr
                  key={site.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b-slate-50 hover:bg-slate-50/50"
                >
                  <TableCell className="font-semibold">{site.name}</TableCell>
                  <TableCell className="text-muted-foreground whitespace-nowrap">
                    {site.location}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-slate-400" />
                      <span className="text-sm">
                        {site.assignedOfficer?.name || "Unassigned"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(site.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={`${
                        site.condition === "safe"
                          ? "bg-teal-100 text-teal-700"
                          : site.condition === "risky"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-red-100 text-red-700"
                      } rounded-lg border-none`}
                    >
                      {site.condition.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant={site.status === "ACTIVE" ? "default" : "ghost"}
                        onClick={() => updateSite(site.id, { status: "ACTIVE" })}
                        className={`h-7 px-2 text-[9px] font-black uppercase tracking-widest rounded-lg ${
                          site.status === "ACTIVE"
                            ? "bg-green-600 hover:bg-green-700"
                            : "text-slate-400 hover:bg-slate-100"
                        }`}
                      >
                        Active
                      </Button>
                      <Button
                        size="sm"
                        variant={site.status === "CLOSED" ? "default" : "ghost"}
                        onClick={() => updateSite(site.id, { status: "CLOSED" })}
                        className={`h-7 px-2 text-[9px] font-black uppercase tracking-widest rounded-lg ${
                          site.status === "CLOSED"
                            ? "bg-red-600 hover:bg-red-700"
                            : "text-slate-400 hover:bg-slate-100"
                        }`}
                      >
                        Closed
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 rounded-full hover:bg-slate-100"
                      onClick={() => {
                        setEditingSiteId(site.id);
                        setForm({
                          name: site.name,
                          description: site.description || "",
                          condition: site.condition as any,
                          county: "", // We might need to parse these if available, but for now just basic info
                          constituency: "",
                          ward: "",
                          dateOpened: (site.createdAt && !isNaN(new Date(site.createdAt).getTime()))
                            ? new Date(site.createdAt).toISOString().split("T")[0]
                            : new Date().toISOString().split("T")[0],
                          assignedOfficerId:
                            site.assignedOfficerId ||
                            (site.assignedOfficer as any)?.id ||
                            "",
                          imageFile: null,
                          imagePreview: ApiClient.getAssetUrl(site.photoUrl),
                          lat: site.lat || -1.8,
                          lng: site.lng || 37.625,
                        });
                        setIsEditOpen(true);
                      }}
                    >
                      <MoreHorizontal className="h-5 w-5 text-slate-500" />
                    </Button>
                  </TableCell>
                </motion.tr>
              ))}
            </AnimatePresence>
            {!loading && filteredSites.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-12 text-muted-foreground"
                >
                  <div className="flex flex-col items-center gap-3">
                    <MapPin className="w-10 h-10 text-slate-300" />
                    <p>No sites found matching criteria.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!siteToDelete}
        onOpenChange={(open) => {
          if (!open) setSiteToDelete(null);
        }}
      >
        <AlertDialogContent className="rounded-3xl border-none shadow-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black">
              Delete Sandsite?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-600 text-base leading-relaxed">
              This will permanently delete{" "}
              <span className="font-bold text-slate-900">
                "{siteToDelete?.name}"
              </span>{" "}
              and all reports associated with it. This action is irreversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3 mt-6">
            <AlertDialogCancel
              className="rounded-2xl border-slate-200 hover:bg-slate-50"
              disabled={deleting}
            >
              Keep Site
            </AlertDialogCancel>
            <AlertDialogAction
              className="rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold px-8 shadow-lg shadow-red-200"
              disabled={deleting}
              onClick={async (e) => {
                e.preventDefault();
                if (!siteToDelete) return;
                setDeleting(true);
                try {
                  await deleteSite(siteToDelete.id);
                  setSiteToDelete(null);
                  setIsEditOpen(false);
                } finally {
                  setDeleting(false);
                }
              }}
            >
              {deleting ? "Deleting..." : "Yes, Delete Site"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
