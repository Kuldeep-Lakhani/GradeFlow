import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMarksDocument extends Document {
  studentId: mongoose.Types.ObjectId;
  subjectId: mongoose.Types.ObjectId;
  marks: number;
  createdAt: Date;
}

const MarksSchema: Schema<IMarksDocument> = new Schema(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student ID is required'],
    },
    subjectId: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject ID is required'],
    },
    marks: {
      type: Number,
      required: [true, 'Marks are required'],
      min: [0, 'Marks must be at least 0'],
      max: [100, 'Marks cannot exceed 100'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Compound index to ensure uniqueness for each student-subject combination
MarksSchema.index({ studentId: 1, subjectId: 1 }, { unique: true });

// Prevent recompilation of model during hot reloading
const Marks: Model<IMarksDocument> =
  mongoose.models.Marks || mongoose.model<IMarksDocument>('Marks', MarksSchema);

export default Marks;
