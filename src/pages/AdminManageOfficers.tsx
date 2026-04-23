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
  ImageIcon,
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

export function AdminManageOfficers() {
  const { users, sites, addOfficer, deleteOfficer, toggleOfficerStatus } = useAdmin();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [form, setForm] = useState<OfficerFormData>(EMPTY_FORM);
  const [autoGenPassword, setAutoGenPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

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
    (u: any) => u.role === "admin" || u.role === "officer"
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
                <select
                  value={form.assignedSiteId}
                  onChange={(e) =>
                    setForm({ ...form, assignedSiteId: e.target.value })
                  }
                  className="w-full border rounded-md p-2"
                >
                  <option value="">Select site</option>
                  {sites.map((s: any) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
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
                  <TableCell>{officer.name}</TableCell>

                  <TableCell>
                    <div>{officer.email}</div>
                    <div>{officer.phone || "—"}</div>
                  </TableCell>

                  <TableCell>
                    {getSiteName(officer.assignedSiteId)}
                  </TableCell>

                  <TableCell className="text-right">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline">
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                      </DialogTrigger>

                      <DialogContent className="sm:max-w-[500px] rounded-3xl p-0 overflow-hidden border-none shadow-2xl">
                        <DialogHeader className="bg-slate-900 text-white p-8 pb-12 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -mr-16 -mt-16" />
                          <DialogTitle className="text-3xl font-black mb-2 relative z-10 flex items-center justify-between">
                            {officer.name}
                            <Badge className={`${officer.isActive ? 'bg-green-500' : 'bg-red-500'} text-xs uppercase tracking-tighter`}>
                              {officer.isActive ? 'Active' : 'Inactive'}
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
                                <p className="font-semibold text-slate-700">{officer.email}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                <Phone className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Phone Number</p>
                                <p className="font-semibold text-slate-700">{officer.phone || "Not Provided"}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                <MapPin className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Assigned Site</p>
                                <p className="font-semibold text-slate-700">{getSiteName(officer.assignedSiteId)}</p>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3 pt-4 border-t border-slate-100">
                            <Button
                              variant="outline"
                              className="w-full justify-start h-12 rounded-xl border-slate-200 hover:bg-slate-50 hover:text-primary transition-all font-bold"
                              onClick={() => handleToggleStatus(officer.uid, officer.isActive)}
                            >
                              <ShieldAlert className={`w-4 h-4 mr-3 ${officer.isActive ? 'text-orange-500' : 'text-green-500'}`} />
                              {officer.isActive ? "Deactivate Officer Account" : "Activate Officer Account"}
                            </Button>

                            <Button variant="outline" className="w-full justify-start h-12 rounded-xl border-slate-200 hover:bg-slate-50 transition-all font-bold">
                              <Key className="w-4 h-4 mr-3 text-blue-500" />
                              Reset Password
                            </Button>

                            <Button
                              variant="destructive"
                              className="w-full justify-start h-12 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border-none transition-all font-bold"
                              onClick={() => handleDelete(officer.uid)}
                            >
                              <Trash2 className="w-4 h-4 mr-3" />
                              Permanently Remove Officer
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </motion.tr>
              ))}
            </AnimatePresence>

            {officers.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No officers found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}