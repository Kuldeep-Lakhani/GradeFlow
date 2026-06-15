import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Subject from '@/models/Subject';
import Marks from '@/models/Marks';

// GET: Fetch all subjects
export const GET = async () => {
  try {
    await connectDB();
    const subjects = await Subject.find({}).sort({ subjectName: 1 });
    return NextResponse.json({ success: true, data: subjects }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Server Error' },
      { status: 500 }
    );
  }
};

// POST: Add a new subject
export const POST = async (req: NextRequest) => {
  try {
    await connectDB();
    const body = await req.json();
    const { subjectName } = body;

    if (!subjectName || subjectName.trim() === '') {
      return NextResponse.json(
        { success: false, message: 'Subject name is required' },
        { status: 400 }
      );
    }

    // Case-insensitive uniqueness check
    const subjectExists = await Subject.findOne({
      subjectName: { $regex: new RegExp(`^${subjectName.trim()}$`, 'i') },
    });
    if (subjectExists) {
      return NextResponse.json(
        { success: false, message: 'This subject already exists' },
        { status: 400 }
      );
    }

    const subject = await Subject.create({
      subjectName: subjectName.trim(),
    });

    return NextResponse.json({ success: true, data: subject }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Database error' },
      { status: 400 }
    );
  }
};

// PUT: Update an existing subject
export const PUT = async (req: NextRequest) => {
  try {
    await connectDB();
    const body = await req.json();
    const { id, subjectName } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Subject ID is required for updating' },
        { status: 400 }
      );
    }

    if (!subjectName || subjectName.trim() === '') {
      return NextResponse.json(
        { success: false, message: 'Subject name is required' },
        { status: 400 }
      );
    }

    // Check for collision with other subjects
    const subjectConflict = await Subject.findOne({
      subjectName: { $regex: new RegExp(`^${subjectName.trim()}$`, 'i') },
      _id: { $ne: id },
    });
    if (subjectConflict) {
      return NextResponse.json(
        { success: false, message: 'Another subject with this name already exists' },
        { status: 400 }
      );
    }

    const subject = await Subject.findByIdAndUpdate(
      id,
      { subjectName: subjectName.trim() },
      { new: true, runValidators: true }
    );

    if (!subject) {
      return NextResponse.json(
        { success: false, message: 'Subject not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: subject }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Database error' },
      { status: 400 }
    );
  }
};

// DELETE: Delete a subject and cascade delete marks
export const DELETE = async (req: NextRequest) => {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Subject ID is required' },
        { status: 400 }
      );
    }

    const subject = await Subject.findByIdAndDelete(id);
    if (!subject) {
      return NextResponse.json(
        { success: false, message: 'Subject not found' },
        { status: 404 }
      );
    }

    // Cascade delete all marks associated with this subject
    await Marks.deleteMany({ subjectId: id });

    return NextResponse.json(
      { success: true, message: 'Subject and associated marks deleted successfully' },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Server Error' },
      { status: 500 }
    );
  }
};
