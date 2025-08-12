import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Calendar,
  Clock,
} from "lucide-react";

interface TimeEntry {
  id: string;
  projectName: string;
  activityName: string;
  date: string;
  hours: number;
  notes?: string;
}

interface ManagerReviewPanelProps {
  managerId?: string;
  managerName?: string;
}

interface Timesheet {
  id: string;
  userId: string;
  userName: string;
  weekStartDate: string;
  weekEndDate: string;
  status: "submitted" | "approved" | "rejected";
  totalHours: number;
  entries: TimeEntry[];
  submittedAt: string;
}

const ManagerReviewPanel: React.FC<ManagerReviewPanelProps> = ({
  managerId = "manager1",
  managerName = "Manager User",
}) => {
  const [selectedTimesheet, setSelectedTimesheet] = useState<Timesheet | null>(
    null,
  );
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState<boolean>(false);
  const [rejectionComment, setRejectionComment] = useState<string>("");
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);

  // Mock data for demonstration
  const mockTimesheets: Timesheet[] = [
    {
      id: "1",
      userId: "101",
      userName: "Alice Johnson",
      weekStartDate: "2023-06-05",
      weekEndDate: "2023-06-11",
      status: "submitted",
      totalHours: 40,
      entries: [
        {
          id: "1-1",
          projectName: "Apollo",
          activityName: "Development",
          date: "2023-06-05",
          hours: 8,
          notes: "API implementation",
        },
        {
          id: "1-2",
          projectName: "Apollo",
          activityName: "Testing",
          date: "2023-06-06",
          hours: 8,
          notes: "Unit tests",
        },
        {
          id: "1-3",
          projectName: "Apollo",
          activityName: "Development",
          date: "2023-06-07",
          hours: 8,
          notes: "Bug fixes",
        },
        {
          id: "1-4",
          projectName: "Apollo",
          activityName: "Development",
          date: "2023-06-08",
          hours: 8,
          notes: "Feature implementation",
        },
        {
          id: "1-5",
          projectName: "Apollo",
          activityName: "Testing",
          date: "2023-06-09",
          hours: 8,
          notes: "Integration tests",
        },
      ],
      submittedAt: "2023-06-11T18:30:00Z",
    },
    {
      id: "2",
      userId: "102",
      userName: "Bob Smith",
      weekStartDate: "2023-06-05",
      weekEndDate: "2023-06-11",
      status: "submitted",
      totalHours: 38,
      entries: [
        {
          id: "2-1",
          projectName: "Hermes",
          activityName: "Design",
          date: "2023-06-05",
          hours: 8,
          notes: "UI mockups",
        },
        {
          id: "2-2",
          projectName: "Hermes",
          activityName: "Development",
          date: "2023-06-06",
          hours: 8,
          notes: "Frontend implementation",
        },
        {
          id: "2-3",
          projectName: "Hermes",
          activityName: "Development",
          date: "2023-06-07",
          hours: 8,
          notes: "Component development",
        },
        {
          id: "2-4",
          projectName: "Hermes",
          activityName: "Testing",
          date: "2023-06-08",
          hours: 8,
          notes: "User testing",
        },
        {
          id: "2-5",
          projectName: "Hermes",
          activityName: "Development",
          date: "2023-06-09",
          hours: 6,
          notes: "Bug fixes",
        },
      ],
      submittedAt: "2023-06-11T17:45:00Z",
    },
    {
      id: "3",
      userId: "103",
      userName: "Charlie Davis",
      weekStartDate: "2023-06-05",
      weekEndDate: "2023-06-11",
      status: "approved",
      totalHours: 42,
      entries: [
        {
          id: "3-1",
          projectName: "Zeus",
          activityName: "Development",
          date: "2023-06-05",
          hours: 9,
          notes: "Backend API",
        },
        {
          id: "3-2",
          projectName: "Zeus",
          activityName: "Development",
          date: "2023-06-06",
          hours: 9,
          notes: "Database integration",
        },
        {
          id: "3-3",
          projectName: "Zeus",
          activityName: "Testing",
          date: "2023-06-07",
          hours: 8,
          notes: "API testing",
        },
        {
          id: "3-4",
          projectName: "Zeus",
          activityName: "Development",
          date: "2023-06-08",
          hours: 8,
          notes: "Performance optimization",
        },
        {
          id: "3-5",
          projectName: "Zeus",
          activityName: "Documentation",
          date: "2023-06-09",
          hours: 8,
          notes: "API documentation",
        },
      ],
      submittedAt: "2023-06-11T16:20:00Z",
    },
  ];

  // Initialize timesheets with mock data
  React.useEffect(() => {
    setTimesheets(mockTimesheets);
  }, []);

  // Filter timesheets based on status and search query
  const filteredTimesheets = timesheets.filter((timesheet) => {
    const matchesStatus =
      filterStatus === "all" || timesheet.status === filterStatus;
    const matchesSearch =
      timesheet.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      timesheet.weekStartDate.includes(searchQuery) ||
      timesheet.weekEndDate.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Handle timesheet approval
  const handleApproveTimesheet = (timesheetToApprove?: Timesheet) => {
    const targetTimesheet = timesheetToApprove || selectedTimesheet;
    if (targetTimesheet) {
      // Update the timesheet in the list
      const updatedTimesheets = timesheets.map((ts) =>
        ts.id === targetTimesheet.id
          ? { ...ts, status: "approved" as const }
          : ts,
      );
      setTimesheets(updatedTimesheets);

      // Update the selected timesheet if it's the same one
      if (selectedTimesheet?.id === targetTimesheet.id) {
        setSelectedTimesheet({ ...targetTimesheet, status: "approved" });
      }

      console.log(`Approved timesheet ${targetTimesheet.id} by ${managerName}`);
    }
  };

  // Handle timesheet rejection
  const handleRejectTimesheet = () => {
    if (selectedTimesheet) {
      // Update the timesheet in the list
      const updatedTimesheets = timesheets.map((ts) =>
        ts.id === selectedTimesheet.id
          ? { ...ts, status: "rejected" as const }
          : ts,
      );
      setTimesheets(updatedTimesheets);

      // Update the selected timesheet
      setSelectedTimesheet({ ...selectedTimesheet, status: "rejected" });

      console.log(
        `Rejected timesheet ${selectedTimesheet.id} by ${managerName} with comment: ${rejectionComment}`,
      );

      setRejectDialogOpen(false);
      setRejectionComment("");
    }
  };

  // Handle viewing timesheet details
  const handleViewTimesheet = (timesheet: Timesheet) => {
    setSelectedTimesheet(timesheet);
    console.log(`Viewing timesheet ${timesheet.id} for ${timesheet.userName}`);
  };

  // Get status badge color
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "submitted":
        return <Badge variant="secondary">Submitted</Badge>;
      case "approved":
        return (
          <Badge variant="default" className="bg-green-600">
            Approved
          </Badge>
        );
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <div className="w-full">
      <Card className="w-full bg-white/90 backdrop-blur-sm shadow-xl border-white/40 rounded-xl">
        <CardHeader className="bg-gradient-to-r from-purple-50/80 to-pink-50/80 backdrop-blur-sm border-b border-purple-200/30">
          <CardTitle className="text-slate-800">Timesheet Review</CardTitle>
          <CardDescription className="text-slate-600">
            Review and approve employee timesheets
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or date"
                className="pl-8 bg-white/80 backdrop-blur-sm border-white/40 focus:border-purple-400 focus:ring-2 focus:ring-purple-200/50"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[180px] bg-white/80 backdrop-blur-sm border-white/40">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent className="bg-white/95 backdrop-blur-sm border-white/30">
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Tabs defaultValue="list" className="w-full">
            <TabsList className="mb-4 bg-white/60 backdrop-blur-sm border border-white/30">
              <TabsTrigger
                value="list"
                className="data-[state=active]:bg-white/80"
              >
                List View
              </TabsTrigger>
              <TabsTrigger
                value="calendar"
                className="data-[state=active]:bg-white/80"
              >
                Calendar View
              </TabsTrigger>
            </TabsList>

            <TabsContent value="list" className="space-y-4">
              <div className="rounded-xl border border-purple-200/30 bg-white/50 backdrop-blur-sm overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-purple-50/80 to-pink-50/80 backdrop-blur-sm">
                      <TableHead className="font-semibold text-slate-700">
                        Employee
                      </TableHead>
                      <TableHead className="font-semibold text-slate-700">
                        Week Period
                      </TableHead>
                      <TableHead className="font-semibold text-slate-700">
                        Total Hours
                      </TableHead>
                      <TableHead className="font-semibold text-slate-700">
                        Status
                      </TableHead>
                      <TableHead className="font-semibold text-slate-700">
                        Submitted
                      </TableHead>
                      <TableHead className="font-semibold text-slate-700">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTimesheets.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="text-center py-4 text-muted-foreground"
                        >
                          No timesheets found matching your criteria
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTimesheets.map((timesheet) => (
                        <TableRow
                          key={timesheet.id}
                          className={
                            selectedTimesheet?.id === timesheet.id
                              ? "bg-purple-100/60 cursor-pointer backdrop-blur-sm"
                              : "cursor-pointer hover:bg-purple-50/40 transition-colors duration-200"
                          }
                          onClick={() => handleViewTimesheet(timesheet)}
                        >
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Avatar className="h-8 w-8">
                                <AvatarImage
                                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${timesheet.userName}`}
                                />
                                <AvatarFallback>
                                  {timesheet.userName
                                    .substring(0, 2)
                                    .toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <span>{timesheet.userName}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span>
                                {formatDate(timesheet.weekStartDate)} -{" "}
                                {formatDate(timesheet.weekEndDate)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span>{timesheet.totalHours} hrs</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(timesheet.status)}
                          </TableCell>
                          <TableCell>
                            {new Date(timesheet.submittedAt).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewTimesheet(timesheet);
                                }}
                              >
                                View Details
                              </Button>
                              {timesheet.status === "submitted" && (
                                <>
                                  <Button
                                    variant="default"
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleApproveTimesheet(timesheet);
                                    }}
                                  >
                                    Approve
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedTimesheet(timesheet);
                                      setRejectDialogOpen(true);
                                    }}
                                  >
                                    Reject
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="calendar">
              <div className="h-[400px] flex items-center justify-center border border-purple-200/30 rounded-xl bg-gradient-to-br from-purple-50/40 to-pink-50/40 backdrop-blur-sm">
                <p className="text-slate-600">
                  Calendar view would be implemented here
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {selectedTimesheet && (
        <Card className="w-full mt-6 bg-white/90 backdrop-blur-sm shadow-xl border-white/40 rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-indigo-50/80 to-purple-50/80 backdrop-blur-sm border-b border-indigo-200/30">
            <div>
              <CardTitle className="text-slate-800">
                Timesheet Details
              </CardTitle>
              <CardDescription className="text-slate-600">
                {selectedTimesheet.userName}'s timesheet for{" "}
                {formatDate(selectedTimesheet.weekStartDate)} -{" "}
                {formatDate(selectedTimesheet.weekEndDate)}
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              {selectedTimesheet.status === "submitted" && (
                <>
                  <Button
                    variant="default"
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => handleApproveTimesheet()}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                  <Dialog
                    open={rejectDialogOpen}
                    onOpenChange={setRejectDialogOpen}
                  >
                    <DialogTrigger asChild>
                      <Button variant="destructive">
                        <XCircle className="mr-2 h-4 w-4" />
                        Reject
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Reject Timesheet</DialogTitle>
                        <DialogDescription>
                          Please provide a reason for rejecting this timesheet.
                          This will be visible to the employee.
                        </DialogDescription>
                      </DialogHeader>
                      <Textarea
                        placeholder="Enter rejection reason..."
                        value={rejectionComment}
                        onChange={(e) => setRejectionComment(e.target.value)}
                        className="min-h-[100px]"
                      />
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setRejectDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={handleRejectTimesheet}
                          disabled={!rejectionComment.trim()}
                        >
                          Confirm Rejection
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </>
              )}
              {selectedTimesheet.status === "approved" && (
                <Badge
                  variant="default"
                  className="bg-green-600 text-white py-2 px-4"
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Approved
                </Badge>
              )}
              {selectedTimesheet.status === "rejected" && (
                <Badge variant="destructive" className="py-2 px-4">
                  <XCircle className="mr-2 h-4 w-4" />
                  Rejected
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-indigo-200/30 bg-white/50 backdrop-blur-sm overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-indigo-50/80 to-purple-50/80 backdrop-blur-sm">
                    <TableHead className="font-semibold text-slate-700">
                      Date
                    </TableHead>
                    <TableHead className="font-semibold text-slate-700">
                      Project
                    </TableHead>
                    <TableHead className="font-semibold text-slate-700">
                      Activity
                    </TableHead>
                    <TableHead className="font-semibold text-slate-700">
                      Hours
                    </TableHead>
                    <TableHead className="font-semibold text-slate-700">
                      Notes
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedTimesheet.entries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>{formatDate(entry.date)}</TableCell>
                      <TableCell>{entry.projectName}</TableCell>
                      <TableCell>{entry.activityName}</TableCell>
                      <TableCell>{entry.hours}</TableCell>
                      <TableCell>{entry.notes || "-"}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={3} className="font-medium text-right">
                      Total Hours:
                    </TableCell>
                    <TableCell className="font-medium">
                      {selectedTimesheet.totalHours}
                    </TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => setSelectedTimesheet(null)}
            >
              Close Details
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
};

export default ManagerReviewPanel;
