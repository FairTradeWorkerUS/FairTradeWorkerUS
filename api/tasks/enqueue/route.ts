// API - Task Enqueue Endpoint
// v2.2.0-400K-CRUISE-CONTROL
// Enqueue background tasks

import { NextRequest, NextResponse } from 'next/server';
import { TaskQueue } from '@/lib/queue/task-queue';

const taskQueue = new TaskQueue(5);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, payload, priority, scheduledFor } = body;

    if (!type || !payload) {
      return NextResponse.json(
        { error: 'type and payload are required' },
        { status: 400 }
      );
    }

    const taskId = taskQueue.enqueue(
      type,
      payload,
      priority || 0,
      scheduledFor ? new Date(scheduledFor) : undefined
    );

    return NextResponse.json({
      taskId,
      queued: true,
      queueSize: taskQueue.size(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
