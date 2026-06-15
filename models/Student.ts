import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IStudentDocument extends Document {
  name: string;
  email: string;
  age: number;
  createdAt: Date;
}

const StudentSchema: Schema<IStudentDocument> = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [1, 'Age must be positive'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Prevent recompilation of model during hot reloading
const Student: Model<IStudentDocument> =
  mongoose.models.Student || mongoose.model<IStudentDocument>('Student', StudentSchema);

export default Student;
