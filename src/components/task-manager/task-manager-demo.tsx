"use client";

import { useState } from "react";
import { Plus, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Task, TaskStatus, TaskPriority, Subtask } from "@/lib/types";
import { TaskCard } from "./task-card";
import { generateSubtasks } from "@/ai/flows/smart-subtask-generation";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const initialTasks: Task[] = [
  {
    id: "task-1",
    title: "Launch new marketing campaign for Q3",
    deadline: new Date(new Date().setDate(new Date().getDate() + 14)),
    priority: TaskPriority.High,
    status: TaskStatus.InProgress,
    subtasks: [
      { id: "sub-1-1", title: "Define campaign goals and KPIs", completed: true },
      { id: "sub-1-2", title: "Develop creative assets (images, videos)", completed: true },
      { id: "sub-1-3", title: "Write ad copy and social media posts", completed: false },
      { id: "sub-1-4", title: "Setup and configure ad platforms", completed: false },
    ],
  },
  {
    id: "task-2",
    title: "Develop user authentication feature",
    deadline: new Date(new Date().setDate(new Date().getDate() + 21)),
    priority: TaskPriority.High,
    status: TaskStatus.Backlog,
    subtasks: [],
  },
  {
    id: "task-3",
    title: "Organize company offsite event",
    deadline: new Date(new Date().setDate(new Date().getDate() + 30)),
    priority: TaskPriority.Medium,
    status: TaskStatus.Backlog,
    subtasks: [
      { id: "sub-3-1", title: "Finalize budget and get approval", completed: true },
      { id: "sub-3-2", title: "Scout and book venue", completed: false },
    ],
  },
  {
    id: "task-4",
    title: "Update privacy policy documentation",
    deadline: new Date(new Date().setDate(new Date().getDate() + 5)),
    priority: TaskPriority.Low,
    status: TaskStatus.Done,
    subtasks: [
      { id: "sub-4-1", title: "Review new GDPR guidelines", completed: true },
      { id: "sub-4-2", title: "Draft changes with legal team", completed: true },
      { id: "sub-4-3", title: "Publish updated policy on website", completed: true },
    ],
  },
];

const columns: { title: TaskStatus; id: TaskStatus }[] = [
  { title: TaskStatus.Backlog, id: TaskStatus.Backlog },
  { title: TaskStatus.InProgress, id: TaskStatus.InProgress },
  { title: TaskStatus.Done, id: TaskStatus.Done },
];

export default function TaskManagerDemo() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDeadline, setNewTaskDeadline] = useState<Date | undefined>(
    new Date()
  );
  const [loadingSubtasks, setLoadingSubtasks] = useState<{ [key: string]: boolean }>({});
  const { toast } = useToast();

  const handleAddTask = () => {
    if (!newTaskTitle.trim() || !newTaskDeadline) return;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: newTaskTitle,
      deadline: newTaskDeadline,
      priority: TaskPriority.Medium,
      status: TaskStatus.Backlog,
      subtasks: [],
    };
    setTasks([newTask, ...tasks]);
    setNewTaskTitle("");
  };

  const updateTask = (updatedTask: Task) => {
    setTasks(tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
  };

  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter((task) => task.id !== taskId));
  };

  const handleGenerateSubtasks = async (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    setLoadingSubtasks((prev) => ({ ...prev, [taskId]: true }));

    try {
      const result = await generateSubtasks({ task: task.title });
      const newSubtasks: Subtask[] = result.subtasks.map((sub, index) => ({
        id: `sub-${taskId}-${index}-${Date.now()}`,
        title: sub,
        completed: false,
      }));

      updateTask({ ...task, subtasks: newSubtasks });
    } catch (error) {
      console.error("Failed to generate subtasks:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not generate sub-tasks. Please try again.",
      });
      // Revert subtasks to original state if AI fails
      const originalTask = initialTasks.find(t => t.id === taskId) ?? task;
      updateTask({ ...task, subtasks: originalTask.subtasks });
    } finally {
      setLoadingSubtasks((prev) => ({ ...prev, [taskId]: false }));
    }
  };

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardContent className="p-4 md:p-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <Input
              placeholder="e.g., Plan a trip to Japan"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="flex-grow text-base"
              onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
            />
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal md:w-[280px]",
                    !newTaskDeadline && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {newTaskDeadline ? (
                    format(newTaskDeadline, "PPP")
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={newTaskDeadline}
                  onSelect={setNewTaskDeadline}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <Button onClick={handleAddTask} className="w-full md:w-auto">
              <Plus className="mr-2" /> Add Task
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {columns.map((column) => (
          <div key={column.id} className="rounded-lg bg-muted/50 p-4">
            <h2 className="text-lg font-semibold tracking-tight mb-4">
              {column.title}
            </h2>
            <div className="space-y-4">
              {tasks
                .filter((task) => task.status === column.id)
                .map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onUpdate={updateTask}
                    onDelete={deleteTask}
                    onGenerateSubtasks={handleGenerateSubtasks}
                    isGeneratingSubtasks={loadingSubtasks[task.id] || false}
                  />
                ))}
              {tasks.filter((task) => task.status === column.id).length === 0 && (
                <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg">
                  <p className="text-muted-foreground">Drag tasks here</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
