// Safety Heartbeat Edge Function
// Runs periodically to check for overdue trips and send alerts

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const TWILIO_ACCOUNT_SID = Deno.env.get('TWILIO_ACCOUNT_SID');
const TWILIO_AUTH_TOKEN = Deno.env.get('TWILIO_AUTH_TOKEN');
const TWILIO_PHONE_NUMBER = Deno.env.get('TWILIO_PHONE_NUMBER');

const ALERT_DELAYS = {
  1: 0,   // Level 1: Immediate SMS to organizer
  2: 30,  // Level 2: 30 min later - SMS to emergency contacts
  3: 60,  // Level 3: 60 min later - Alert all participants
};

serve(async (req) => {
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    
    console.log('Running safety heartbeat check...');

    // Find overdue trips (not closed, past expected end + buffer)
    const now = new Date();
    
    const { data: overdueTrips, error } = await supabase
      .from('active_trips')
      .select(`
        *,
        organizer:profiles!organizer_id(
          id, 
          display_name, 
          emergency_contact_name,
          emergency_contact_phone
        ),
        event:events(
          id,
          title,
          bookings(
            user:profiles(
              id,
              display_name,
              emergency_contact_phone
            )
          )
        )
      `)
      .is('closed_at', null);

    if (error) {
      console.error('Error fetching trips:', error);
      return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }

    let alertsSent = 0;

    for (const trip of overdueTrips || []) {
      const expectedEndWithBuffer = new Date(
        new Date(trip.expected_end).getTime() + trip.buffer_minutes * 60 * 1000
      );

      if (now <= expectedEndWithBuffer) {
        // Not overdue yet
        continue;
      }

      const minutesOverdue = Math.floor(
        (now.getTime() - expectedEndWithBuffer.getTime()) / (60 * 1000)
      );

      console.log(`Trip ${trip.id} is ${minutesOverdue} minutes overdue`);

      // Determine alert level
      let newAlertLevel = trip.alert_level;
      
      if (trip.alert_level === 0 && minutesOverdue >= ALERT_DELAYS[1]) {
        newAlertLevel = 1;
      } else if (trip.alert_level === 1 && minutesOverdue >= ALERT_DELAYS[2]) {
        newAlertLevel = 2;
      } else if (trip.alert_level === 2 && minutesOverdue >= ALERT_DELAYS[3]) {
        newAlertLevel = 3;
      }

      if (newAlertLevel > trip.alert_level) {
        // Send alerts based on level
        await sendAlerts(trip, newAlertLevel);
        
        // Update trip alert level
        await supabase
          .from('active_trips')
          .update({
            alert_level: newAlertLevel,
            last_alert_at: now.toISOString(),
          })
          .eq('id', trip.id);

        alertsSent++;
      }
    }

    console.log(`Heartbeat complete. Alerts sent: ${alertsSent}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        checked: overdueTrips?.length || 0,
        alertsSent 
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Heartbeat error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});

async function sendAlerts(trip: any, level: number) {
  const eventTitle = trip.event?.title || 'Rafting Trip';
  
  switch (level) {
    case 1: {
      // Alert organizer
      const organizerPhone = trip.organizer?.emergency_contact_phone;
      if (organizerPhone) {
        await sendSMS(
          organizerPhone,
          `🚨 RaftUp Safety Alert: Your trip "${eventTitle}" has not been closed. Please confirm everyone is safe by opening the app and closing the trip, or reply to this message.`
        );
      }
      console.log(`Level 1 alert sent to organizer for trip ${trip.id}`);
      break;
    }

    case 2: {
      // Alert organizer's emergency contact
      const emergencyPhone = trip.organizer?.emergency_contact_phone;
      const emergencyName = trip.organizer?.emergency_contact_name;
      if (emergencyPhone) {
        await sendSMS(
          emergencyPhone,
          `⚠️ RaftUp Emergency: ${trip.organizer?.display_name}'s rafting trip "${eventTitle}" is overdue and they haven't responded. Please try to contact them or local authorities if unreachable.`
        );
      }
      console.log(`Level 2 alert sent to emergency contact for trip ${trip.id}`);
      break;
    }

    case 3: {
      // Alert all participants
      const bookings = trip.event?.bookings || [];
      for (const booking of bookings) {
        const participantPhone = booking.user?.emergency_contact_phone;
        if (participantPhone) {
          await sendSMS(
            participantPhone,
            `🆘 RaftUp Alert: The rafting trip "${eventTitle}" you participated in is significantly overdue. If you're safe, please contact the organizer. If you're aware of any emergency, please contact local authorities.`
          );
        }
      }
      console.log(`Level 3 alerts sent to all participants for trip ${trip.id}`);
      break;
    }
  }
}

async function sendSMS(to: string, message: string) {
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
    console.log('Twilio not configured, skipping SMS:', { to, message });
    return;
  }

  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          To: to,
          From: TWILIO_PHONE_NUMBER,
          Body: message,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      console.error('Twilio error:', error);
    } else {
      console.log('SMS sent to:', to);
    }
  } catch (error) {
    console.error('SMS send error:', error);
  }
}
