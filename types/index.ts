export interface Student {
  _id: string;
  id?: string; // standard interface compatibility
  name: string;
  email: string;
  age: number;
  createdAt?: string;
}

export interface Subject {
  _id: string;
  id?: string;
  subjectName: string;
  createdAt?: string;
}

export interface Marks {
  _id: string;
  id?: string;
  studentId: string | Student;
  subjectId: string | Subject;
  marks: number;
  createdAt?: string;
}

export interface MarksPopulated {
  _id: string;
  id?: string;
  studentId: Student;
  subjectId: Subject;
  marks: number;
  createdAt?: string;
}

export interface StudentFormData {
  name: string;
  email: string;
  age: number | '';
}

export interface SubjectFormData {
  subjectName: string;
}

export interface MarksFormData {
  studentId: string;
  subjectId: string;
  marks: number | '';
}
