import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AlertCircle, Check, Clock, FileText, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface TimeEntry {
  id: string;
  projectId: string;
  activityId: string;
  date: string;
  hours: number;
  notes?: string;
}

interface Project {
  id: string;
  name: string;
  clientName: string;
}

interface Activity {
  id: string;
  projectId: string;
  name: string;
  isBillable: boolean;
}

interface ProjectActivity {
  projectId: string;
  projectName: string;
  activityId: string;
  activityName: string;
  isBillable: boolean;
}

interface WeeklyTimesheetGridProps {
  weekStartDate?: Date;
  entries?: TimeEntry[];
  projects?: Project[];
  activities?: Activity[];
  status?: "draft" | "submitted" | "approved" | "rejected";
  rejectionComment?: string;
  userId?: string;
  userName?: string;
  onAddEntry?: () => void;
  onEditEntry?: (entry: TimeEntry) => void;
  onDeleteEntry?: (entryId: string) => void;
  onSubmitTimesheet?: () => void;
}

const WeeklyTimesheetGrid: React.FC<WeeklyTimesheetGridProps> = ({
  weekStartDate = new Date(),
  entries = [],
  projects = [
    { id: "project1", name: "Apollo", clientName: "Client A" },
    { id: "project2", name: "Hermes", clientName: "Client B" },
    { id: "project3", name: "Zeus", clientName: "Client C" },
  ],
  activities = [
    {
      id: "activity1",
      projectId: "project1",
      name: "Development",
      isBillable: true,
    },
    {
      id: "activity2",
      projectId: "project1",
      name: "Testing",
      isBillable: true,
    },
    {
      id: "activity3",
      projectId: "project2",
      name: "Design",
      isBillable: true,
    },
    {
      id: "activity4",
      projectId: "project2",
      name: "Documentation",
      isBillable: false,
    },
    {
      id: "activity5",
      projectId: "project3",
      name: "Development",
      isBillable: true,
    },
    {
      id: "activity6",
      projectId: "project3",
      name: "Testing",
      isBillable: true,
    },
  ],
  status = "draft",
  rejectionComment = "",
  userId = "1",
  userName = "Current User",
  onAddEntry = () => {},
  onEditEntry = () => {},
  onDeleteEntry = () => {},
  onSubmitTimesheet = () => {},
}) => {
  // Generate array of dates for the week
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStartDate);
    date.setDate(date.getDate() + i);
    return date;
  });

  // Format date as YYYY-MM-DD
  const formatDate = (date: Date): string => {
    return date.toISOString().split("T")[0];
  };

  // Format date for display
  const formatDisplayDate = (date: Date): string => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  // State for validation errors and timesheet entries
  const [validationErrors, setValidationErrors] = useState<{
    [key: string]: string;
  }>({});
  const [timesheetEntries, setTimesheetEntries] =
    useState<TimeEntry[]>(entries);
  const [timesheetStatus, setTimesheetStatus] = useState(status);

  // Combine projects and activities
  const projectActivities: ProjectActivity[] = activities.map((activity) => {
    const project = projects.find((p) => p.id === activity.projectId) || {
      id: "",
      name: "Unknown",
      clientName: "",
    };
    return {
      projectId: project.id,
      projectName: project.name,
      activityId: activity.id,
      activityName: activity.name,
      isBillable: activity.isBillable,
    };
  });

  // Calculate daily totals - moved after state initialization
  const dailyTotals = React.useMemo(() => {
    return weekDates.map((date) => {
      const dateStr = formatDate(date);
      return timesheetEntries
        .filter((entry) => entry.date === dateStr)
        .reduce((total, entry) => total + entry.hours, 0);
    });
  }, [timesheetEntries, weekDates]);

  // Calculate weekly total
  const weeklyTotal = React.useMemo(() => {
    return dailyTotals.reduce((total, hours) => total + hours, 0);
  }, [dailyTotals]);

  // Handle hour input change
  const handleHourChange = (
    projectActivityId: string,
    dateStr: string,
    value: string,
  ) => {
    const hours = parseFloat(value);
    const dateObj = new Date(dateStr);
    const dayIndex = weekDates.findIndex((d) => formatDate(d) === dateStr);

    // Validate hours
    if (isNaN(hours) || hours <= 0 || hours > 24) {
      const errorKey = `${projectActivityId}-${dateStr}`;
      setValidationErrors((prev) => ({
        ...prev,
        [errorKey]: "Hours must be between 0 and 24",
      }));
      return;
    }

    // Check if daily total would exceed 24 hours
    const currentEntryHours =
      timesheetEntries.find(
        (e) =>
          e.activityId === projectActivityId.split("-")[1] &&
          e.date === dateStr,
      )?.hours || 0;

    const newDailyTotal = dailyTotals[dayIndex] - currentEntryHours + hours;

    if (newDailyTotal > 24) {
      const errorKey = `${projectActivityId}-${dateStr}`;
      setValidationErrors((prev) => ({
        ...prev,
        [errorKey]: "Daily total cannot exceed 24 hours",
      }));
      return;
    }

    // Clear validation error if valid
    const newErrors = { ...validationErrors };
    const errorKey = `${projectActivityId}-${dateStr}`;
    delete newErrors[errorKey];
    setValidationErrors(newErrors);

    // Find existing entry or create new one
    const existingEntryIndex = timesheetEntries.findIndex(
      (e) =>
        e.activityId === projectActivityId.split("-")[1] && e.date === dateStr,
    );

    if (existingEntryIndex >= 0) {
      const updatedEntries = [...timesheetEntries];
      updatedEntries[existingEntryIndex] = {
        ...updatedEntries[existingEntryIndex],
        hours,
      };
      setTimesheetEntries(updatedEntries);
      onEditEntry(updatedEntries[existingEntryIndex]);
    } else {
      const [projectId, activityId] = projectActivityId.split("-");
      const newEntry: TimeEntry = {
        id: `entry-${Date.now()}`,
        projectId,
        activityId,
        date: dateStr,
        hours,
      };
      setTimesheetEntries([...timesheetEntries, newEntry]);
      onAddEntry();
    }
  };

  // Get status badge
  const getStatusBadge = () => {
    switch (timesheetStatus) {
      case "submitted":
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            Submitted
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="default" className="bg-green-600">
            <Check className="h-3 w-3 mr-1" />
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive">
            <AlertCircle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            <FileText className="h-3 w-3 mr-1" />
            Draft
          </Badge>
        );
    }
  };

  // Get entry hours for a specific project activity and date
  const getEntryHours = (
    projectActivity: ProjectActivity,
    date: Date,
  ): string => {
    const dateStr = formatDate(date);
    const entry = timesheetEntries.find(
      (e) =>
        e.projectId === projectActivity.projectId &&
        e.activityId === projectActivity.activityId &&
        e.date === dateStr,
    );

    return entry ? entry.hours.toString() : "";
  };

  // Handle timesheet submission
  const handleSubmitTimesheet = () => {
    if (weeklyTotal > 0 && Object.keys(validationErrors).length === 0) {
      setTimesheetStatus("submitted");
      console.log("Timesheet submitted:", {
        userId,
        userName,
        weekStartDate: formatDate(weekStartDate),
        weekEndDate: formatDate(weekDates[6]),
        entries: timesheetEntries,
        totalHours: weeklyTotal,
        status: "submitted",
        submittedAt: new Date().toISOString(),
      });
      onSubmitTimesheet();
    }
  };

  // Check if timesheet is editable
  const isEditable =
    timesheetStatus === "draft" || timesheetStatus === "rejected";

  return (
    <Card className="w-full bg-white/90 backdrop-blur-sm shadow-xl border-white/40 rounded-xl">
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div className="backdrop-blur-sm bg-gradient-to-r from-blue-50/60 to-indigo-50/60 rounded-lg p-4 border border-blue-200/30">
            <h2 className="text-2xl font-bold text-slate-800">
              Weekly Timesheet
            </h2>
            <p className="text-slate-600">
              Week of {formatDisplayDate(weekStartDate)} to{" "}
              {formatDisplayDate(weekDates[6])}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {getStatusBadge()}
            {isEditable && (
              <Button
                onClick={handleSubmitTimesheet}
                disabled={
                  Object.keys(validationErrors).length > 0 || weeklyTotal === 0
                }
              >
                Submit Timesheet
              </Button>
            )}
          </div>
        </div>

        {timesheetStatus === "rejected" && rejectionComment && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Rejected: {rejectionComment}</AlertDescription>
          </Alert>
        )}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gradient-to-r from-blue-50/80 to-indigo-50/80 backdrop-blur-sm">
                <th className="border border-blue-200/30 p-3 text-left w-1/4 font-semibold text-slate-700">
                  Project / Activity
                </th>
                {weekDates.map((date, index) => (
                  <th
                    key={index}
                    className="border border-blue-200/30 p-3 text-center font-semibold text-slate-700"
                  >
                    <div>{formatDisplayDate(date)}</div>
                  </th>
                ))}
                <th className="border border-blue-200/30 p-3 text-center font-semibold text-slate-700">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {projectActivities.map((pa) => (
                <tr
                  key={`${pa.projectId}-${pa.activityId}`}
                  className="hover:bg-blue-50/40 transition-colors duration-200"
                >
                  <td className="border border-blue-200/30 p-3 bg-white/50">
                    <div className="font-semibold text-slate-800">
                      {pa.projectName}
                    </div>
                    <div className="text-sm text-slate-600 flex items-center mt-1">
                      {pa.activityName}
                      {pa.isBillable && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="h-3 w-3 ml-1 text-blue-500" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Billable activity</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                  </td>
                  {weekDates.map((date, dateIndex) => {
                    const dateStr = formatDate(date);
                    const inputId = `${pa.projectId}-${pa.activityId}-${dateStr}`;
                    const hasError = validationErrors[inputId];

                    return (
                      <td
                        key={dateIndex}
                        className="border border-blue-200/30 p-3 text-center bg-white/30"
                      >
                        <div className="relative">
                          <Input
                            type="number"
                            min="0"
                            max="24"
                            step="0.5"
                            value={getEntryHours(pa, date)}
                            onChange={(e) =>
                              handleHourChange(
                                `${pa.projectId}-${pa.activityId}`,
                                dateStr,
                                e.target.value,
                              )
                            }
                            className={`w-16 mx-auto text-center bg-white/80 backdrop-blur-sm border-white/40 focus:border-blue-400 focus:ring-2 focus:ring-blue-200/50 ${hasError ? "border-red-500" : ""}`}
                            disabled={!isEditable}
                          />
                          {hasError && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger className="absolute right-0 top-1/2 -translate-y-1/2">
                                  <AlertCircle className="h-4 w-4 text-red-500" />
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{validationErrors[inputId]}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}
                        </div>
                      </td>
                    );
                  })}
                  <td className="border border-blue-200/30 p-3 text-center font-semibold bg-gradient-to-r from-blue-50/60 to-indigo-50/60 text-slate-800">
                    {weekDates
                      .map((date) => {
                        const hours = getEntryHours(pa, date);
                        return hours ? parseFloat(hours) : 0;
                      })
                      .reduce((sum, hours) => sum + hours, 0)
                      .toFixed(1)}
                  </td>
                </tr>
              ))}
              <tr className="bg-gradient-to-r from-indigo-100/80 to-purple-100/80 font-bold backdrop-blur-sm">
                <td className="border border-blue-200/30 p-3 text-slate-800">
                  Daily Total
                </td>
                {dailyTotals.map((total, index) => (
                  <td
                    key={index}
                    className="border border-blue-200/30 p-3 text-center text-slate-800"
                  >
                    {total.toFixed(1)}
                  </td>
                ))}
                <td className="border border-blue-200/30 p-3 text-center text-slate-800">
                  {weeklyTotal.toFixed(1)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

export default WeeklyTimesheetGrid;
