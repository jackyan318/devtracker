import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const updateSubtaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  isCompleted: z.boolean().optional(),
});

// PATCH /api/subtasks/[id] - Update a subtask
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const data = updateSubtaskSchema.parse(body);

    // Verify subtask belongs to user's project
    const existingSubtask = await prisma.subtask.findFirst({
      where: {
        id,
        task: {
          column: {
            project: {
              userId: session.user.id,
            },
          },
        },
      },
    });

    if (!existingSubtask) {
      return NextResponse.json(
        { success: false, error: 'Subtask not found' },
        { status: 404 }
      );
    }

    const subtask = await prisma.subtask.update({
      where: { id },
      data: {
        title: data.title,
        isCompleted: data.isCompleted,
      },
    });

    return NextResponse.json({ success: true, data: subtask });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error('Update subtask error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/subtasks/[id] - Delete a subtask
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Verify subtask belongs to user's project
    const existingSubtask = await prisma.subtask.findFirst({
      where: {
        id,
        task: {
          column: {
            project: {
              userId: session.user.id,
            },
          },
        },
      },
    });

    if (!existingSubtask) {
      return NextResponse.json(
        { success: false, error: 'Subtask not found' },
        { status: 404 }
      );
    }

    await prisma.subtask.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete subtask error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
