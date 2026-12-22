import { useState } from "react";

import type { Filter } from "@/types/todo";

const useFilter = () => {
  const [todoFilter, setTodoFilter] = useState<Filter>("All");

  return { todoFilter, setTodoFilter };
};

export default useFilter;
