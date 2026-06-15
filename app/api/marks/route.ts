import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Marks from '@/models/Marks';
import Student from '@/models/Student';
import Subject from '@/models/Subject';

// GET: Fetch all marks records (populated with Student and Subject data)
export const GET = async () => {
  try {
    await connectDB();
    // Explicitly reference Student and Subject models to register them in Mongoose before populating
    const marks = await Marks.find({})
      .populate({ path: 'studentId', model: Student })
      .populate({ path: 'subjectId', model: Subject })
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: marks }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Server Error' },
      { status: 500 }
    );
  }
};

// POST: Add a new marks record
export const POST = async (req: NextRequest) => {
  try {
    await connectDB();
    const body = await req.json();
    const { studentId, subjectId, marks } = body;

    // Validation
    if (!studentId || !subjectId || marks === undefined || marks === '') {
      return NextResponse.json(
        { success: false, message: 'Student, Subject, and Marks are required' },
        { status: 400 }
      );
    }

    const marksNum = Number(marks);
    if (isNaN(marksNum) || marksNum < 0 || marksNum > 100) {
      return NextResponse.json(
        { success: false, message: 'Marks must be a number between 0 and 100' },
        { status: 400 }
      );
    }

    // Verify student and subject exist
    const student = await Student.findById(studentId);
    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Selected Student does not exist' },
        { status: 400 }
      );
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return NextResponse.json(
        { success: false, message: 'Selected Subject does not exist' },
        { status: 400 }
      );
    }

    // Verify duplicate combination
    const existingMarks = await Marks.findOne({ studentId, subjectId });
    if (existingMarks) {
      return NextResponse.json(
        {
          success: false,
          message: `Marks already recorded for ${student.name} in ${subject.subjectName}`,
        },
        { status: 400 }
      );
    }

    const newMarks = await Marks.create({
      studentId,
      subjectId,
      marks: marksNum,
    });

    const populatedMarks = await Marks.findById(newMarks._id)
      .populate({ path: 'studentId', model: Student })
      .populate({ path: 'subjectId', model: Subject });

    return NextResponse.json({ success: true, data: populatedMarks }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Database error' },
      { status: 400 }
    );
  }
};

// PUT: Update an existing marks record
export const PUT = async (req: NextRequest) => {
  try {
    await connectDB();
    const body = await req.json();
    const { id, studentId, subjectId, marks } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Marks record ID is required for updating' },
        { status: 400 }
      );
    }

    if (!studentId || !subjectId || marks === undefined || marks === '') {
      return NextResponse.json(
        { success: false, message: 'Student, Subject, and Marks are required' },
        { status: 400 }
      );
    }

    const marksNum = Number(marks);
    if (isNaN(marksNum) || marksNum < 0 || marksNum > 100) {
      return NextResponse.json(
        { success: false, message: 'Marks must be a number between 0 and 100' },
        { status: 400 }
      );
    }

    // Verify student and subject exist
    const student = await Student.findById(studentId);
    if (!student) {
      return NextResponse.json(
        { success: false, message: 'Selected Student does not exist' },
        { status: 400 }
      );
    }

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return NextResponse.json(
        { success: false, message: 'Selected Subject does not exist' },
        { status: 400 }
      );
    }

    // Check for collision with another marks record for same student & subject
    const conflict = await Marks.findOne({
      studentId,
      subjectId,
      _id: { $ne: id },
    });
    if (conflict) {
      return NextResponse.json(
        {
          success: false,
          message: 'Marks for this student and subject are already recorded in another entry',
        },
        { status: 400 }
      );
    }

    const updatedMarks = await Marks.findByIdAndUpdate(
      id,
      { studentId, subjectId, marks: marksNum },
      { new: true, runValidators: true }
    )
      .populate({ path: 'studentId', model: Student })
      .populate({ path: 'subjectId', model: Subject });

    if (!updatedMarks) {
      return NextResponse.json(
        { success: false, message: 'Marks record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updatedMarks }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Database error' },
      { status: 400 }
    );
  }
};

// DELETE: Delete a marks record
export const DELETE = async (req: NextRequest) => {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Marks record ID is required' },
        { status: 400 }
      );
    }

    const marks = await Marks.findByIdAndDelete(id);
    if (!marks) {
      return NextResponse.json(
        { success: false, message: 'Marks record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, message: 'Marks record deleted successfully' },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Server Error' },
      { status: 500 }
    );
  }
};
