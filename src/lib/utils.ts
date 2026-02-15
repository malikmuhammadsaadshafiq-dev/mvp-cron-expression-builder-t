import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { parseExpression } from "cron-parser";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCronToHuman(expression: string): string {
  const parts = expression.split(' ');
  if (parts.length !== 5) return "Invalid cron expression";
  
  const [minute, hour, day, month, weekday] = parts;
  
  if (expression === '0 * * * *') return "Every hour";
  if (expression === '0 0 * * *') return "Daily at midnight";
  if (expression === '0 2 * * *') return "Daily at 2:00 AM";
  if (expression === '0 0 * * 0') return "Every Sunday at midnight";
  if (expression === '0 9 * * 1') return "Every Monday at 9:00 AM";
  if (expression === '0 2 * * 1') return "Every Monday at 2:00 AM";
  if (expression === '0 2 1 * *') return "Monthly on the 1st at 2:00 AM";
  if (expression === '0 9 * * 1-5') return "At 9:00 AM, Monday through Friday";
  if (expression === '*/5 * * * *') return "Every 5 minutes";
  
  let text = "";
  
  if (minute === '*' && hour === '*') {
    text = "Every minute";
  } else if (minute.startsWith('*/')) {
    const interval = minute.replace('*/', '');
    if (hour === '*') {
      text = `Every ${interval} minutes`;
    } else {
      text = `At minute ${interval} past every hour`;
    }
  } else if (hour === '*') {
    text = `At ${minute} minutes past every hour`;
  } else if (minute === '0' && hour !== '*') {
    const hourNum = parseInt(hour);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const hour12 = hourNum % 12 || 12;
    text = `At ${hour12}:00 ${ampm}`;
  } else {
    const hourNum = parseInt(hour);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const hour12 = hourNum % 12 || 12;
    text = `At ${hour12}:${minute.padStart(2, '0')} ${ampm}`;
  }
  
  if (day !== '*') {
    if (day.includes(',')) {
      text += `, on days ${day} of the month`;
    } else {
      text += `, on day ${day} of the month`;
    }
  }
  
  if (month !== '*') {
    const months = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    if (month.includes(',')) {
      const monthNames = month.split(',').map(m => months[parseInt(m)] || m).join(', ');
      text += `, in ${monthNames}`;
    } else {
      text += `, in ${months[parseInt(month)] || month}`;
    }
  }
  
  if (weekday !== '*') {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    if (weekday.includes(',')) {
      const dayNames = weekday.split(',').map(d => days[parseInt(d)] || d).join(', ');
      text += `, on ${dayNames}`;
    } else if (weekday === '1-5') {
      text += `, Monday through Friday`;
    } else if (weekday === '0-6') {
      text += `, every day`;
    } else {
      text += `, on ${days[parseInt(weekday)] || weekday}`;
    }
  } else if (day === '*' && month === '*') {
    text += `, daily`;
  }
  
  return text;
}

export function getNextRuns(expression: string, count: number = 10): Date[] {
  try {
    const interval = parseExpression(expression);
    const dates: Date[] = [];
    for (let i = 0; i < count; i++) {
      dates.push(interval.next().toDate());
    }
    return dates;
  } catch {
    return [];
  }
}

export function validateCronExpression(expression: string): boolean {
  try {
    parseExpression(expression);
    return true;
  } catch {
    return false;
  }
}