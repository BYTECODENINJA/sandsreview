import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/lib/useAdmin";
import {
  Search,
  Mail,
  Phone,
  Calendar,
  Trash2,
  CheckCircle,
  Clock,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "motion/react";

export function AdminManageContacts() {
  const { contacts, updateContactStatus, deleteContact } = useAdmin();
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredContacts = contacts.filter((c) => {
    const matchesFilter = filter === "all" || c.status === filter;
    const matchesSearch =
      `${c.firstName} ${c.lastName}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.subject.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 mt-3">
      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email or subject..."
            className="pl-10 rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Tabs defaultValue="all" onValueChange={setFilter}>
          <TabsList className="bg-slate-100/50 backdrop-blur p-1 rounded-xl">
            <TabsTrigger value="all" className="rounded-lg">
              All Messages
            </TabsTrigger>
            <TabsTrigger value="NEW" className="rounded-lg text-blue-600">
              New
            </TabsTrigger>
            <TabsTrigger value="REPLIED" className="rounded-lg text-green-600">
              Replied
            </TabsTrigger>
            <TabsTrigger value="ARCHIVED" className="rounded-lg text-slate-600">
              Archived
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence>
          {filteredContacts.map((contact, index) => (
            <motion.div
              key={contact.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="rounded-3xl border-none shadow-sm bg-white/60 backdrop-blur-sm hover:shadow-md transition-all group overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* User Info */}
                    <div className="md:w-1/4 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                          {contact.firstName[0]}
                          {contact.lastName[0]}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">
                            {contact.firstName} {contact.lastName}
                          </h4>
                          <Badge
                            className={`${
                              contact.status === "NEW"
                                ? "bg-blue-100 text-blue-700"
                                : contact.status === "REPLIED"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-slate-100 text-slate-700"
                            } border-none rounded-lg text-[10px]`}
                          >
                            {contact.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Mail className="w-3 h-3" /> {contact.email}
                        </div>
                        {contact.phone && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Phone className="w-3 h-3" /> {contact.phone}
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />{" "}
                          {new Date(
                            contact.createdAt || 0,
                          ).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    {/* Message Content */}
                    <div className="md:w-2/4 space-y-2">
                      <h5 className="font-bold text-slate-800">
                        {contact.subject}
                      </h5>
                      <div className="bg-slate-50 p-4 rounded-2xl text-sm text-slate-700 border border-slate-100 leading-relaxed italic">
                        "{contact.message}"
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="md:w-1/4 flex flex-row md:flex-col justify-end md:justify-center gap-2">
                      {contact.status === "NEW" && (
                        <Button
                          size="sm"
                          onClick={() =>
                            updateContactStatus(contact.id!, "REPLIED")
                          }
                          className="rounded-xl flex items-center gap-2 bg-green-600 hover:bg-green-700 h-10"
                        >
                          <CheckCircle className="w-4 h-4" /> Mark Replied
                        </Button>
                      )}
                      {contact.status !== "ARCHIVED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            updateContactStatus(contact.id!, "ARCHIVED")
                          }
                          className="rounded-xl flex items-center gap-2 h-10"
                        >
                          <Clock className="w-4 h-4" /> Archive
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteContact(contact.id!)}
                        className="rounded-xl flex items-center gap-2 text-red-500 hover:bg-red-50 h-10"
                      >
                        <Trash2 className="w-4 h-4" /> Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredContacts.length === 0 && (
          <div className="text-center py-20 text-muted-foreground bg-white/40 rounded-3xl border-2 border-dashed border-slate-200">
            <Mail className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="font-bold uppercase tracking-widest text-xs">
              No messages found
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
