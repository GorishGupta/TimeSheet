import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import WeeklyTimesheetGrid from "@/components/WeeklyTimesheetGrid";
import ManagerReviewPanel from "@/components/ManagerReviewPanel";

type UserRole = "employee" | "manager";

const TimesheetPage = () => {
  const [userRole, setUserRole] = useState<UserRole>("employee");

  // Mock data for demonstration purposes
  const mockEmployeeData = {
    id: "1",
    name: "Alice Smith",
    role: "employee",
  };

  const mockManagerData = {
    id: "3",
    name: "Maya Johnson",
    role: "manager",
  };

  const handleRoleChange = (value: string) => {
    setUserRole(value as UserRole);
  };

  return (
    <ScrollArea className="h-screen">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-purple-200/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-indigo-200/30 to-pink-200/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-cyan-200/20 to-blue-200/20 rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto py-8 px-4 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div className="backdrop-blur-sm bg-white/70 rounded-2xl p-6 shadow-lg border border-white/20">
              <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Timesheet Management
              </h1>
              <p className="text-slate-600 mt-2 text-lg">
                {userRole === "employee"
                  ? "Log your hours against project activities"
                  : "Review and manage employee timesheets"}
              </p>
            </div>

            <div className="w-full md:w-auto">
              <div className="backdrop-blur-sm bg-white/70 rounded-xl p-4 shadow-lg border border-white/20">
                <Select
                  onValueChange={handleRoleChange}
                  defaultValue={userRole}
                >
                  <SelectTrigger className="w-full md:w-[180px] bg-white/80 border-white/30 shadow-sm">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent className="bg-white/95 backdrop-blur-sm border-white/30">
                    <SelectItem value="employee">Employee View</SelectItem>
                    <SelectItem value="manager">Manager View</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Card className="w-full backdrop-blur-sm bg-white/80 shadow-2xl border-white/30 rounded-2xl overflow-hidden">
            <CardContent className="p-0">
              {userRole === "employee" ? (
                <div className="p-8">
                  <div className="flex items-center justify-between mb-8">
                    <div className="backdrop-blur-sm bg-gradient-to-r from-blue-50/80 to-indigo-50/80 rounded-xl p-4 border border-blue-200/30">
                      <h2 className="text-2xl font-semibold text-slate-800">
                        Weekly Timesheet
                      </h2>
                      <p className="text-sm text-slate-600 mt-1">
                        Logged in as:{" "}
                        <span className="font-medium text-blue-600">
                          {mockEmployeeData.name}
                        </span>
                      </p>
                    </div>

                    <Tabs defaultValue="current" className="w-[400px]">
                      <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-white/30">
                        <TabsTrigger
                          value="previous"
                          className="data-[state=active]:bg-white/80"
                        >
                          Previous
                        </TabsTrigger>
                        <TabsTrigger
                          value="current"
                          className="data-[state=active]:bg-white/80"
                        >
                          Current
                        </TabsTrigger>
                        <TabsTrigger
                          value="next"
                          className="data-[state=active]:bg-white/80"
                        >
                          Next
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>

                  <WeeklyTimesheetGrid
                    userId={mockEmployeeData.id}
                    userName={mockEmployeeData.name}
                  />
                </div>
              ) : (
                <div className="p-8">
                  <div className="mb-8">
                    <div className="backdrop-blur-sm bg-gradient-to-r from-purple-50/80 to-pink-50/80 rounded-xl p-4 border border-purple-200/30">
                      <h2 className="text-2xl font-semibold text-slate-800">
                        Timesheet Review
                      </h2>
                      <p className="text-sm text-slate-600 mt-1">
                        Logged in as:{" "}
                        <span className="font-medium text-purple-600">
                          {mockManagerData.name}
                        </span>
                      </p>
                    </div>
                  </div>

                  <ManagerReviewPanel
                    managerId={mockManagerData.id}
                    managerName={mockManagerData.name}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </ScrollArea>
  );
};

export default TimesheetPage;
