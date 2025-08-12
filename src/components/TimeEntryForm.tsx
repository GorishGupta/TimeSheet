import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

interface TimeEntryFormProps {
  onSubmit: (data: TimeEntryData) => void;
  onCancel: () => void;
  initialData?: TimeEntryData;
  projects?: Project[];
  activities?: Activity[];
  date?: Date;
}

interface TimeEntryData {
  id?: string;
  projectId: string;
  activityId: string;
  date: Date;
  hours: number;
  notes: string;
}

interface Project {
  id: string;
  name: string;
}

interface Activity {
  id: string;
  name: string;
  projectId: string;
}

const TimeEntryForm: React.FC<TimeEntryFormProps> = ({
  onSubmit,
  onCancel,
  initialData = {
    projectId: "",
    activityId: "",
    date: new Date(),
    hours: 0,
    notes: "",
  },
  projects = [
    { id: "project1", name: "Apollo" },
    { id: "project2", name: "Artemis" },
  ],
  activities = [
    { id: "activity1", name: "Development", projectId: "project1" },
    { id: "activity2", name: "Testing", projectId: "project1" },
    { id: "activity3", name: "Design", projectId: "project2" },
    { id: "activity4", name: "Documentation", projectId: "project2" },
  ],
  date = new Date(),
}) => {
  const [formData, setFormData] = useState<TimeEntryData>(initialData);
  const [error, setError] = useState<string>("");
  const [filteredActivities, setFilteredActivities] = useState<Activity[]>(
    initialData.projectId
      ? activities.filter(
          (activity) => activity.projectId === initialData.projectId,
        )
      : [],
  );

  const handleProjectChange = (projectId: string) => {
    const filtered = activities.filter(
      (activity) => activity.projectId === projectId,
    );
    setFilteredActivities(filtered);
    setFormData((prev) => ({
      ...prev,
      projectId,
      activityId: "", // Reset activity when project changes
    }));
  };

  const handleChange = (field: keyof TimeEntryData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setError("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.projectId) {
      setError("Please select a project");
      return;
    }

    if (!formData.activityId) {
      setError("Please select an activity");
      return;
    }

    if (formData.hours <= 0 || formData.hours > 24) {
      setError("Hours must be greater than 0 and less than or equal to 24");
      return;
    }

    onSubmit(formData);
  };

  return (
    <Card className="w-full max-w-md bg-white">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">
          {initialData.id ? "Edit Time Entry" : "Add Time Entry"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="project">Project</Label>
            <Select
              value={formData.projectId}
              onValueChange={handleProjectChange}
            >
              <SelectTrigger id="project">
                <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="activity">Activity</Label>
            <Select
              value={formData.activityId}
              onValueChange={(value) => handleChange("activityId", value)}
              disabled={!formData.projectId}
            >
              <SelectTrigger id="activity">
                <SelectValue placeholder="Select an activity" />
              </SelectTrigger>
              <SelectContent>
                {filteredActivities.map((activity) => (
                  <SelectItem key={activity.id} value={activity.id}>
                    {activity.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hours">Hours</Label>
            <Input
              id="hours"
              type="number"
              step="0.5"
              min="0.5"
              max="24"
              value={formData.hours}
              onChange={(e) =>
                handleChange("hours", parseFloat(e.target.value) || 0)
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any additional notes here..."
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              rows={3}
            />
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" onClick={handleSubmit}>
          {initialData.id ? "Update" : "Add"} Entry
        </Button>
      </CardFooter>
    </Card>
  );
};

export default TimeEntryForm;
