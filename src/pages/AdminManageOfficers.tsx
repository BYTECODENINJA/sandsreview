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
  const { users, sites, addOfficer } = useAdmin();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [form, setForm] = useState<OfficerFormData>(EMPTY_FORM);
  const [autoGenPassword, setAutoGenPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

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

                      <DialogContent>
                        <DialogTitle>{officer.name}</DialogTitle>

                        <div className="space-y-2">
                          <p>Email: {officer.email}</p>
                          <p>Phone: {officer.phone || "N/A"}</p>
                          <p>
                            Site:{" "}
                            {getSiteName(officer.assignedSiteId)}
                          </p>
                        </div>

                        <div className="mt-4 space-y-2">
                          <Button variant="outline">
                            <Key className="w-4 h-4 mr-2" />
                            Reset Password
                          </Button>

                          <Button variant="destructive">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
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