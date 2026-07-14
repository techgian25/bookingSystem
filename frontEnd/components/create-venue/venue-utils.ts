export function getDiscountAmount(price: number, type: "percentage" | "fixed", value: number) {
  if (type === "percentage") {
    return Math.round((price * Math.min(value, 100)) / 100);
  }

  return Math.min(Math.max(value, 0), price);
}

export function generateSlots(count: number, startMinutes: number, durationMinutes: number, price: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: `slot-${crypto.randomUUID()}`,
    startMinutes: startMinutes + index * durationMinutes,
    durationMinutes,
    price,
  }));
}

export function parseTimeLabel(value: string) {
  const [timePart, meridiem] = value.trim().split(" ");
  const [hoursText, minutesText] = timePart.split(":");
  const hours = Number(hoursText);
  const minutes = Number(minutesText);
  const normalizedHours = meridiem === "PM" && hours !== 12 ? hours + 12 : meridiem === "AM" && hours === 12 ? 0 : hours;
  return normalizedHours * 60 + minutes;
}

export function formatTimeLabel(minutes: number) {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const meridiem = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, "0")}:${String(mins).padStart(2, "0")} ${meridiem}`;
}

export function formatDurationLabel(minutes: number) {
  if (minutes % 60 === 0) {
    const hours = minutes / 60;
    return `${hours} Hour${hours === 1 ? "" : "s"}`;
  }

  return `${minutes} Minutes`;
}

export function formatCurrency(value: number) {
  return `₹ ${value.toLocaleString("en-IN")}`;
}
