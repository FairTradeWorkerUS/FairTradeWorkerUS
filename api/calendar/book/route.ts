// CRM-Forged C05: Calendar booking with double-booking prevention
// Uses DB exclusion constraint and returns conflicts if race condition detected

import { NextRequest, NextResponse } from 'next/server';
import { withRequestId, getRequestId } from '@/middleware/requestId';
import { supabaseAdmin } from '@/api/lib/db';

async function handleBookSlot(request: NextRequest, requestId: string): Promise<Response> {
  try {
    const body = await request.json();
    const { contractorId, startTime, endTime, appointmentId } = body;

    if (!contractorId || !startTime || !endTime) {
      return NextResponse.json(
        { error: 'contractorId, startTime, and endTime required' },
        { status: 400 }
      );
    }

    // Call database function to atomically book slot
    const { data, error } = await supabaseAdmin!.rpc('book_calendar_slot', {
      p_contractor_id: contractorId,
      p_start_time: startTime,
      p_end_time: endTime,
      p_appointment_id: appointmentId || null,
    });

    if (error) {
      // Check if it's a constraint violation (overlap)
      if (error.code === 'P0001' || error.message.includes('overlapping')) {
        // Fetch alternative available slots
        const { data: alternatives } = await supabaseAdmin!
          .from('calendar_slots')
          .select('id, start_time, end_time')
          .eq('contractor_id', contractorId)
          .eq('status', 'available')
          .gte('start_time', startTime)
          .order('start_time')
          .limit(5);

        return NextResponse.json(
          {
            conflict: true,
            error: 'Time slot already booked',
            alternative_slots: alternatives || [],
          },
          { status: 409 } // Conflict
        );
      }

      throw error;
    }

    if (data && data.length > 0 && !data[0].success) {
      // Booking failed due to conflicts
      const { data: alternatives } = await supabaseAdmin!
        .from('calendar_slots')
        .select('id, start_time, end_time')
        .eq('contractor_id', contractorId)
        .eq('status', 'available')
        .gte('start_time', startTime)
        .order('start_time')
        .limit(5);

      return NextResponse.json(
        {
          conflict: true,
          error: 'Time slot conflict detected',
          alternative_slots: alternatives || [],
        },
        { status: 409 }
      );
    }

    // Success
    return NextResponse.json(
      {
        success: true,
        slotId: data[0]?.slot_id,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error(`[${requestId}] Calendar booking error:`, error);
    return NextResponse.json(
      { error: error.message || 'Booking failed' },
      { status: 500 }
    );
  }
}

export const POST = withRequestId(handleBookSlot);
