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
import { useAuth } from "../auth-provider";
import { addTask, getTasks, updateTask as updateTaskInDb, deleteTask as deleteTaskInDb } from "@/lib/firebase/firestore";

const columns: { title: TaskStatus; id: TaskStatus }[] = [
  { title: TaskStatus.ToDo, id: TaskStatus.ToDo },
  { title: TaskStatus.InProgress, id: TaskStatus.InProgress },
  { title: TaskStatus.Done, id: TaskStatus.Done },
];

export default function TaskManager() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDeadline, setNewTaskDeadline] = useState<Date | undefined>(
    new Date()
  );
  const [loadingSubtasks, setLoadingSubtasks] = useState<{ [key: string]: boolean }>({});
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      setLoading(true);
      getTasks(user.uid)
        .then((userTasks) => {
          setTasks(userTasks);
          setLoading(false);
        })
        .catch(error => {
          console.error("Error fetching tasks:", error);
          toast({
            variant: "destructive",
            title: "Error",
            description: "Could not fetch tasks.",
          });
          setLoading(false);
        });
    } else {
      setTasks([]);
      setLoading(false);
    }
  }, [user, toast]);

  const handleAddTask = async () => {
    if (!newTaskTitle.trim() || !newTaskDeadline || !user) return;

    const newTaskData: Omit<Task, 'id'> = {
      title: newTaskTitle,
      deadline: newTaskDeadline,
      priority: TaskPriority.Medium,
      status: TaskStatus.ToDo,
      subtasks: [],
      userId: user.uid,
    };

    try {
      const newTaskId = await addTask(newTaskData);
      const newTaskWithId: Task = { ...newTaskData, id: newTaskId };
      setTasks([newTaskWithId, ...tasks]);
      setNewTaskTitle("");
      setNewTaskDeadline(new Date());
    } catch(error) {
       console.error("Failed to add task:", error);
       toast({
         variant: "destructive",
         title: "Database Error",
         description: "Could not save the task. Please try again.",
       });
    }
  };

  const updateTask = async (updatedTask: Task) => {
    setTasks(tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
    try {
        await updateTaskInDb(updatedTask.id, updatedTask);
    } catch (error) {
        console.error("Failed to update task:", error);
        toast({
            variant: "destructive",
            title: "Database Error",
            description: "Could not save your changes. Please try again.",
        });
        // Revert UI change if DB update fails
        const userTasks = await getTasks(user!.uid);
        setTasks(userTasks);
    }
  };

  const deleteTask = async (taskId: string) => {
    const originalTasks = tasks;
    setTasks(tasks.filter((task) => task.id !== taskId));
    try {
        await deleteTaskInDb(taskId);
    } catch(error) {
        console.error("Failed to delete task:", error);
        toast({
            variant: "destructive",
            title: "Database Error",
            description: "Could not delete the task. Please try again.",
        });
        setTasks(originalTasks);
    }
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

      await updateTask({ ...task, subtasks: [...task.subtasks, ...newSubtasks] });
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

  if (!user) {
    return (
        <Card className="shadow-lg text-center">
            <CardContent className="p-10">
                <p className="text-lg text-muted-foreground">Please log in to manage your tasks.</p>
            </CardContent>
        </Card>
    )
  }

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
