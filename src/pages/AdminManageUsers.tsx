import React, { useState, useEffect } from "react";
import ApiClient from "@/lib/apiClient";
import { UserProfile, SandSite, UserRole } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Shield,
  ShieldAlert,
  UserCheck,
  Search,
  Briefcase,
  User as UserIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export function AdminManageUsers() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [sites, setSites] = useState<SandSite[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersData, sitesData] = await Promise.all([
          ApiClient.listUsers(),
          ApiClient.listSites(),
        ]);
        setUsers(usersData.map((u: any) => ({
          ...u,
          uid: u.uid || u.id,
          role: u.role.toLowerCase(),
          createdAt: new Date(u.createdAt).getTime(),
        })));
        setSites(sitesData.map((s: any) => ({
          ...s,
          condition: (s.condition || 'safe').toLowerCase(),
          createdAt: new Date(s.createdAt).getTime(),
        })));
      } catch (error) {
        console.error("Failed to load data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const updateRole = async (user: UserProfile, newRole: UserRole) => {
    try {
      await ApiClient.updateUser(user.uid, { role: newRole });
      toast.success(`User role updated to ${newRole}`);
    } catch (error) {
      console.error("Failed to update user role:", error);
      toast.error("Failed to update user role");
    }
  };

  const assignSite = async (user: UserProfile, siteId: string) => {
    try {
      await ApiClient.updateUser(user.uid, {
        assignedSiteId: siteId === "none" ? null : siteId,
      });
      toast.success("Site assignment updated");
    } catch (error) {
      console.error("Failed to assign site:", error);
      toast.error("Failed to assign site");
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="p-8 text-center font-bold uppercase tracking-widest text-muted-foreground">
        Loading users...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users by name or email..."
            className="pl-10 rounded-2xl border-none shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Badge
          variant="outline"
          className="px-4 py-2 rounded-full bg-white shadow-sm border-primary/20"
        >
          Total Users: {users.length}
        </Badge>
      </div>

      <div className="rounded-3xl border-none shadow-sm overflow-hidden bg-white">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-black uppercase tracking-widest text-[10px]">
                User
              </TableHead>
              <TableHead className="font-black uppercase tracking-widest text-[10px]">
                Email
              </TableHead>
              <TableHead className="font-black uppercase tracking-widest text-[10px]">
                Role
              </TableHead>
              <TableHead className="font-black uppercase tracking-widest text-[10px]">
                Assigned Site
              </TableHead>
              <TableHead className="text-right font-black uppercase tracking-widest text-[10px]">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => (
              <TableRow
                key={user.uid}
                className="hover:bg-slate-50/50 transition-colors border-slate-100"
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border-2 border-primary/10">
                      <AvatarImage />
                      <AvatarFallback className="font-bold">
                        {user.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-bold text-slate-900">
                      {user.name}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {user.email}
                </TableCell>
                <TableCell>
                  <Select
                    value={user.role}
                    onValueChange={(val: UserRole) => updateRole(user, val)}
                  >
                    <SelectTrigger className="w-[130px] rounded-xl border-none bg-slate-100 font-bold text-xs uppercase tracking-widest">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl">
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="officer">Officer</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  {user.role === "officer" ||
                  (user.role as string) === "officer" ? (
                    <Select
                      value={user.assignedSiteId || "none"}
                      onValueChange={(val) => assignSite(user, val)}
                    >
                      <SelectTrigger className="w-[180px] rounded-xl border-none bg-slate-100 font-bold text-xs uppercase tracking-widest">
                        <SelectValue placeholder="Assign Site" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        <SelectItem value="none">General Officer</SelectItem>
                        {sites.map((site) => (
                          <SelectItem key={site.id} value={site.id}>
                            {site.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      N/A
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {(user.role === "admin" ||
                      (user.role as string) === "admin") && (
                      <Shield className="h-5 w-5 text-primary" />
                    )}
                    {(user.role === "officer" ||
                      (user.role as string) === "officer") && (
                      <Briefcase className="h-5 w-5 text-accent" />
                    )}
                    {(user.role === "admin" ||
                      (user.role as string) === "user") && (
                      <UserIcon className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
