import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  CheckCircleIcon,
  PlaneIcon,
  HotelIcon,
  TicketIcon,
  DollarSignIcon,
  CalendarIcon,
} from 'lucide-react';

const BookingCard = ({ icon: Icon, title, children, status }) => {
  const statusColors = {
    confirmed: 'text-green-600 bg-green-50 border-green-200',
    pending: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    failed: 'text-red-600 bg-red-50 border-red-200',
  };

  return (
    <div className={`border rounded-lg p-4 space-y-3 ${statusColors[status] || ''}`}>
      <div className="flex items-center gap-2">
        <Icon className="size-5" />
        <h3 className="font-medium">{title}</h3>
        {status === 'confirmed' && (
          <CheckCircleIcon className="size-5 text-green-600 ml-auto" />
        )}
      </div>
      <Separator />
      <div className="space-y-2">{children}</div>
    </div>
  );
};

const InfoRow = ({ label, value, icon: Icon }) => (
  <div className="flex items-center gap-2 text-sm">
    {Icon && <Icon className="size-4 text-muted-foreground" />}
    <span className="text-muted-foreground">{label}:</span>
    <span className="font-medium ml-auto">{value}</span>
  </div>
);

export const TravelBookings = ({ bookings }) => {
  if (!bookings || (!bookings.flights && !bookings.hotels)) {
    return null;
  }

  const { flights, hotels } = bookings;
  const hasConfirmedBookings =
    (flights?.status === 'confirmed') ||
    (hotels?.status === 'confirmed');

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TicketIcon className="size-5" />
          Booking Confirmations
        </CardTitle>
        <CardDescription>
          Your travel reservations are ready
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {hasConfirmedBookings && (
          <Alert className="bg-green-50 border-green-200">
            <CheckCircleIcon className="size-4 text-green-600" />
            <AlertDescription className="text-green-800">
              All bookings confirmed! Check your email for details.
            </AlertDescription>
          </Alert>
        )}

        {/* Flight Booking */}
        {flights && (
          <BookingCard
            icon={PlaneIcon}
            title="Flight Reservation"
            status={flights.status}
          >
            <InfoRow
              label="Booking ID"
              value={flights.booking_id}
              icon={TicketIcon}
            />
            <InfoRow
              label="Ticket Reference"
              value={flights.ticket_ref}
            />
            <InfoRow
              label="Flight ID"
              value={flights.flight_id}
            />
            <InfoRow
              label="Status"
              value={
                <Badge
                  variant={flights.status === 'confirmed' ? 'default' : 'secondary'}
                  className={flights.status === 'confirmed' ? 'bg-green-600' : ''}
                >
                  {flights.status}
                </Badge>
              }
            />
          </BookingCard>
        )}

        {/* Hotel Booking */}
        {hotels && (
          <BookingCard
            icon={HotelIcon}
            title="Hotel Reservation"
            status={hotels.status}
          >
            <InfoRow
              label="Booking ID"
              value={hotels.booking_id}
              icon={TicketIcon}
            />
            <InfoRow
              label="Reservation Reference"
              value={hotels.reservation_ref}
            />
            <InfoRow
              label="Hotel ID"
              value={hotels.hotel_id}
            />
            {hotels.check_in && hotels.check_out && (
              <>
                <InfoRow
                  label="Check-in"
                  value={hotels.check_in}
                  icon={CalendarIcon}
                />
                <InfoRow
                  label="Check-out"
                  value={hotels.check_out}
                  icon={CalendarIcon}
                />
              </>
            )}
            {hotels.total_price && (
              <InfoRow
                label="Total Price"
                value={`$${hotels.total_price}`}
                icon={DollarSignIcon}
              />
            )}
            {hotels.room_type && (
              <InfoRow
                label="Room Type"
                value={hotels.room_type}
              />
            )}
            <InfoRow
              label="Status"
              value={
                <Badge
                  variant={hotels.status === 'confirmed' ? 'default' : 'secondary'}
                  className={hotels.status === 'confirmed' ? 'bg-green-600' : ''}
                >
                  {hotels.status}
                </Badge>
              }
            />
          </BookingCard>
        )}

        {/* Summary */}
        {hasConfirmedBookings && (
          <div className="mt-4 p-4 rounded-lg bg-muted/50 space-y-2">
            <p className="text-sm font-medium">Next Steps:</p>
            <ul className="text-sm text-muted-foreground space-y-1 ml-4 list-disc">
              <li>Check your email for detailed confirmation</li>
              <li>Save your booking references</li>
              <li>Review check-in requirements</li>
              <li>Add travel dates to your calendar</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
