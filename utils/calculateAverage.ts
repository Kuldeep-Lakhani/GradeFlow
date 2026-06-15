/**
 * Calculates the average score from an array of numbers.
 * Incorporates ES6+ array methods filter(), map(), and reduce().
 * 
 * @param marks Array of number grades (0-100)
 * @returns Average mark rounded to 2 decimal places, or 0 if array is empty
 */
export const calculateAverage = (marks: number[]): number => {
  if (!marks || marks.length === 0) {
    return 0;
  }

  // 1. Filter out invalid marks (must be numbers and within 0-100 range)
  const validMarks = marks.filter(
    (mark) => typeof mark === 'number' && mark >= 0 && mark <= 100
  );

  if (validMarks.length === 0) {
    return 0;
  }

  // 2. Map grades (can be used to extract values, or ensure float conversion)
  const mappedMarks = validMarks.map((mark) => Number(mark));

  // 3. Reduce to sum all values
  const sum = mappedMarks.reduce((total, current) => total + current, 0);

  // Calculate average
  const average = sum / mappedMarks.length;

  // Round to 2 decimal places
  return Math.round(average * 100) / 100;
};

export default calculateAverage;
