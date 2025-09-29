// src/components/task-manager/task-manager.tsx
"use client";

import { useState, useEffect } from "react";
import { Plus, Calendar as CalendarIcon, Loader2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";

const columns: { title: TaskStatus; id: TaskStatus }[] = [
  { title: TaskStatus.ToDo, id: TaskStatus.ToDo },
  { title: TaskStatus.InProgress, id: TaskStatus.InProgress },
  { title: TaskStatus.Done, id: TaskStatus.Done },
];

const initialTasks: Task[] = [
    {
      id: "task-1",
      title: "Plan a trip to Japan",
      description: "Book flights, hotels, and plan itinerary for a 2-week trip.",
      deadline: new Date(new Date().setDate(new Date().getDate() + 30)),
      priority: TaskPriority.High,
      status: TaskStatus.ToDo,
      subtasks: [],
    },
    {
        id: "task-2",
        title: "Write a novel",
        description: "Finish the first draft of the sci-fi novel.",
        deadline: new Date(new Date().setDate(new Date().getDate() + 365)),
        priority: TaskPriority.Medium,
        status: TaskStatus.ToDo,
        subtasks: [
            { id: "sub-1", title: "Outline the plot", completed: true },
            { id: "sub-2", title: "Develop main characters", completed: false },
        ],
    },
    {
        id: "task-3",
        title: "Complete the weekly report",
        description: "Compile sales and marketing data for the weekly executive meeting.",
        deadline: new Date(new Date().setDate(new Date().getDate() + 2)),
        priority: TaskPriority.High,
        status: TaskStatus.InProgress,
        subtasks: [],
    },
     {
        id: "task-4",
        title: "Grocery shopping",
        description: "Buy groceries for the week.",
        deadline: new Date(new Date().setDate(new Date().getDate() + 1)),
        priority: TaskPriority.Low,
        status: TaskStatus.Done,
        subtasks: [
             { id: "sub-3", title: "Milk", completed: true },
             { id: "sub-4", title: "Bread", completed: true },
        ],
    },
];

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [newTaskDeadline, setNewTaskDeadline] = useState<Date | undefined>(
    new Date()
  );
  const [loadingSubtasks, setLoadingSubtasks] = useState<{ [key: string]: boolean }>({});
  const { toast } = useToast();

  useEffect(() => {
    // Simulate loading tasks from a local source or an API in a real app
    setTasks(initialTasks);
    setLoading(false);
  }, []);

  const handleAddTask = () => {
    if (!newTaskTitle.trim() || !newTaskDeadline) return;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: newTaskTitle,
      description: newTaskDescription,
      deadline: newTaskDeadline,
      priority: TaskPriority.Medium,
      status: TaskStatus.ToDo,
      subtasks: [],
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle("");
    setNewTaskDescription("");
    setNewTaskDeadline(new Date());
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

      updateTask({ ...task, subtasks: [...task.subtasks, ...newSubtasks] });
    } catch (error) {
      console.error("Failed to generate subtasks:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not generate sub-tasks. Please try again.",
      });
    } finally {
      setLoadingSubtasks((prev) => ({ ...prev, [taskId]: false }));
    }
  };

  if (loading) {
     return (
        <div className="flex justify-center items-center p-10">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
     );
  }

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardContent className="p-4 md:p-6 space-y-4">
          <div className="flex flex-col gap-4 md:flex-row">
            <Input
              placeholder="e.g., Plan a trip to Japan"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.g.target.value)}
              className="flex-grow text-base"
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
          </div>
          <Textarea
            placeholder="Add a more detailed description..."
            value={newTaskDescription}
            onChange={(e) => setNewTaskDescription(e.target.value)}
            className="text-base"
          />
           <Button onClick={handleAddTask} className="w-full">
              <Plus className="mr-2" /> Add Task
            </Button>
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
