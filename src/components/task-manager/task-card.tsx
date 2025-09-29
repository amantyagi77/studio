"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
  Sparkles,
  Trash2,
  GripVertical,
  Calendar,
  Plus,
  Loader2,
} from "lucide-react";
import { Task, TaskPriority } from "@/lib/types";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  onUpdate: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onGenerateSubtasks: (taskId: string) => void;
  isGeneratingSubtasks: boolean;
}

const priorityVariant: Record<TaskPriority, "destructive" | "secondary" | "outline"> = {
  [TaskPriority.High]: "destructive",
  [TaskPriority.Medium]: "secondary",
  [TaskPriority.Low]: "outline",
};

export function TaskCard({
  task,
  onUpdate,
  onDelete,
  onGenerateSubtasks,
  isGeneratingSubtasks,
}: TaskCardProps) {
  const [newSubtask, setNewSubtask] = useState("");

  const handleSubtaskChange = (subtaskId: string, completed: boolean) => {
    const newSubtasks = task.subtasks.map((sub) =>
      sub.id === subtaskId ? { ...sub, completed } : sub
    );
    onUpdate({ ...task, subtasks: newSubtasks });
  };

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    const newSubtasks = [
      ...task.subtasks,
      {
        id: `sub-${task.id}-${Date.now()}`,
        title: newSubtask,
        completed: false,
      },
    ];
    onUpdate({ ...task, subtasks: newSubtasks });
    setNewSubtask("");
  };

  const handleDeleteSubtask = (subtaskId: string) => {
    const newSubtasks = task.subtasks.filter((sub) => sub.id !== subtaskId);
    onUpdate({ ...task, subtasks: newSubtasks });
  };

  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const progress =
    task.subtasks.length > 0
      ? (completedSubtasks / task.subtasks.length) * 100
      : task.status === "Done"
      ? 100
      : 0;

  return (
    <Card className="bg-card shadow-md hover:shadow-xl transition-shadow duration-300 group">
      <CardHeader className="flex flex-row items-start gap-4 space-y-0 p-4">
        <GripVertical
          className="h-5 w-5 text-muted-foreground mt-1 cursor-grab"
          aria-label="Drag to reorder"
        />
        <div className="flex-1 space-y-1">
          <CardTitle className="text-base font-semibold">{task.title}</CardTitle>
          {task.description && (
            <p className="text-sm text-muted-foreground">{task.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-muted-foreground pt-1">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>{format(task.deadline, "MMM d")}</span>
            </div>
            <Badge variant={priorityVariant[task.priority]} className="text-xs font-normal">
              {task.priority}
            </Badge>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onDelete(task.id)}
        >
          <Trash2 className="h-4 w-4" />
          <span className="sr-only">Delete task</span>
        </Button>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {(task.subtasks.length > 0 || isGeneratingSubtasks) && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">Progress</span>
              <span className="text-xs font-semibold">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        <div className="space-y-2">
          {isGeneratingSubtasks && (
            <div className="flex items-center gap-2 p-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span>Generating sub-tasks...</span>
            </div>
          )}
          {!isGeneratingSubtasks &&
            task.subtasks.map((subtask) => (
              <div
                key={subtask.id}
                className="flex items-center gap-2 group/subtask"
              >
                <Checkbox
                  id={`subtask-${subtask.id}`}
                  checked={subtask.completed}
                  onCheckedChange={(checked) =>
                    handleSubtaskChange(subtask.id, !!checked)
                  }
                />
                <label
                  htmlFor={`subtask-${subtask.id}`}
                  className={cn(
                    "flex-1 text-sm",
                    subtask.completed && "line-through text-muted-foreground"
                  )}
                >
                  {subtask.title}
                </label>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover/subtask:opacity-100 transition-opacity"
                  onClick={() => handleDeleteSubtask(subtask.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0 border-t mt-4 flex flex-col gap-2 items-stretch">
        <div className="flex items-center gap-2">
          <Input
            placeholder="Add a new sub-task..."
            className="h-8 flex-1"
            value={newSubtask}
            onChange={(e) => setNewSubtask(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddSubtask()}
          />
          <Button size="sm" variant="ghost" onClick={handleAddSubtask}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onGenerateSubtasks(task.id)}
          disabled={isGeneratingSubtasks}
        >
          <Sparkles className="mr-2 h-4 w-4 text-accent" />
          Smart Split Task
        </Button>
      </CardFooter>
    </Card>
  );
}
