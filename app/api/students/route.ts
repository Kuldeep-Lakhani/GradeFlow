import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Student from '@/models/Student';
import Marks from '@/models/Marks';

// GET: Fetch all students
export const GET = async () => {
  try {
    await connectDB();
    const students = await Student.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: students }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Server Error' },
      { status: 500 }
    );
  }
};

// POST: Add a new student
export const POST = async (req: NextRequest) => {
  try {
    await connectDB();
    const body = await req.json();
    const { name, email, age } = body;

    // Validation
    if (!name || !email || age === undefined || age === '') {
      return NextResponse.json(
        { success: false, message: 'Name, email, and age are required' },
        { status: 400 }
      );
    }

    if (Number(age) <= 0) {
      return NextResponse.json(
        { success: false, message: 'Age must be a positive number' },
        { status: 400 }
      );
    }

    const studentExists = await Student.findOne({ email: email.toLowerCase() });
    if (studentExists) {
      return NextResponse.json(
        { success: false, message: 'A student with this email already exists' },
        { status: 400 }
      );
    }

    const student = await Student.create({
      name,
      email: email.toLowerCase(),
      age: Number(age),
    });

    return NextResponse.json({ success: true, data: student }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Database error' },
      { status: 400 }
    );
  }
};

// PUT: Update an existing student
export const PUT = async (req: NextRequest) => {
  try {
    await connectDB();
    const body = await req.json();
    const { id, name, email, age } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Student ID is required for updating' },
        { status: 400 }
      );
    }

    if (!name || !email || age === undefined || age === '') {
      return NextResponse.json(
        { success: false, message: 'Name, email, and age are required' },
        { status: 400 }
      );
    }

    if (Number(age) <= 0) {
      return NextResponse.json(
        { success: false, message: 'Age must be a positive number' },
        { status: 400 }
      );
    }

    // Check for email collision with other students
    const emailConflict = await Student.findOne({
      email: email.toLowerCase(),
      _id: { $ne: id },
    });
    if (emailConflict) {
      return NextResponse.json(
        { success: false, message: 'Another student is already using this email' },
        { status: 400 }
      );
    }

    const student = await Student.findByIdAndUpdate(
      id,
      { name, email: email.toLowerCase(), age: Number(age) },
      { new: true, runValidators: true }
    );

    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Student not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: student }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Database error' },
      { status: 400 }
    );
  }
};

// DELETE: Delete a student and cascade delete their marks
export const DELETE = async (req: NextRequest) => {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Student ID is required' },
        { status: 400 }
      );
    }

    const student = await Student.findByIdAndDelete(id);
    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Student not found' },
        { status: 404 }
      );
    }

    // Cascade delete all marks associated with this student
    await Marks.deleteMany({ studentId: id });

    return NextResponse.json(
      { success: true, message: 'Student and associated marks deleted successfully' },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Server Error' },
      { status: 500 }
    );
  }
};
