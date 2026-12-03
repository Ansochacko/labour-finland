export function grossFromHourly(hourly: number, hoursPerWeek: number) {
  const weekly = hourly * hoursPerWeek;
  const annual = weekly * 52;
  const monthly = annual / 12;
  return { weekly, monthly, annual };
}
