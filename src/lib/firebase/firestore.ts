// src/lib/firebase/firestore.ts
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { db } from './config';
import { Task, Subtask } from '../types';

const tasksCollection = collection(db, 'tasks');

// Helper to convert Firestore Timestamps to Dates
const convertTaskDates = (task: any): Task => {
  return {
    ...task,
    deadline: (task.deadline as Timestamp).toDate(),
  } as Task;
};

export const addTask = async (task: Omit<Task, 'id'>): Promise<string> => {
  const docRef = await addDoc(tasksCollection, {
    ...task,
    deadline: Timestamp.fromDate(task.deadline),
  });
  return docRef.id;
};

export const getTasks = async (userId: string): Promise<Task[]> => {
  const q = query(tasksCollection, where('userId', '==', userId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => convertTaskDates({ id: doc.id, ...doc.data() }));
};

export const updateTask = async (taskId: string, updatedData: Partial<Task>): Promise<void> => {
    const taskDoc = doc(db, 'tasks', taskId);

    const dataToUpdate: any = { ...updatedData };

    // Convert Date back to Firestore Timestamp if present
    if (updatedData.deadline) {
        dataToUpdate.deadline = Timestamp.fromDate(updatedData.deadline);
    }
    
    await updateDoc(taskDoc, dataToUpdate);
};

export const deleteTask = async (taskId: string): Promise<void> => {
  const taskDoc = doc(db, 'tasks', taskId);
  await deleteDoc(taskDoc);
};
