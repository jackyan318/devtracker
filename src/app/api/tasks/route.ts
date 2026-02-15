import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const createTaskSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(200),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  columnId: z.string(),
});

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, description, dueDate, columnId } = createTaskSchema.parse(body);

    // Verify column belongs to user's project
    const column = await prisma.column.findFirst({
      where: {
        id: columnId,
        project: {
          userId: session.user.id,
        },
      },
      include: {
        tasks: {
          orderBy: { order: 'desc' },
          take: 1,
        },
      },
    });

    if (!column) {
      return NextResponse.json(
        { success: false, error: 'Column not found' },
        { status: 404 }
      );
    }

    const nextOrder = column.tasks.length > 0 ? column.tasks[0].order + 1 : 0;

    const task = await prisma.task.create({
      data: {
        columnId,
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : null,
        order: nextOrder,
      },
      include: {
        subtasks: true,
        tags: true,
      },
    });

    return NextResponse.json({ success: true, data: task }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error('Create task error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
