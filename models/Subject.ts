import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISubjectDocument extends Document {
  subjectName: string;
  createdAt: Date;
}

const SubjectSchema: Schema<ISubjectDocument> = new Schema(
  {
    subjectName: {
      type: String,
      required: [true, 'Subject name is required'],
      unique: true,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Prevent recompilation of model during hot reloading
const Subject: Model<ISubjectDocument> =
  mongoose.models.Subject || mongoose.model<ISubjectDocument>('Subject', SubjectSchema);

export default Subject;
