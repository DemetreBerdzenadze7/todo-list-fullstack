export interface Todo {
  _id: string;
  task: string;
  completed: boolean;
  userId: string;
  createdAt: string;
}

export type Filter = "All" | "Active" | "Completed";
