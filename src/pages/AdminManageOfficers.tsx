import React, { useState } from "react";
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
import { motion, AnimatePresence } from "motion/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Mail,
  Phone,
  MapPin,
  Eye,
  ShieldAlert,
  Key,
  Trash2,
  Plus,
  Search,
} from "lucide-react";
import { useAdmin } from "@/lib/useAdmin";
import { toast } from "sonner";

interface OfficerFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  assignedLocation: string;
  assignedSiteId: string;
}

const EMPTY_FORM: OfficerFormData = {
  name: "",
  email: "",
  phone: "",
  password: "",
  assignedLocation: "",
  assignedSiteId: "",
};

function SearchableSiteSelect({
  sites,
  value,
  onChange,
  placeholder = "Search and assign a site",
}: {
  sites: any[];
  value: string;
  onChange: (siteId: string) => void | Promise<void>;
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const selectedSite = sites.find((site: any) => site.id === value);
  const filteredSites = sites.filter((site: any) =>
    `${site.name} ${site.location || ""}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium shadow-sm hover:bg-slate-50"
      >
        {selectedSite ? (
          <span>
            {selectedSite.name}
            <span className="ml-2 text-xs font-normal text-slate-400">
              {selectedSite.location}
            </span>
          </span>
        ) : (
          <span className="text-slate-400">{placeholder}</span>
        )}
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="relative border-b border-slate-100">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by site or location..."
              className="h-11 rounded-none border-none pl-9 shadow-none focus-visible:ring-0"
              autoFocus
            />
          </div>
          <div className="max-h-56 overflow-y-auto p-1">
            <button
              type="button"
              onClick={async () => {
                await onChange("");
                setOpen(false);
                setQuery("");
              }}
              className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-500 hover:bg-slate-50"
            >
              Not assigned
            </button>
            {filteredSites.map((site: any) => (
              <button
                type="button"
                key={site.id}
                onClick={async () => {
                  await onChange(site.id);
                  setOpen(false);
                  setQuery("");
                }}
                className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-slate-50"
              >
                <div className="font-semibold text-slate-800">{site.name}</div>
                <div className="text-xs text-slate-400">{site.location}</div>
              </button>
            ))}
            {filteredSites.length === 0 && (
              <div className="px-3 py-8 text-center text-xs font-bold uppercase tracking-widest text-slate-400">
                No sites found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminManageOfficers() {
  const { users, sites, addOfficer, deleteOfficer, toggleOfficerStatus, updateOfficerAssignment } = useAdmin();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [form, setForm] = useState<OfficerFormData>(EMPTY_FORM);
  const [autoGenPassword, setAutoGenPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [selectedOfficer, setSelectedOfficer] = useState<any>(null);

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to permanently delete this officer? This action cannot be undone.")) {
      await deleteOfficer(id);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    const action = currentStatus ? "deactivate" : "activate";
    if (window.confirm(`Are you sure you want to ${action} this officer?`)) {
      await toggleOfficerStatus(id, currentStatus);
    }
  };

  // Filter officers
  const officers = users.filter(
    (u: any) => u.role === "officer"
  );

  // Generate password
  const generatePassword = () => {
    const chars =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let p = "";
    for (let i = 0; i < 12; i++) {
      p += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setAutoGenPassword(p);
    setForm((f) => ({ ...f, password: p }));
  };

  // Add officer
  const handleAddOfficer = async () => {
    if (!form.name || !form.email || !form.password) {
      toast.error("Please fill in required fields");
      return;
    }

    setIsSaving(true);
    try {
      await addOfficer({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
        assignedLocation: form.assignedLocation || undefined,
        assignedSiteId: form.assignedSiteId || undefined,
      });

      toast.success("Officer added successfully");

      setForm(EMPTY_FORM);
      setAutoGenPassword("");
      setIsAddOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to add officer");
    } finally {
      setIsSaving(false);
    }
  };

  // Resolve site name
  const getSiteName = (siteId: string) => {
    const site = sites.find((s: any) => s.id === siteId);
    return site ? site.name : "Not Assigned";
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Staff Members</h2>

        <Dialog
          open={isAddOpen}
          onOpenChange={(o) => {
            setIsAddOpen(o);
            if (!o) {
              setForm(EMPTY_FORM);
              setAutoGenPassword("");
            }
          }}
        >
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                generatePassword();
                setIsAddOpen(true);
              }}
              className="flex gap-2"
            >
              <Plus className="w-4 h-4" /> Add Officer
            </Button>
          </DialogTrigger>

          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Commission New Officer</DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div>
                <Label>Full Name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                />
              </div>

              <div>
                <Label>Email *</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                />
              </div>

              <div>
                <Label>Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                />
              </div>

              <div>
                <Label>Password *</Label>
                <Input value={autoGenPassword} readOnly />
                <Button variant="link" onClick={generatePassword}>
                  Regenerate
                </Button>
              </div>

              <div>
                <Label>Site</Label>
                <SearchableSiteSelect
                  sites={sites}
                  value={form.assignedSiteId}
                  onChange={(siteId) => setForm({ ...form, assignedSiteId: siteId })}
                />
              </div>

              <div>
                <Label>Location</Label>
                <Input
                  value={form.assignedLocation}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      assignedLocation: e.target.value,
                    })
                  }
                />
              </div>

              <Button onClick={handleAddOfficer} disabled={isSaving}>
                {isSaving ? "Saving..." : "Deploy Officer"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* TABLE */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Officer</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Site</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>

          <TableBody>
            <AnimatePresence>
              {officers.map((officer: any, i: number) => (
                <motion.tr
                  key={officer.uid}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <TableCell className="font-semibold">{officer.name}</TableCell>

                  <TableCell>
                    <div className="text-sm font-medium">{officer.email}</div>
                    <div className="text-xs text-slate-500">{officer.phone || "—"}</div>
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline" className="rounded-md">
                      {getSiteName(officer.assignedSiteId)}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <Button variant="outline" onClick={() => setSelectedOfficer(officer)}>
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </Button>
                  </TableCell>
                </motion.tr>
              ))}
            </AnimatePresence>

            {officers.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10 text-slate-400">
                  No officers found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* SINGLE SHARED DIALOG FOR OFFICER DETAILS */}
      <Dialog open={!!selectedOfficer} onOpenChange={(open) => !open && setSelectedOfficer(null)}>
        <DialogContent className="sm:max-w-[500px] rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
          {selectedOfficer && (
            <>
              <DialogHeader className="bg-slate-900 text-white p-8 pb-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -mr-16 -mt-16" />
                <DialogTitle className="text-3xl font-black mb-2 relative z-10 flex items-center justify-between">
                  {selectedOfficer.name}
                  <Badge className={`${selectedOfficer.isActive ? 'bg-green-500' : 'bg-red-500'} text-xs uppercase tracking-tighter`}>
                    {selectedOfficer.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </DialogTitle>
                <p className="text-slate-400 text-sm relative z-10 uppercase tracking-widest font-bold">Officer Profile</p>
              </DialogHeader>

              <div className="p-8 -mt-8 bg-white rounded-t-[2.5rem] relative z-20 space-y-6">
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Email Address</p>
                      <p className="font-semibold text-slate-700">{selectedOfficer.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Phone Number</p>
                      <p className="font-semibold text-slate-700">{selectedOfficer.phone || "Not Provided"}</p>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl bg-slate-50 p-4 border border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Assigned Site</p>
                        <p className="font-semibold text-slate-700">{getSiteName(selectedOfficer.assignedSiteId)}</p>
                      </div>
                    </div>
                    <SearchableSiteSelect
                      sites={sites}
                      value={selectedOfficer.assignedSiteId || ""}
                      placeholder="Change assigned site"
                      onChange={async (siteId) => {
                        await updateOfficerAssignment(selectedOfficer.uid, siteId || null);
                        setSelectedOfficer({ ...selectedOfficer, assignedSiteId: siteId || null });
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <Button
                    variant="outline"
                    className="w-full justify-start h-12 rounded-xl border-slate-200 hover:bg-slate-50 hover:text-primary transition-all font-bold"
                    onClick={() => handleToggleStatus(selectedOfficer.uid, selectedOfficer.isActive)}
                  >
                    <ShieldAlert className={`w-4 h-4 mr-3 ${selectedOfficer.isActive ? 'text-orange-500' : 'text-green-500'}`} />
                    {selectedOfficer.isActive ? "Deactivate Officer Account" : "Activate Officer Account"}
                  </Button>

                  <Button variant="outline" className="w-full justify-start h-12 rounded-xl border-slate-200 hover:bg-slate-50 transition-all font-bold">
                    <Key className="w-4 h-4 mr-3 text-blue-500" />
                    Reset Password
                  </Button>

                  <Button
                    variant="destructive"
                    className="w-full justify-start h-12 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border-none transition-all font-bold"
                    onClick={() => {
                      handleDelete(selectedOfficer.uid);
                      setSelectedOfficer(null);
                    }}
                  >
                    <Trash2 className="w-4 h-4 mr-3" />
                    Permanently Remove Officer
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
