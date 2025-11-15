import { Document, Model } from "mongoose";

interface MonthData {
  month: string;
  count: number;
}

export async function generateLast12MonthData<T extends Document>(
  model: Model<T>
): Promise<{ last12Month: MonthData[] }> {
  const last12Month: MonthData[] = [];

  const now = new Date();

  for (let i = 11; i >= 0; i--) {
    const year = now.getFullYear();
    const month = now.getMonth() - i;

    const startDate = new Date(year, month, 1);       
    const endDate = new Date(year, month + 1, 1);    

    const monthLabel = startDate.toLocaleString("en-EN", {
      month: "short",
      year: "numeric",
    });

    const count = await model.countDocuments({
      createdAt: { $gte: startDate, $lt: endDate },
    });

    last12Month.push({ month: monthLabel, count });
  }

  return { last12Month };
}